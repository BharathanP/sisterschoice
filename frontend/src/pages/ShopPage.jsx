import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Filter,
  SlidersHorizontal,
  X,
  Search,
  Check,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import ProductCard from '../components/common/ProductCard';
import { ProductGridSkeleton } from '../components/common/SkeletonLoader';
import { productService } from '../services/productService';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter states
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Active query parameters
  const currentCategory = searchParams.get('category') || '';
  const currentSearch = searchParams.get('search') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentTag = searchParams.get('tag') || '';
  const currentMinPrice = searchParams.get('minPrice') || '';
  const currentMaxPrice = searchParams.get('maxPrice') || '';
  const currentRating = searchParams.get('rating') || '';
  const currentPage = Number(searchParams.get('page')) || 1;

  // Local price input state
  const [minPriceInput, setMinPriceInput] = useState(currentMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(currentMaxPrice);

  // Load categories
  useEffect(() => {
    productService.getCategories().then((data) => {
      if (data.categories) setCategories(data.categories);
    });
  }, []);

  // Fetch products whenever search params change
  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const params = {
          page: currentPage,
          limit: 12,
          sort: currentSort,
        };

        if (currentCategory) params.category = currentCategory;
        if (currentSearch) params.search = currentSearch;
        if (currentTag) params.tag = currentTag;
        if (currentMinPrice) params.minPrice = currentMinPrice;
        if (currentMaxPrice) params.maxPrice = currentMaxPrice;
        if (currentRating) params.rating = currentRating;

        const data = await productService.getProducts(params);
        if (data.success) {
          setProducts(data.products);
          setTotalProducts(data.totalProducts);
          setTotalPages(data.totalPages);
        }
      } catch (err) {
        console.error('Error fetching catalog:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [
    currentCategory,
    currentSearch,
    currentSort,
    currentTag,
    currentMinPrice,
    currentMaxPrice,
    currentRating,
    currentPage,
  ]);

  // Helper to update individual URL query param
  const updateQuery = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1'); // reset to page 1 on filter
    setSearchParams(newParams);
  };

  const handleApplyPrice = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (minPriceInput) newParams.set('minPrice', minPriceInput);
    else newParams.delete('minPrice');

    if (maxPriceInput) newParams.set('maxPrice', maxPriceInput);
    else newParams.delete('maxPrice');

    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const resetAllFilters = () => {
    setMinPriceInput('');
    setMaxPriceInput('');
    setSearchParams({});
  };

  const tagsList = [
    { label: 'All Natural', value: '' },
    { label: 'Jaggery Based', value: 'jaggery-based' },
    { label: 'Sugar-Free', value: 'sugar-free' },
    { label: 'Gluten-Free', value: 'gluten-free' },
    { label: 'Vegan Friendly', value: 'vegan' },
    { label: 'Antioxidant Rich', value: 'antioxidant-king' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Title & Breadcrumbs */}
      <div className="border-b border-cream-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-widest uppercase text-millet-700">Online Store</span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 pt-1">
            {currentCategory
              ? categories.find((c) => c.slug === currentCategory)?.name || 'Natural Products'
              : currentSearch
              ? `Search Results for "${currentSearch}"`
              : 'Our Complete Handcrafted Collection'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 pt-1">
            Showing {products.length} of {totalProducts} traditional farm-fresh delicacies
          </p>
        </div>

        {/* Sort & Mobile Filter Trigger */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden px-4 py-2 rounded-xl bg-white border border-cream-300 text-stone-800 text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <SlidersHorizontal className="w-4 h-4 text-millet-600" />
            Filters
          </button>

          {/* Sort selector */}
          <div className="relative">
            <select
              value={currentSort}
              onChange={(e) => updateQuery('sort', e.target.value)}
              className="appearance-none px-4 py-2 pr-8 rounded-xl bg-white border border-cream-300 text-stone-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-millet-600 cursor-pointer shadow-sm"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popular">Most Popular</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-stone-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* DESKTOP FILTER SIDEBAR */}
        <aside className="hidden lg:block space-y-6 bg-white p-6 rounded-3xl border border-cream-200/80 shadow-soft h-fit sticky top-28">
          <div className="flex items-center justify-between pb-3 border-b border-cream-200">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-millet-700" />
              <h3 className="font-serif font-bold text-stone-900 text-base">Filter Products</h3>
            </div>
            <button
              onClick={resetAllFilters}
              className="text-xs text-stone-400 hover:text-red-500 flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Categories */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-700">Categories</label>
            <div className="space-y-1 text-xs">
              <button
                type="button"
                onClick={() => updateQuery('category', '')}
                className={`w-full text-left px-3 py-2 rounded-xl transition font-medium ${
                  !currentCategory
                    ? 'bg-millet-700 text-white font-semibold'
                    : 'text-stone-700 hover:bg-cream-100'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => updateQuery('category', cat.slug)}
                  className={`w-full text-left px-3 py-2 rounded-xl transition font-medium flex items-center justify-between ${
                    currentCategory === cat.slug
                      ? 'bg-millet-700 text-white font-semibold'
                      : 'text-stone-700 hover:bg-cream-100'
                  }`}
                >
                  <span>{cat.name}</span>
                  {cat.productCount && (
                    <span className="text-[10px] opacity-75">({cat.productCount})</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Dietary Tags */}
          <div className="space-y-2 pt-3 border-t border-cream-200">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-700">Special Tags</label>
            <div className="flex flex-wrap gap-1.5">
              {tagsList.map((tag) => (
                <button
                  key={tag.value}
                  type="button"
                  onClick={() => updateQuery('tag', tag.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition ${
                    currentTag === tag.value
                      ? 'bg-turmeric-500 text-brown-950 font-bold'
                      : 'bg-cream-100 text-stone-700 hover:bg-cream-200'
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2 pt-3 border-t border-cream-200">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-700">Price Range (₹)</label>
            <form onSubmit={handleApplyPrice} className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
                />
                <span className="text-stone-400 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-1.5 bg-stone-800 hover:bg-stone-900 text-white text-xs font-medium rounded-xl transition"
              >
                Apply Price
              </button>
            </form>
          </div>
        </aside>

        {/* PRODUCTS GRID */}
        <main className="lg:col-span-3 space-y-8">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl border border-cream-200 p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-cream-100 text-stone-400 mx-auto flex items-center justify-center">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="font-serif font-bold text-xl text-stone-800">No matching delicacies found</h3>
              <p className="text-sm text-stone-500 max-w-sm mx-auto">
                Try clearing selected filters or search with different keywords like ragi, kavuni, or laddu.
              </p>
              <button
                onClick={resetAllFilters}
                className="px-6 py-2.5 rounded-xl bg-millet-700 text-white text-xs font-semibold hover:bg-millet-800 transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pt-6 flex justify-center items-center gap-2">
                  <button
                    onClick={() => updateQuery('page', currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="px-4 py-2 rounded-xl bg-white border border-cream-300 text-xs font-medium text-stone-700 hover:bg-cream-100 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx + 1}
                      onClick={() => updateQuery('page', idx + 1)}
                      className={`w-9 h-9 rounded-xl text-xs font-semibold transition ${
                        currentPage === idx + 1
                          ? 'bg-millet-700 text-white shadow-sm'
                          : 'bg-white border border-cream-300 text-stone-700 hover:bg-cream-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}

                  <button
                    onClick={() => updateQuery('page', currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="px-4 py-2 rounded-xl bg-white border border-cream-300 text-xs font-medium text-stone-700 hover:bg-cream-100 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* MOBILE FILTER MODAL DRAWER */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden lg:hidden">
          <div
            className="absolute inset-0 bg-stone-900/50 backdrop-blur-sm"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-xs bg-white p-6 flex flex-col justify-between shadow-2xl">
              <div className="space-y-6 overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-cream-200">
                  <h3 className="font-serif font-bold text-stone-900 text-lg">Filter Products</h3>
                  <button
                    onClick={() => setMobileFilterOpen(false)}
                    className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Categories */}
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-stone-700">Categories</p>
                  <div className="space-y-1 text-xs">
                    <button
                      onClick={() => {
                        updateQuery('category', '');
                        setMobileFilterOpen(false);
                      }}
                      className="w-full text-left p-2 rounded-lg hover:bg-cream-100 font-medium"
                    >
                      All Categories
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c._id}
                        onClick={() => {
                          updateQuery('category', c.slug);
                          setMobileFilterOpen(false);
                        }}
                        className="w-full text-left p-2 rounded-lg hover:bg-cream-100 font-medium"
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-cream-200 flex gap-2">
                <button
                  onClick={() => {
                    resetAllFilters();
                    setMobileFilterOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-cream-300 text-xs font-semibold text-stone-700"
                >
                  Reset
                </button>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-millet-700 text-xs font-semibold text-white"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
