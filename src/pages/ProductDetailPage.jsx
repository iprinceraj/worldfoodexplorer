import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProduct } from '../contexts/ProductContext';
import ProductDetail from '../components/ProductDetail';

/**
 * ProductDetailPage Component
 * Route page for displaying individual product details
 * Fetches product by barcode from URL parameter and displays using ProductDetail component
 */
const ProductDetailPage = () => {
  const { barcode } = useParams();
  const { searchByBarcode, loading: contextLoading } = useProduct();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!barcode) {
        setError('No barcode provided. Please go back and search for a product.');
        setLoading(false);
        return;
      }

      // Validate barcode format
      const cleanedBarcode = barcode.trim();
      if (!/^\d{8,13}$/.test(cleanedBarcode.replace(/\s+/g, ''))) {
        setError('Invalid barcode format. Please go back and enter a valid barcode.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const productData = await searchByBarcode(cleanedBarcode);
        if (productData && typeof productData === 'object') {
          // Validate product has required fields
          if (!productData.code && !productData.product_name) {
            throw new Error('Invalid product data received');
          }
          setProduct(productData);
          setRetryCount(0); // Reset retry count on success
        } else {
          setError('Product not found. The barcode may not exist in the database.');
        }
      } catch (err) {
        // Provide user-friendly error messages
        let errorMessage = 'Failed to load product details.';
        
        if (err.name === 'NetworkError') {
          errorMessage = 'Unable to connect to the server. Please check your internet connection.';
        } else if (err.name === 'TimeoutError') {
          errorMessage = 'The request took too long. Please try again.';
        } else if (err.name === 'NotFoundError') {
          errorMessage = err.message || 'Product not found. The barcode may not exist in the database.';
        } else if (err.name === 'ServerError') {
          errorMessage = 'Server error. Please try again in a few moments.';
        } else if (err.message) {
          errorMessage = err.message;
        }
        
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [barcode, searchByBarcode, retryCount]);

  // Combine loading states
  const isLoading = loading || contextLoading;

  // Retry function
  const handleRetry = () => {
    if (retryCount < 3) {
      setRetryCount(prev => prev + 1);
      setError(null);
    } else {
      setError('Maximum retry attempts reached. Please go back and try a different barcode.');
    }
  };

  return (
    <ProductDetail 
      product={product} 
      loading={isLoading} 
      error={error} 
      onRetry={handleRetry}
      canRetry={retryCount < 3}
    />
  );
};

export default ProductDetailPage;
