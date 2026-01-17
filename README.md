# 🍕 Food Product Explorer

A modern, eye-catching web application for exploring and discovering food products from around the world. Built with React and powered by the OpenFoodFacts API, this app features a stunning navy blue minimalist design with glassmorphism effects.

![Food Product Explorer](src/image/woman-reading-food-labels-at-grocery-store.webp)

## ✨ Features

### 🔍 Search Capabilities
- **Text Search**: Search products by name with real-time debouncing
- **Barcode Search**: Look up products using EAN/UPC barcodes
- **Category Filtering**: Browse products by category
- **Smart Sorting**: Sort by name (A-Z/Z-A) or nutrition grade

### 🎨 Modern UI/UX
- **Navy Blue Minimalist Design**: Eye-catching color scheme with professional aesthetics
- **Glassmorphism Effects**: Frosted glass inputs and components
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- **Smooth Animations**: Hover effects, scaling, and transitions throughout
- **Background Image**: Beautiful grocery store background with overlay

### 📊 Product Information
- Product images and names
- Ingredients list
- Nutrition grades (A-E rating)
- Product categories
- Detailed product pages

### ⚡ Performance Features
- **Infinite Scroll**: Automatically loads more products as you scroll
- **Lazy Loading**: Images load on demand for better performance
- **Debounced Search**: Optimized API calls to reduce server load
- **Error Handling**: Graceful error states with retry options

## 🛠️ Technologies Used

- **React** 18.3.1 - UI framework
- **React Router** 7.1.1 - Navigation and routing
- **Vite** 6.0.5 - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **OpenFoodFacts API** - Product data source
- **Inter Font** - Modern typography

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Steps

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/food-product-explorer.git
cd food-product-explorer
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm run dev
```

4. **Open in browser**
```
http://localhost:5173
```

## 🚀 Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist` directory.

## 📱 Usage

### Search by Name
1. Type a product name in the search bar (e.g., "chocolate", "pizza")
2. Results appear automatically after 500ms
3. Click any product card to view details

### Search by Barcode
1. Enter a barcode in the barcode search field
2. Click "Search" or press Enter
3. View the product details directly

### Filter & Sort
1. Use the category dropdown to filter by product type
2. Use the sort dropdown to organize results
3. Scroll down to load more products

## 🏗️ Project Structure

```
food-product-explorer/
├── src/
│   ├── components/          # Reusable components
│   │   ├── BarcodeSearch.jsx
│   │   ├── CategoryFilter.jsx
│   │   ├── LoadingSpinner.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductDetail.jsx
│   │   ├── ProductList.jsx
│   │   ├── SearchBar.jsx
│   │   └── SortControls.jsx
│   ├── contexts/            # React Context
│   │   └── ProductContext.jsx
│   ├── pages/               # Page components
│   │   ├── HomePage.jsx
│   │   └── ProductDetailPage.jsx
│   ├── services/            # API services
│   │   └── api.js
│   ├── image/               # Images and assets
│   ├── App.jsx              # Main app component
│   ├── index.css            # Global styles
│   └── main.jsx             # Entry point
├── public/                  # Static assets
├── vite.config.js           # Vite configuration
├── tailwind.config.js       # Tailwind configuration
├── package.json
└── README.md
```

## 🎨 Design Features

### Color Palette
- **Primary Navy**: `#0F172A` (slate-900)
- **Secondary Navy**: `#1E293B` (slate-800)
- **Accent Blue**: `#3B82F6` (blue-500)
- **Text Light**: `#F8FAFC` (slate-50)

### Key Design Elements
- Glassmorphism on search inputs and filters
- Navy gradient backgrounds
- White product cards with subtle shadows
- Smooth hover animations (scale, shadow, translate)
- Custom navy-themed scrollbar
- Background image with overlay effect

## 🌐 API Integration

This app uses the [OpenFoodFacts API](https://world.openfoodfacts.org/) to fetch product data.

### Vite Proxy Configuration
The app uses a Vite proxy to handle CORS issues:
```javascript
server: {
  proxy: {
    '/api': {
      target: 'https://world.openfoodfacts.org',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')
    }
  }
}
```

### API Endpoints Used
- `/api/v2/search` - Search and filter products
- `/api/v0/product/{barcode}.json` - Get product by barcode
- `/cgi/search.pl?search_terms=...&json=1` - Text search

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [OpenFoodFacts](https://world.openfoodfacts.org/) for providing the product database
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [React](https://react.dev/) for the UI framework
- [Vite](https://vitejs.dev/) for the blazing-fast build tool

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Built with ❤️ using React and modern web technologies**
