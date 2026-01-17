import React from 'react';


const LoadingSpinner = ({ size = 'medium', message = 'Loading...' }) => {
  const sizeClasses = {
    small: 'h-8 w-8',
    medium: 'h-14 w-14',
    large: 'h-20 w-20',
  };

  const spinnerSize = sizeClasses[size] || sizeClasses.medium;

  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-12 md:py-16 px-4">
      <div className="relative">
        <svg
          className={`${spinnerSize} animate-spin text-blue-500`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-label="Loading"
        >
          <circle
            className="opacity-20"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            className="opacity-90"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        {/* Glow effect */}
        <div className="absolute inset-0 blur-xl bg-blue-400/20 animate-pulse"></div>
      </div>
      {message && (
        <p className="mt-5 sm:mt-6 text-sm sm:text-base font-medium text-slate-300 text-center">{message}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
