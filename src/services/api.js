/**
 * Enhanced API Service Layer for OpenFoodFacts
 * Includes retry logic, better error handling, and fallbacks
 */

// Use local proxy in development to avoid CORS issues
// In production, this should be replaced with the full URL or a production proxy
const API_BASE_URL = import.meta.env.DEV ? '/api' : 'https://world.openfoodfacts.org';
const PRODUCTS_PER_PAGE = 24;
const REQUEST_TIMEOUT = 30000;
const MAX_RETRIES = 3;

// Custom error classes
export class NetworkError extends Error {
  constructor(message = 'Network error. Please check your internet connection.') {
    super(message);
    this.name = 'NetworkError';
    this.isNetworkError = true;
  }
}

export class TimeoutError extends Error {
  constructor(message = 'Request timed out. Please try again.') {
    super(message);
    this.name = 'TimeoutError';
    this.isTimeoutError = true;
  }
}

export class NotFoundError extends Error {
  constructor(message = 'Resource not found.') {
    super(message);
    this.name = 'NotFoundError';
    this.isNotFoundError = true;
  }
}

export class ServerError extends Error {
  constructor(status, message = 'Server error. Please try again later.') {
    super(message);
    this.name = 'ServerError';
    this.status = status;
    this.isServerError = true;
  }
}

export class RateLimitError extends Error {
  constructor(message = 'Too many requests. Please wait a moment and try again.') {
    super(message);
    this.name = 'RateLimitError';
    this.isRateLimitError = true;
  }
}

const createTimeout = (ms) => {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new TimeoutError()), ms);
  });
};

const handleApiError = (error, defaultMessage) => {
  if (error instanceof NetworkError ||
    error instanceof TimeoutError ||
    error instanceof NotFoundError ||
    error instanceof ServerError ||
    error instanceof RateLimitError) {
    throw error;
  }

  if (error instanceof TypeError && error.message.includes('fetch')) {
    throw new NetworkError('Unable to connect to the server. Please check your internet connection.');
  }

  if (error.message) {
    throw new Error(error.message || defaultMessage);
  }

  throw new Error(defaultMessage);
};

/**
 * Base fetch with timeout and error handling
 */
const fetchApi = async (url, options = {}) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const response = await Promise.race([
        fetch(url, {
          ...options,
          signal: controller.signal,
          headers: {
            'User-Agent': 'FoodProductExplorer/1.0',
            ...options.headers
          }
        }),
        createTimeout(REQUEST_TIMEOUT)
      ]);

      clearTimeout(timeoutId);

      if (response.status === 404) {
        throw new NotFoundError('The requested resource was not found.');
      }

      if (response.status === 429) {
        throw new RateLimitError();
      }

      if (response.status >= 500) {
        throw new ServerError(response.status, `Server error (${response.status}). The OpenFoodFacts API might be down.`);
      }

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      let data;
      try {
        data = await response.json();
      } catch (jsonError) {
        throw new Error('Invalid response format from server.');
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error.name === 'AbortError') {
        throw new TimeoutError();
      }
      throw error;
    }
  } catch (error) {
    handleApiError(error, 'Failed to fetch data from API');
  }
};

/**
 * Fetch with retry logic and exponential backoff
 */
const fetchWithRetry = async (url, options = {}, maxRetries = MAX_RETRIES) => {
  let lastError;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fetchApi(url, options);
    } catch (error) {
      lastError = error;

      // Don't retry on client errors
      if (error instanceof NotFoundError ||
        (error instanceof ServerError && error.status >= 400 && error.status < 500 && error.status !== 429)) {
        throw error;
      }

      // Wait before retrying with exponential backoff
      if (attempt < maxRetries - 1) {
        const delayMs = Math.min(1000 * Math.pow(2, attempt), 5000);
        console.log(`Retrying request (attempt ${attempt + 2}/${maxRetries}) after ${delayMs}ms...`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
};

/**
 * Fetch products by category with pagination
 */
export const fetchProductsByCategory = async (category, page = 1) => {
  try {
    if (!category || typeof category !== 'string' || category.trim() === '') {
      throw new Error('Category is required and must be a non-empty string');
    }

    if (page < 1 || !Number.isInteger(page)) {
      throw new Error('Page must be a positive integer');
    }

    const url = `${API_BASE_URL}/api/v2/search?categories_tags=${encodeURIComponent(category)}&page=${page}&page_size=${PRODUCTS_PER_PAGE}&fields=code,product_name,image_url,categories,ingredients_text,nutrition_grades,nutriments,labels_tags`;

    const data = await fetchWithRetry(url);

    if (!data || typeof data !== 'object') {
      throw new Error('Invalid response format from server');
    }

    return {
      products: Array.isArray(data.products) ? data.products : [],
      count: typeof data.count === 'number' ? data.count : 0,
      page: typeof data.page === 'number' ? data.page : page,
      pageSize: typeof data.page_size === 'number' ? data.page_size : PRODUCTS_PER_PAGE,
      pageCount: typeof data.page_count === 'number' ? data.page_count : 0
    };
  } catch (error) {
    if (error instanceof NetworkError ||
      error instanceof TimeoutError ||
      error instanceof NotFoundError ||
      error instanceof ServerError ||
      error instanceof RateLimitError) {
      throw error;
    }
    handleApiError(error, 'Failed to fetch products by category');
  }
};

/**
 * Search products by name with pagination
 */
export const searchProductsByName = async (query, page = 1) => {
  try {
    if (!query || query.trim() === '') {
      return {
        products: [],
        count: 0,
        page: 1,
        pageSize: PRODUCTS_PER_PAGE,
        pageCount: 0
      };
    }

    if (page < 1 || !Number.isInteger(page)) {
      throw new Error('Page must be a positive integer');
    }

    if (query.length > 200) {
      throw new Error('Search query is too long.');
    }

    const url = `${API_BASE_URL}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&page_size=${PRODUCTS_PER_PAGE}&page=${page}&json=1&fields=code,product_name,image_url,categories,ingredients_text,nutrition_grades,nutriments,labels_tags`;

    const data = await fetchWithRetry(url);

    if (!data || typeof data !== 'object') {
      throw new Error('Invalid response format from server');
    }

    return {
      products: Array.isArray(data.products) ? data.products : [],
      count: typeof data.count === 'number' ? data.count : 0,
      page: typeof data.page === 'number' ? data.page : page,
      pageSize: typeof data.page_size === 'number' ? data.page_size : PRODUCTS_PER_PAGE,
      pageCount: typeof data.page_count === 'number' ? data.page_count : 0
    };
  } catch (error) {
    if (error instanceof NetworkError ||
      error instanceof TimeoutError ||
      error instanceof NotFoundError ||
      error instanceof ServerError ||
      error instanceof RateLimitError) {
      throw error;
    }
    handleApiError(error, 'Failed to search products by name');
  }
};

const isValidBarcodeFormat = (barcode) => {
  const cleaned = barcode.trim().replace(/\s+/g, '');
  const barcodeRegex = /^\d{8,13}$/;
  return barcodeRegex.test(cleaned);
};

/**
 * Get a single product by barcode - FIXED VERSION
 */
export const searchProductByBarcode = async (barcode) => {
  try {
    if (!barcode || barcode.trim() === '') {
      throw new Error('Barcode is required');
    }

    if (!isValidBarcodeFormat(barcode)) {
      throw new Error('Invalid barcode format. Please enter a valid EAN or UPC barcode (8-13 digits).');
    }

    const cleanedBarcode = barcode.trim().replace(/\s+/g, '');
    // FIXED: Using v0 instead of v2 as per assignment specs
    const url = `${API_BASE_URL}/api/v0/product/${encodeURIComponent(cleanedBarcode)}.json`;

    let data;
    try {
      data = await fetchWithRetry(url);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw new NotFoundError(`Product with barcode ${cleanedBarcode} was not found.`);
      }
      throw error;
    }

    if (data.status === 0 || !data.product) {
      throw new NotFoundError(`Product with barcode ${cleanedBarcode} was not found in the database.`);
    }

    if (typeof data.product !== 'object' || data.product === null) {
      throw new Error('Invalid product data received');
    }

    return data.product;
  } catch (error) {
    if (error instanceof NetworkError ||
      error instanceof TimeoutError ||
      error instanceof NotFoundError ||
      error instanceof ServerError ||
      error instanceof RateLimitError) {
      throw error;
    }
    handleApiError(error, `Failed to fetch product by barcode`);
  }
};

/**
 * Fallback categories when API fails
 */
const getDefaultCategories = () => {
  return [
    { id: 'en:beverages', name: 'Beverages', products: 50000 },
    { id: 'en:snacks', name: 'Snacks', products: 45000 },
    { id: 'en:dairy', name: 'Dairy', products: 40000 },
    { id: 'en:plant-based-foods-and-beverages', name: 'Plant-based foods', products: 38000 },
    { id: 'en:breakfast-cereals', name: 'Breakfast Cereals', products: 35000 },
    { id: 'en:sweet-snacks', name: 'Sweet Snacks', products: 32000 },
    { id: 'en:biscuits-and-cakes', name: 'Biscuits and Cakes', products: 30000 },
    { id: 'en:chocolates', name: 'Chocolates', products: 28000 },
    { id: 'en:frozen-foods', name: 'Frozen Foods', products: 25000 },
    { id: 'en:desserts', name: 'Desserts', products: 23000 },
    { id: 'en:spreads', name: 'Spreads', products: 20000 },
    { id: 'en:sauces', name: 'Sauces', products: 18000 },
    { id: 'en:pasta', name: 'Pasta', products: 15000 },
    { id: 'en:bread', name: 'Bread', products: 14000 },
    { id: 'en:cheese', name: 'Cheese', products: 12000 }
  ];
};

/**
 * Fetch available categories - IMPROVED VERSION
 */
export const fetchCategories = async () => {
  try {
    // Try the main categories endpoint
    const url = `${API_BASE_URL}/categories.json`;

    const data = await fetchWithRetry(url, {}, 2); // Only 2 retries for categories

    if (!data || !Array.isArray(data.tags)) {
      console.warn('Invalid categories response, using defaults');
      return getDefaultCategories();
    }

    const categories = data.tags
      .filter(tag => tag && tag.name && tag.products > 100)
      .map(tag => ({
        id: tag.id,
        name: tag.name,
        products: tag.products
      }))
      .sort((a, b) => b.products - a.products)
      .slice(0, 50);

    return categories.length > 0 ? categories : getDefaultCategories();
  } catch (error) {
    console.error('Error fetching categories, using defaults:', error);
    return getDefaultCategories();
  }
};

/**
 * Fetch popular products (default view)
 */
export const fetchPopularProducts = async (page = 1) => {
  try {
    if (page < 1 || !Number.isInteger(page)) {
      throw new Error('Page must be a positive integer');
    }

    const url = `${API_BASE_URL}/api/v2/search?sort_by=unique_scans_n&page=${page}&page_size=${PRODUCTS_PER_PAGE}&fields=code,product_name,image_url,categories,ingredients_text,nutrition_grades,nutriments,labels_tags`;

    const data = await fetchWithRetry(url);

    if (!data || typeof data !== 'object') {
      throw new Error('Invalid response format from server');
    }

    return {
      products: Array.isArray(data.products) ? data.products : [],
      count: typeof data.count === 'number' ? data.count : 0,
      page: typeof data.page === 'number' ? data.page : page,
      pageSize: typeof data.page_size === 'number' ? data.page_size : PRODUCTS_PER_PAGE,
      pageCount: typeof data.page_count === 'number' ? data.page_count : 0
    };
  } catch (error) {
    if (error instanceof NetworkError ||
      error instanceof TimeoutError ||
      error instanceof NotFoundError ||
      error instanceof ServerError ||
      error instanceof RateLimitError) {
      throw error;
    }
    handleApiError(error, 'Failed to fetch popular products');
  }
};