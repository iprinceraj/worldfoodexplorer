import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * ProductCard Component
 * Displays product information: name, image, category, ingredients preview, and nutrition grade
 */
const ProductCard = ({ product }) => {
  const navigate = useNavigate();

  // Validate product structure
  if (!product || typeof product !== 'object') {
    console.warn('ProductCard: Invalid product data received');
    return null;
  }

  const {
    code,
    product_name,
    image_url,
    categories,
    ingredients_text,
    nutrition_grade_fr,
  } = product;

  // Get first category for display
  const mainCategory = categories
    ? categories.split(',').map(cat => cat.trim()).filter(Boolean)[0] || 'Uncategorized'
    : 'Uncategorized';

  // Truncate ingredients text
  const ingredientsPreview = ingredients_text
    ? ingredients_text.length > 100
      ? `${ingredients_text.substring(0, 100)}...`
      : ingredients_text
    : 'No ingredients information available';

  // Get nutrition grade display
  const nutritionGrade = nutrition_grade_fr
    ? nutrition_grade_fr.toUpperCase()
    : 'N/A';

  // Color coding for nutrition grades
  const getGradeColor = (grade) => {
    switch (grade?.toLowerCase()) {
      case 'a':
        return 'bg-green-500';
      case 'b':
        return 'bg-yellow-400';
      case 'c':
        return 'bg-yellow-500';
      case 'd':
        return 'bg-orange-500';
      case 'e':
        return 'bg-red-500';
      default:
        return 'bg-gray-400';
    }
  };

  const handleClick = () => {
    if (code) {
      navigate(`/product/${code}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 cursor-pointer touch-manipulation border border-slate-200/50 group"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      aria-label={`View details for ${product_name || 'product'}`}
    >
      {/* Product Image with Overlay */}
      <div className="relative h-48 sm:h-52 md:h-56 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden group-hover:from-slate-200 group-hover:to-slate-300 transition-all duration-300">
        {image_url ? (
          <img
            src={image_url}
            alt={product_name || 'Product image'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={(e) => {
              // Prevent infinite error loop
              if (e.target.src && !e.target.src.includes('placeholder')) {
                e.target.onerror = null; // Remove error handler
                e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
              }
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <svg
              className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}

        {/* Nutrition Grade Badge with Glow */}
        <div className="absolute top-3 right-3">
          <div
            className={`${getGradeColor(nutrition_grade_fr)} text-white font-bold rounded-full w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shadow-lg text-sm border-2 border-white/50 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110`}
            title={`Nutrition Grade: ${nutritionGrade}`}
          >
            {nutritionGrade}
          </div>
        </div>
      </div>

      {/* Product Info with Better Spacing */}
      <div className="p-4 sm:p-5">
        {/* Product Name */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-3 line-clamp-2 min-h-[3rem] sm:min-h-[3.5rem] group-hover:text-blue-600 transition-colors">
          {product_name || 'Unnamed Product'}
        </h3>

        {/* Category with Navy Theme */}
        <div className="mb-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-slate-700 to-slate-800 text-white shadow-sm">
            {mainCategory.replace(/^en:/, '')}
          </span>
        </div>

        {/* Ingredients Preview */}
        <div className="mt-3 sm:mt-4">
          <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5 tracking-wide">
            Ingredients
          </p>
          <p className="text-xs sm:text-sm text-slate-700 line-clamp-2 leading-relaxed">
            {ingredientsPreview}
          </p>
        </div>

        {/* View Details Link with Arrow */}
        <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-slate-100">
          <span className="text-sm text-blue-600 font-semibold hover:text-blue-700 transition-colors inline-flex items-center gap-1 group-hover:gap-2 group-hover:translate-x-1 transition-all">
            View Details
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
