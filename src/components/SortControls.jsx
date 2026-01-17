import React from 'react';
import { useProduct } from '../contexts/ProductContext';

/**
 * SortControls Component
 * Dropdown to sort products by name (A-Z/Z-A) or nutrition grade
 */
const SortControls = () => {
  const { sortBy, setSort } = useProduct();

  const handleChange = (e) => {
    setSort(e.target.value);
  };

  const sortOptions = [
    { value: 'name-asc', label: 'Name (A-Z)' },
    { value: 'name-desc', label: 'Name (Z-A)' },
    { value: 'grade-asc', label: 'Nutrition Grade (A to E)' },
    { value: 'grade-desc', label: 'Nutrition Grade (E to A)' },
  ];

  return (
    <div className="w-full max-w-xs mx-auto">
      <label htmlFor="sort-controls" className="block text-sm sm:text-base font-semibold text-slate-300 mb-2 sm:mb-3">
        Sort By
      </label>
      <div className="relative">
        <select
          id="sort-controls"
          value={sortBy}
          onChange={handleChange}
          className="block w-full px-4 sm:px-5 py-3 sm:py-4 text-sm sm:text-base border border-white/20 rounded-xl leading-5 bg-white/90 backdrop-blur-md text-slate-900 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white appearance-none cursor-pointer transition-all touch-manipulation hover:bg-white hover:shadow-xl"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center px-3 sm:px-4 pointer-events-none">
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
        </div>
      </div>
    </div>
  );
};

export default SortControls;
