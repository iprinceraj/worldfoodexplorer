import React, { useEffect } from 'react';
import { useProduct } from '../contexts/ProductContext';
import SearchBar from '../components/SearchBar';
import BarcodeSearch from '../components/BarcodeSearch';
import CategoryFilter from '../components/CategoryFilter';
import SortControls from '../components/SortControls';
import ProductList from '../components/ProductList';
import LoadingSpinner from '../components/LoadingSpinner';
import backgroundImage from '../image/woman-reading-food-labels-at-grocery-store.webp';


const HomePage = () => {
  const { loading, products, fetchProducts, searchQuery, selectedCategory } = useProduct();


  useEffect(() => {
    // Only fetch if we don't have products and no search/filter is active
    if (products.length === 0 && !searchQuery && !selectedCategory) {
      fetchProducts(1, false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen">
      {/* Header Section with Background Image */}
      <header className="relative overflow-hidden shadow-2xl">
        {/* Background Image with Blur */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        >
          {/* Blur overlay */}
          <div className="absolute inset-0 bg-slate-900/70"></div>
        </div>

        {/* Decorative gradient overlays */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-400 rounded-full filter blur-3xl"></div>
        </div>

        {/* Title Section with Padding */}
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 sm:py-8 md:py-10 relative z-10">
          <div className="text-center mb-6 sm:mb-8 md:mb-10 animate-fade-in">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3 tracking-tight">
              Food Product Explorer
            </h1>
            <p className="mt-2 sm:mt-3 text-sm sm:text-base md:text-lg text-slate-300 px-2 font-light">
              Discover and explore food products from around the world
            </p>
          </div>
        </div>

        {/* Search Controls - Full Width with Glass Effect */}
        <div className="pb-6 sm:pb-8 md:pb-10 relative z-10">
          {/* Barcode Search - Full Width */}
          <div className="mb-4 sm:mb-6">
            <BarcodeSearch />
          </div>

          {/* OR Divider and Text Search - Constrained */}
          <div className="space-y-4 sm:space-y-6 max-w-3xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
            {/* Divider with modern styling */}
            <div className="relative py-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-600/50"></div>
              </div>
              <div className="relative flex justify-center text-xs sm:text-sm">
                <span className="px-4 sm:px-6 bg-slate-800/80 backdrop-blur-sm text-slate-300 font-medium rounded-full border border-slate-600/50">OR</span>
              </div>
            </div>

            {/* Text Search */}
            <div>
              <SearchBar />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with Navy Background */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 sm:py-8 md:py-10">
        {/* Filters and Sort Controls with Glass Cards */}
        <div className="mb-8 sm:mb-10 space-y-4 sm:space-y-5 md:space-y-0 md:flex md:items-end md:justify-between md:gap-6 animate-fade-in">
          {/* Category Filter */}
          <div className="w-full md:flex-1">
            <CategoryFilter />
          </div>

          {/* Sort Controls */}
          <div className="w-full md:flex-1">
            <SortControls />
          </div>
        </div>

        {/* Loading State - Initial Load */}
        {loading && products.length === 0 && (
          <LoadingSpinner message="Loading products..." size="large" />
        )}

        {/* Product List */}
        {(!loading || products.length > 0) && <ProductList />}
      </main>

      {/* Footer with Navy Theme */}
      <footer className="bg-slate-900 border-t border-slate-700/50 mt-12 sm:mt-16 md:mt-20">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 sm:py-7 md:py-8">
          <p className="text-center text-xs sm:text-sm text-slate-400">
            Powered by{' '}
            <a
              href="https://world.openfoodfacts.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 font-medium transition-colors underline-offset-2 hover:underline"
            >
              OpenFoodFacts
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
