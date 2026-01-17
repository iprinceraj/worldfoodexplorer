import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProduct } from '../contexts/ProductContext';

/**
 * BarcodeSearch Component
 * Input field for searching products by barcode
 * Redirects to product detail page if found
 */
const BarcodeSearch = () => {
  const { searchByBarcode, error } = useProduct();
  const [barcode, setBarcode] = useState('');
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    if (!barcode.trim()) {
      setLocalError('Please enter a barcode');
      return;
    }

    setLocalLoading(true);
    try {
      const product = await searchByBarcode(barcode.trim());

      if (product && product.code) {
        // Navigate to product detail page
        navigate(`/product/${product.code}`);
        setBarcode(''); // Clear input after successful search
        setLocalError(null); // Clear any previous errors
      } else {
        setLocalError('Product not found. Please check the barcode and try again.');
      }
    } catch (err) {
      // Error is already handled in context, but set local error for display
      setLocalError(err.message || 'Failed to find product. Please check the barcode and try again.');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleChange = (e) => {
    setBarcode(e.target.value);
    setLocalError(null); // Clear error when user types
  };

  const displayError = localError || error;

  return (
    <div className="w-full px-3 sm:px-4 md:px-6 lg:px-8">
      <form onSubmit={handleSubmit} className="space-y-3 max-w-3xl mx-auto">
        <div className="relative flex">
          <div className="absolute inset-y-0 left-0 pl-4 sm:pl-5 flex items-center pointer-events-none">
            <svg
              className="h-5 w-5 sm:h-6 sm:w-6 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
              />
            </svg>
          </div>
          <input
            type="text"
            value={barcode}
            onChange={handleChange}
            placeholder="Enter barcode (EAN/UPC)..."
            className="block w-full pl-12 sm:pl-14 pr-24 sm:pr-32 py-3 sm:py-4 text-sm sm:text-base border border-white/20 rounded-l-xl border-r-0 leading-5 bg-white/90 backdrop-blur-md placeholder-slate-500 text-slate-900 shadow-lg focus:outline-none focus:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation hover:bg-white hover:shadow-xl"
            disabled={localLoading}
          />
          <button
            type="submit"
            disabled={localLoading || !barcode.trim()}
            className="px-5 sm:px-8 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-r-xl hover:from-blue-700 hover:to-blue-800 active:from-blue-800 active:to-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all touch-manipulation shadow-lg hover:shadow-xl"
          >
            {localLoading ? (
              <span className="hidden sm:inline">Searching...</span>
            ) : (
              <span className="hidden sm:inline">Search</span>
            )}
            {localLoading ? (
              <span className="sm:hidden">...</span>
            ) : (
              <span className="sm:hidden">Go</span>
            )}
          </button>
        </div>
        {displayError && (
          <div className="mt-2 px-2">
            <p className="text-sm text-red-400 mb-2">{displayError}</p>
            {/* Show retry button if there's an error and barcode is entered */}
            {displayError && barcode.trim() && !localLoading && (
              <button
                onClick={async (e) => {
                  e.preventDefault();
                  setLocalError(null);
                  setLocalLoading(true);
                  try {
                    const product = await searchByBarcode(barcode.trim());
                    if (product && product.code) {
                      navigate(`/product/${product.code}`);
                      setBarcode('');
                      setLocalError(null);
                    } else {
                      setLocalError('Product not found. Please check the barcode and try again.');
                    }
                  } catch (err) {
                    setLocalError(err.message || 'Failed to find product. Please check the barcode and try again.');
                  } finally {
                    setLocalLoading(false);
                  }
                }}
                type="button"
                className="text-xs sm:text-sm text-red-400 hover:text-red-300 underline font-medium transition-colors"
              >
                Try Again
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
};

export default BarcodeSearch;
