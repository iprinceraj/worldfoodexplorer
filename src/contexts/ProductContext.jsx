import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  fetchProductsByCategory,
  searchProductsByName,
  searchProductByBarcode,
  fetchPopularProducts,
  NetworkError,
  TimeoutError,
  NotFoundError,
  ServerError,
  RateLimitError,
} from '../services/api';

/**
 * ProductContext - Manages global state for products, filters, search, sorting, and pagination
 */

const ProductContext = createContext();

/**
 * Helper function to sort products based on sort criteria
 */
const sortProducts = (products, sortBy) => {
  if (!products || products.length === 0) return products;

  const sortedProducts = [...products];

  switch (sortBy) {
    case 'name-asc':
      return sortedProducts.sort((a, b) => {
        const nameA = (a.product_name || '').toLowerCase();
        const nameB = (b.product_name || '').toLowerCase();
        return nameA.localeCompare(nameB);
      });

    case 'name-desc':
      return sortedProducts.sort((a, b) => {
        const nameA = (a.product_name || '').toLowerCase();
        const nameB = (b.product_name || '').toLowerCase();
        return nameB.localeCompare(nameA);
      });

    case 'grade-asc':
      // Sort by nutrition grade A to E (A is best)
      const gradeOrder = { 'a': 1, 'b': 2, 'c': 3, 'd': 4, 'e': 5 };
      return sortedProducts.sort((a, b) => {
        const gradeA = gradeOrder[(a.nutrition_grade_fr || 'e').toLowerCase()] || 6;
        const gradeB = gradeOrder[(b.nutrition_grade_fr || 'e').toLowerCase()] || 6;
        return gradeA - gradeB;
      });

    case 'grade-desc':
      // Sort by nutrition grade E to A (E is worst)
      const gradeOrderDesc = { 'a': 5, 'b': 4, 'c': 3, 'd': 2, 'e': 1 };
      return sortedProducts.sort((a, b) => {
        const gradeA = gradeOrderDesc[(a.nutrition_grade_fr || 'e').toLowerCase()] || 0;
        const gradeB = gradeOrderDesc[(b.nutrition_grade_fr || 'e').toLowerCase()] || 0;
        return gradeA - gradeB;
      });

    default:
      return sortedProducts;
  }
};

export const ProductProvider = ({ children }) => {
  // Product list state
  const [products, setProducts] = useState([]);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [barcodeQuery, setBarcodeQuery] = useState('');
  
  // Filter state
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Sort state
  const [sortBy, setSortBy] = useState('name-asc');
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errorType, setErrorType] = useState(null); // Track error type for better UI handling

  /**
   * Get user-friendly error message based on error type
   */
  const getErrorMessage = useCallback((error) => {
    if (error instanceof NetworkError) {
      setErrorType('network');
      return 'Unable to connect to the server. Please check your internet connection and try again.';
    }
    if (error instanceof TimeoutError) {
      setErrorType('timeout');
      return 'The request took too long. Please try again.';
    }
    if (error instanceof NotFoundError) {
      setErrorType('notFound');
      return 'No products found matching your search.';
    }
    if (error instanceof ServerError) {
      setErrorType('server');
      return 'Server error. Please try again in a few moments.';
    }
    if (error instanceof RateLimitError) {
      setErrorType('rateLimit');
      return 'Too many requests. Please wait a moment and try again.';
    }
    setErrorType('unknown');
    return error.message || 'An unexpected error occurred. Please try again.';
  }, []);

  /**
   * Fetch products based on current filters/search
   */
  const fetchProducts = useCallback(async (page = 1, append = false) => {
    setLoading(true);
    setError(null);
    setErrorType(null);

    try {
      let result;

      // Determine which API call to make based on current state
      if (searchQuery.trim()) {
        // Search by name takes priority
        result = await searchProductsByName(searchQuery, page);
      } else if (selectedCategory) {
        // Filter by category
        result = await fetchProductsByCategory(selectedCategory, page);
      } else {
        // Default: fetch popular products
        result = await fetchPopularProducts(page);
      }

      // Validate result structure
      if (!result || typeof result !== 'object') {
        throw new Error('Invalid response from server');
      }

      // Validate products array
      if (!Array.isArray(result.products)) {
        console.warn('Products response is not an array. Using empty array.');
        result.products = [];
      }

      // Apply sorting
      const sortedProducts = sortProducts(result.products, sortBy);

      if (append) {
        // Append to existing products for pagination
        setProducts(prev => [...prev, ...sortedProducts]);
      } else {
        // Replace products (new search/filter)
        setProducts(sortedProducts);
      }

      // Update pagination state with validation
      setCurrentPage(typeof result.page === 'number' ? result.page : page);
      setTotalCount(typeof result.count === 'number' ? result.count : 0);
      setHasMore(
        typeof result.page === 'number' && 
        typeof result.pageCount === 'number' && 
        result.page < result.pageCount
      );

      // Clear errors on success
      setError(null);
      setErrorType(null);

    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      
      // Clear products only on initial load errors, not pagination errors
      if (!append) {
        setProducts([]);
        setCurrentPage(1);
        setTotalCount(0);
        setHasMore(false);
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, sortBy, getErrorMessage]);

  /**
   * Load more products (pagination)
   */
  const loadMoreProducts = useCallback(() => {
    if (!loading && hasMore) {
      fetchProducts(currentPage + 1, true);
    }
  }, [loading, hasMore, currentPage, fetchProducts]);

  /**
   * Search products by name
   */
  const searchByName = useCallback((query) => {
    setSearchQuery(query);
    setSelectedCategory(''); // Clear category filter when searching
    setCurrentPage(1);
    // fetchProducts will be triggered by useEffect when searchQuery changes
  }, []);

  /**
   * Search product by barcode
   */
  const searchByBarcode = useCallback(async (barcode) => {
    if (!barcode || !barcode.trim()) {
      setError('Please enter a barcode');
      setErrorType('validation');
      return null;
    }

    setLoading(true);
    setError(null);
    setErrorType(null);
    setBarcodeQuery(barcode);

    try {
      const product = await searchProductByBarcode(barcode);
      
      // Validate product structure
      if (!product || typeof product !== 'object') {
        throw new Error('Invalid product data received');
      }
      
      // Clear errors on success
      setError(null);
      setErrorType(null);
      return product;
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [getErrorMessage]);

  /**
   * Set category filter
   */
  const setCategory = useCallback((category) => {
    setSelectedCategory(category);
    setSearchQuery(''); // Clear search when filtering by category
    setCurrentPage(1);
    // fetchProducts will be triggered by useEffect when selectedCategory changes
  }, []);

  /**
   * Set sort criteria
   */
  const setSort = useCallback((sort) => {
    setSortBy(sort);
    // Apply sorting to existing products immediately
    setProducts(prev => sortProducts(prev, sort));
  }, []);

  /**
   * Clear all search and filters
   */
  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setBarcodeQuery('');
    setSelectedCategory('');
    setCurrentPage(1);
    setError(null);
    setErrorType(null);
    // Will fetch default popular products
  }, []);

  /**
   * Retry last failed operation
   */
  const retry = useCallback(() => {
    setError(null);
    setErrorType(null);
    
    // Retry based on current state
    if (barcodeQuery) {
      searchByBarcode(barcodeQuery);
    } else {
      fetchProducts(currentPage, false);
    }
  }, [barcodeQuery, currentPage, fetchProducts, searchByBarcode]);

  /**
   * Clear all filters
   */
  const clearFilters = useCallback(() => {
    setSelectedCategory('');
    setCurrentPage(1);
  }, []);

  // Track initial mount to avoid unnecessary fetches
  const isInitialMount = useRef(true);

  // Fetch products when search query or category changes
  useEffect(() => {
    // Skip fetch on initial mount - components can trigger initial fetch
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Fetch when search query or category changes
    if (searchQuery || selectedCategory) {
      fetchProducts(1, false);
    } else if (!searchQuery && !selectedCategory && products.length === 0) {
      // Fetch popular products if nothing is selected and we have no products
      fetchProducts(1, false);
    }
  }, [searchQuery, selectedCategory]); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-apply sorting when sortBy changes (after products are already loaded)
  useEffect(() => {
    if (products.length > 0) {
      setProducts(prev => sortProducts([...prev], sortBy));
    }
  }, [sortBy]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = {
    // State
    products,
    currentPage,
    hasMore,
    totalCount,
    searchQuery,
    barcodeQuery,
    selectedCategory,
    sortBy,
    loading,
    error,
    errorType,

    // Actions
    searchByName,
    searchByBarcode,
    setCategory,
    setSort,
    loadMoreProducts,
    clearSearch,
    clearFilters,
    fetchProducts,
    retry,
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};

/**
 * Custom hook to use ProductContext
 */
export const useProduct = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProduct must be used within a ProductProvider');
  }
  return context;
};

export default ProductContext;
