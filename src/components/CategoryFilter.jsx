import React, { useState, useEffect } from 'react';
import { useProduct } from '../contexts/ProductContext';
import { fetchCategories } from '../services/api';


const CategoryFilter = () => {
  const { selectedCategory, setCategory } = useProduct();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      setError(null);

      try {
        const fetchedCategories = await fetchCategories();

        // Validate categories array
        if (!Array.isArray(fetchedCategories)) {
          throw new Error('Invalid categories data received');
        }

        setCategories(fetchedCategories);

        // Show warning if no categories loaded
        if (fetchedCategories.length === 0) {
          setError('No categories available. Some features may be limited.');
        }
      } catch (err) {
        // Only show error if it's a critical error (network, server)
        if (err.name === 'NetworkError' || err.name === 'TimeoutError' || err.name === 'ServerError') {
          setError('Failed to load categories. Please refresh the page.');
        } else {
          // For other errors, just log and use empty array
          console.error('Error fetching categories:', err);
          setCategories([]);
        }
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const handleChange = (e) => {
    const category = e.target.value;
    setCategory(category);
  };

  return (
    <div className="w-full max-w-xs mx-auto">
      <label htmlFor="category-filter" className="block text-sm sm:text-base font-semibold text-slate-300 mb-2 sm:mb-3">
        Filter by Category
      </label>
      <div className="relative">
        <select
          id="category-filter"
          value={selectedCategory}
          onChange={handleChange}
          disabled={loading}
          className="block w-full px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base border border-white/20 rounded-xl leading-5 bg-white/90 backdrop-blur-md text-slate-900 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all touch-manipulation hover:bg-white hover:shadow-xl"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name} ({category.products.toLocaleString()})
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center px-3 sm:px-4 pointer-events-none">
          {loading ? (
            <svg
              className="animate-spin h-5 w-5 sm:h-6 sm:w-6 text-slate-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          ) : (
            <svg
              className="h-5 w-5 sm:h-6 sm:w-6 text-slate-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          )}
        </div>
      </div>
      {error && (
        <div className="mt-2 px-2">
          <p className={`text-xs sm:text-sm mt-1 ${error.includes('Failed') ? 'text-red-400' : 'text-yellow-400'}`}>
            {error}
          </p>
          {error.includes('Failed') && (
            <button
              onClick={() => window.location.reload()}
              className="text-xs sm:text-sm text-red-400 hover:text-red-300 underline font-medium mt-1 transition-colors"
            >
              Refresh Page
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default CategoryFilter;
