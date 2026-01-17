import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * ProductDetail Component
 * Displays full product information including:
 * - Large product image
 * - Full ingredients list
 * - Complete nutritional values table
 * - Product labels (vegan, gluten-free, etc.)
 * - Back navigation button
 */
const ProductDetail = ({ product, loading, error, onRetry, canRetry = false }) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-blue-600 mx-auto mb-3 sm:mb-4"></div>
          <p className="text-sm sm:text-base text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    // Determine if this is a network/server error that can be retried
    const isRetryable = error.includes('Unable to connect') || 
                       error.includes('took too long') || 
                       error.includes('Server error');
    
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 sm:p-5 md:p-6 text-center mx-4 sm:mx-auto max-w-md mt-8 sm:mt-10 md:mt-12">
        <div className="text-red-600 mb-2">
          {isRetryable ? (
            <svg
              className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4"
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
          ) : (
            <svg
              className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4"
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
          )}
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-red-900 mb-1.5 sm:mb-2">
          {error.includes('not found') ? 'Product Not Found' : 'Error Loading Product'}
        </h3>
        <p className="text-xs sm:text-sm text-red-700 mb-3 sm:mb-4">{error}</p>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
          {isRetryable && canRetry && onRetry && (
            <button
              onClick={onRetry}
              disabled={loading}
              className="px-4 sm:px-5 py-2 sm:py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 active:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base font-medium touch-manipulation"
            >
              {loading ? 'Retrying...' : 'Try Again'}
            </button>
          )}
          <button
            onClick={() => navigate('/')}
            className="px-4 sm:px-5 py-2 sm:py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 active:bg-gray-800 transition-colors text-sm sm:text-base font-medium touch-manipulation"
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-8 sm:py-10 md:py-12 px-4">
        <p className="text-base sm:text-lg text-gray-600 mb-3 sm:mb-4">Product not found</p>
        <button
          onClick={() => navigate('/')}
          className="px-4 sm:px-5 py-2 sm:py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors text-sm sm:text-base font-medium touch-manipulation"
        >
          Go Back Home
        </button>
      </div>
    );
  }

  // Safely extract product properties with fallbacks
  const {
    code,
    product_name,
    image_url,
    categories,
    ingredients_text,
    nutrition_grade_fr,
    nutriments,
    labels_tags,
  } = product || {};

  // Validate essential product data
  if (!product_name && !code) {
    return (
      <div className="text-center py-8 sm:py-10 md:py-12 px-4">
        <p className="text-base sm:text-lg text-gray-600 mb-3 sm:mb-4">
          Invalid product data. Some information may be missing.
        </p>
        <button
          onClick={() => navigate('/')}
          className="px-4 sm:px-5 py-2 sm:py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors text-sm sm:text-base font-medium touch-manipulation"
        >
          Go Back Home
        </button>
      </div>
    );
  }

  // Get nutrition grade color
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

  // Format nutrition grade
  const nutritionGrade = nutrition_grade_fr
    ? nutrition_grade_fr.toUpperCase()
    : 'N/A';

  // Parse categories safely
  const categoryList = (() => {
    if (!categories) return [];
    if (typeof categories === 'string') {
      return categories.split(',').map(cat => cat.trim().replace(/^en:/, '')).filter(Boolean);
    }
    if (Array.isArray(categories)) {
      return categories.map(cat => String(cat).trim().replace(/^en:/, '')).filter(Boolean);
    }
    return [];
  })();

  // Format labels safely
  const labels = (() => {
    if (!labels_tags) return [];
    if (Array.isArray(labels_tags)) {
      return labels_tags
        .filter(label => label && typeof label === 'string')
        .map(label => label.replace(/^en:/, '').replace(/-/g, ' '))
        .filter(Boolean);
    }
    return [];
  })();

  // Prepare nutrition facts table data
  const nutritionFacts = [];
  if (nutriments && typeof nutriments === 'object') {
    // Energy
    if (nutriments['energy-kcal_100g'] !== undefined && typeof nutriments['energy-kcal_100g'] === 'number') {
      nutritionFacts.push({
        label: 'Energy',
        value: `${Math.round(nutriments['energy-kcal_100g'])} kcal`,
        per100g: `${Math.round(nutriments['energy-kcal_100g'])} kcal`,
        perServing: (nutriments['energy-kcal_serving'] !== undefined && typeof nutriments['energy-kcal_serving'] === 'number')
          ? `${Math.round(nutriments['energy-kcal_serving'])} kcal`
          : 'N/A',
      });
    }

    // Fat
    if (nutriments['fat_100g'] !== undefined && typeof nutriments['fat_100g'] === 'number') {
      nutritionFacts.push({
        label: 'Fat',
        value: `${nutriments['fat_100g'].toFixed(1)}g`,
        per100g: `${nutriments['fat_100g'].toFixed(1)}g`,
        perServing: (nutriments['fat_serving'] !== undefined && typeof nutriments['fat_serving'] === 'number')
          ? `${nutriments['fat_serving'].toFixed(1)}g`
          : 'N/A',
        saturated: (nutriments['saturated-fat_100g'] !== undefined && typeof nutriments['saturated-fat_100g'] === 'number')
          ? `Saturated: ${nutriments['saturated-fat_100g'].toFixed(1)}g`
          : null,
      });
    }

    // Carbohydrates
    if (nutriments['carbohydrates_100g'] !== undefined && typeof nutriments['carbohydrates_100g'] === 'number') {
      nutritionFacts.push({
        label: 'Carbohydrates',
        value: `${nutriments['carbohydrates_100g'].toFixed(1)}g`,
        per100g: `${nutriments['carbohydrates_100g'].toFixed(1)}g`,
        perServing: (nutriments['carbohydrates_serving'] !== undefined && typeof nutriments['carbohydrates_serving'] === 'number')
          ? `${nutriments['carbohydrates_serving'].toFixed(1)}g`
          : 'N/A',
        sugars: (nutriments['sugars_100g'] !== undefined && typeof nutriments['sugars_100g'] === 'number')
          ? `Sugars: ${nutriments['sugars_100g'].toFixed(1)}g`
          : null,
      });
    }

    // Fiber
    if (nutriments['fiber_100g'] !== undefined && typeof nutriments['fiber_100g'] === 'number') {
      nutritionFacts.push({
        label: 'Fiber',
        value: `${nutriments['fiber_100g'].toFixed(1)}g`,
        per100g: `${nutriments['fiber_100g'].toFixed(1)}g`,
        perServing: (nutriments['fiber_serving'] !== undefined && typeof nutriments['fiber_serving'] === 'number')
          ? `${nutriments['fiber_serving'].toFixed(1)}g`
          : 'N/A',
      });
    }

    // Protein
    if (nutriments['proteins_100g'] !== undefined && typeof nutriments['proteins_100g'] === 'number') {
      nutritionFacts.push({
        label: 'Protein',
        value: `${nutriments['proteins_100g'].toFixed(1)}g`,
        per100g: `${nutriments['proteins_100g'].toFixed(1)}g`,
        perServing: (nutriments['proteins_serving'] !== undefined && typeof nutriments['proteins_serving'] === 'number')
          ? `${nutriments['proteins_serving'].toFixed(1)}g`
          : 'N/A',
      });
    }

    // Salt
    if (nutriments['salt_100g'] !== undefined && typeof nutriments['salt_100g'] === 'number') {
      nutritionFacts.push({
        label: 'Salt',
        value: `${nutriments['salt_100g'].toFixed(2)}g`,
        per100g: `${nutriments['salt_100g'].toFixed(2)}g`,
        perServing: (nutriments['salt_serving'] !== undefined && typeof nutriments['salt_serving'] === 'number')
          ? `${nutriments['salt_serving'].toFixed(2)}g`
          : 'N/A',
      });
    }

    // Sodium
    if (nutriments['sodium_100g'] !== undefined && typeof nutriments['sodium_100g'] === 'number') {
      nutritionFacts.push({
        label: 'Sodium',
        value: `${nutriments['sodium_100g'].toFixed(2)}g`,
        per100g: `${nutriments['sodium_100g'].toFixed(2)}g`,
        perServing: (nutriments['sodium_serving'] !== undefined && typeof nutriments['sodium_serving'] === 'number')
          ? `${nutriments['sodium_serving'].toFixed(2)}g`
          : 'N/A',
      });
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-3 sm:py-3.5 md:py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-gray-600 hover:text-gray-900 active:text-gray-950 transition-colors touch-manipulation"
            aria-label="Back to products"
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5 sm:mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            <span className="text-sm sm:text-base font-medium">Back to Products</span>
          </button>
        </div>
      </div>

      {/* Product Content */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Product Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:p-5 md:p-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1.5 sm:mb-2 break-words">
                  {product_name || 'Unnamed Product'}
                </h1>
                {code && (
                  <p className="text-xs sm:text-sm text-gray-600 break-all">
                    Barcode: <span className="font-mono">{code}</span>
                  </p>
                )}
              </div>
              {/* Nutrition Grade Badge */}
              <div className="flex-shrink-0">
                <div
                  className={`${getGradeColor(nutrition_grade_fr)} text-white font-bold rounded-full w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center shadow-md text-base sm:text-lg md:text-xl`}
                  title={`Nutrition Grade: ${nutritionGrade}`}
                >
                  {nutritionGrade}
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 md:p-6">
            {/* Product Image */}
            <div className="mb-6 sm:mb-7 md:mb-8">
              <div className="relative w-full max-w-md mx-auto bg-gray-100 rounded-lg overflow-hidden">
                {image_url ? (
                  <img
                    src={image_url}
                    alt={product_name || 'Product image'}
                    className="w-full h-auto object-contain"
                    loading="lazy"
                    onError={(e) => {
                      // Prevent infinite error loop
                      if (e.target.src && !e.target.src.includes('placeholder')) {
                        e.target.onerror = null; // Remove error handler
                        e.target.src = 'https://via.placeholder.com/400x400?text=No+Image';
                      }
                    }}
                  />
                ) : (
                  <div className="w-full aspect-square flex items-center justify-center bg-gray-100">
                    <svg
                      className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 text-gray-400"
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
              </div>
            </div>

            {/* Categories */}
            {categoryList.length > 0 && (
              <div className="mb-6 sm:mb-7 md:mb-8">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">Categories</h2>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {categoryList.map((category, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-blue-100 text-blue-800 break-words"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Labels */}
            {labels.length > 0 && (
              <div className="mb-6 sm:mb-7 md:mb-8">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">Labels</h2>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {labels.map((label, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-green-100 text-green-800 capitalize break-words"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Ingredients */}
            <div className="mb-6 sm:mb-7 md:mb-8">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">Ingredients</h2>
              <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                {ingredients_text ? (
                  <p className="text-sm sm:text-base text-gray-800 leading-relaxed whitespace-pre-wrap break-words">
                    {ingredients_text}
                  </p>
                ) : (
                  <p className="text-xs sm:text-sm text-gray-500 italic">No ingredients information available</p>
                )}
              </div>
            </div>

            {/* Nutritional Information */}
            {nutritionFacts.length > 0 && (
              <div className="mb-6 sm:mb-7 md:mb-8">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">Nutritional Information</h2>
                <div className="overflow-x-auto -mx-4 sm:-mx-0">
                  <div className="inline-block min-w-full align-middle">
                    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 rounded-lg">
                      <table className="min-w-full divide-y divide-gray-300">
                        <thead className="bg-gray-50">
                          <tr>
                            <th scope="col" className="px-3 sm:px-4 py-2.5 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Nutrient
                            </th>
                            <th scope="col" className="px-3 sm:px-4 py-2.5 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Per 100g
                            </th>
                            <th scope="col" className="px-3 sm:px-4 py-2.5 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Per Serving
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {nutritionFacts.map((fact, index) => (
                            <tr key={index} className="hover:bg-gray-50 transition-colors">
                              <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-medium text-gray-900 whitespace-normal">
                                {fact.label}
                                {fact.saturated && (
                                  <div className="text-xs text-gray-500 mt-0.5 sm:mt-1">{fact.saturated}</div>
                                )}
                                {fact.sugars && (
                                  <div className="text-xs text-gray-500 mt-0.5 sm:mt-1">{fact.sugars}</div>
                                )}
                              </td>
                              <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-gray-700 whitespace-nowrap">
                                {fact.per100g}
                              </td>
                              <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-gray-700 whitespace-nowrap">
                                {fact.perServing}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Footer with back button */}
            <div className="pt-4 sm:pt-5 md:pt-6 border-t border-gray-200">
              <button
                onClick={() => navigate('/')}
                className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors font-medium text-sm sm:text-base touch-manipulation"
              >
                Back to Products
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
