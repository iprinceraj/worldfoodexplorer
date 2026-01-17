import React, { useEffect, useRef, useCallback } from 'react';
import { useProduct } from '../contexts/ProductContext';
import ProductCard from './ProductCard';
import LoadingSpinner from './LoadingSpinner';

/**
 * ProductList Component
 * Renders grid/list of ProductCard components with infinite scroll
 */
const ProductList = () => {
  const {
    products,
    loading,
    error,
    errorType,
    hasMore,
    loadMoreProducts,
    totalCount,
    searchQuery,
    selectedCategory,
    retry,
  } = useProduct();

  const observerRef = useRef(null);
  const loadingElementRef = useRef(null);

  /**
   * Intersection Observer for infinite scroll
   */
  useEffect(() => {
    // Don't set up observer if already loading or no more products
    if (loading || !hasMore) {
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: '100px',
      threshold: 0.1,
    };

    const handleIntersection = (entries) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasMore && !loading) {
        loadMoreProducts();
      }
    };

    observerRef.current = new IntersectionObserver(
      handleIntersection,
      observerOptions
    );

    if (loadingElementRef.current) {
      observerRef.current.observe(loadingElementRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loading, hasMore, loadMoreProducts]);

  // Reset scroll position when search/filter changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchQuery, selectedCategory]);

  if (error) {
    // Determine icon based on error type
    const getErrorIcon = () => {
      if (errorType === 'network' || errorType === 'timeout') {
        return (
          <svg
            className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414"
            />
          </svg>
        );
      }
      return (
        <svg
          className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-red-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      );
    };

    return (
      <div className="text-center py-8 sm:py-10 md:py-12 px-4">
        <div className="max-w-md mx-auto bg-red-50 border border-red-200 rounded-lg p-4 sm:p-5 md:p-6">
          {getErrorIcon()}
          <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-medium text-red-800">
            {errorType === 'notFound' ? 'No products found' : 'Error loading products'}
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-red-600">{error}</p>
          
          {/* Show retry button for retryable errors */}
          {(errorType === 'network' || errorType === 'timeout' || errorType === 'server' || errorType === 'rateLimit') && (
            <button
              onClick={retry}
              disabled={loading}
              className="mt-4 sm:mt-5 px-4 sm:px-5 py-2 sm:py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 active:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base font-medium touch-manipulation"
            >
              {loading ? 'Retrying...' : 'Try Again'}
            </button>
          )}
          
          {/* Show clear/search suggestion for not found errors */}
          {errorType === 'notFound' && (searchQuery || selectedCategory) && (
            <div className="mt-4 sm:mt-5">
              <button
                onClick={() => {
                  // Clear search/filter
                  window.location.href = '/';
                }}
                className="px-4 sm:px-5 py-2 sm:py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 active:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors text-sm sm:text-base font-medium touch-manipulation"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!loading && products.length === 0) {
    return (
      <div className="text-center py-8 sm:py-10 md:py-12 px-4">
        <div className="max-w-md mx-auto">
          <svg
            className="mx-auto h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-medium text-gray-900">No products found</h3>
          <p className="mt-2 text-xs sm:text-sm text-gray-500 px-2">
            {searchQuery || selectedCategory
              ? 'Try adjusting your search or filter criteria.'
              : 'Start by searching for a product or selecting a category.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Results count */}
      {products.length > 0 && (
        <div className="mb-4 sm:mb-5 md:mb-6 px-2 sm:px-4">
          <p className="text-xs sm:text-sm text-gray-600">
            Showing <span className="font-semibold">{products.length}</span>
            {totalCount > products.length && (
              <span> of <span className="font-semibold">{totalCount.toLocaleString()}</span></span>
            )}
            {' '}product{products.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 md:gap-6 px-2 sm:px-3 md:px-4">
        {products.map((product) => (
          <ProductCard key={product.code || Math.random()} product={product} />
        ))}
      </div>

      {/* Infinite Scroll Trigger Element */}
      {hasMore && (
        <div ref={loadingElementRef} className="py-6 sm:py-7 md:py-8">
          {loading && (
            <LoadingSpinner message="Loading more products..." size="medium" />
          )}
        </div>
      )}

      {/* Load More Button (fallback for users without Intersection Observer support) */}
      {hasMore && !loading && (
        <div className="text-center py-6 sm:py-7 md:py-8 px-4">
          <button
            onClick={loadMoreProducts}
            className="inline-flex items-center px-5 sm:px-6 py-2.5 sm:py-3 border border-transparent text-sm sm:text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors touch-manipulation"
          >
            Load More Products
          </button>
        </div>
      )}

      {/* End of results message */}
      {!hasMore && products.length > 0 && (
        <div className="text-center py-6 sm:py-7 md:py-8 px-4">
          <p className="text-xs sm:text-sm text-gray-500">
            You've reached the end of the results.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProductList;
