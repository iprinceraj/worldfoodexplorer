import React, { useState, useEffect, useRef } from 'react';
import { useProduct } from '../contexts/ProductContext';


const SearchBar = () => {
  const { searchQuery, searchByName } = useProduct();
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const debounceTimerRef = useRef(null);


  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  // Debounce search input
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      if (localQuery !== searchQuery) {
        searchByName(localQuery);
      }
    }, 500);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [localQuery, searchQuery, searchByName]);

  const handleChange = (e) => {
    const value = e.target.value;

    const maxLength = 200;
    setLocalQuery(value.length > maxLength ? value.substring(0, maxLength) : value);
  };

  const handleClear = () => {
    setLocalQuery('');
    searchByName('');
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 sm:pl-5 flex items-center pointer-events-none z-10">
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
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <input
          type="text"
          value={localQuery}
          onChange={handleChange}
          placeholder="Search products by name..."
          className="block w-full pl-12 sm:pl-14 pr-12 sm:pr-14 py-3 sm:py-4 text-sm sm:text-base border border-white/20 rounded-xl leading-5 bg-white/90 backdrop-blur-md placeholder-slate-500 text-slate-900 shadow-lg focus:outline-none focus:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all touch-manipulation hover:bg-white hover:shadow-xl"
        />
        {localQuery && (
          <button
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-4 sm:pr-5 flex items-center justify-center text-slate-500 hover:text-slate-700 focus:outline-none transition-colors z-10"
            aria-label="Clear search"
            type="button"
          >
            <svg
              className="h-5 w-5 sm:h-6 sm:w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
