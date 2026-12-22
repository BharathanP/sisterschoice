import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  ShieldAlert,
  LogOut,
  Package,
  MapPin,
  Settings,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { productService } from '../../services/productService';
import BrandLogo from '../common/BrandLogo';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount, setIsDrawerOpen } = useCart();
  const { wishlistCount } = useWishlist();

  // Search & Autocomplete
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchRef = useRef(null);

  // Mobile menu
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // User Dropdown
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setShowSearchDropdown(false);
  }, [location.pathname]);

  // Live search suggestions debounce
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const data = await productService.getProducts({ search: searchTerm, limit: 5 });
        if (data.products) {
          setSuggestions(data.products);
          setShowSearchDropdown(true);
        }
      } catch (err) {
        // Ignore
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setShowSearchDropdown(false);
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-cream-200/80 transition-shadow duration-300 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-stone-700 hover:text-millet-700 rounded-xl"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Logo */}
          <Link to="/" className="shrink-0">
            <BrandLogo size="md" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-7 text-sm font-medium text-stone-700">
            <Link
              to="/"
              className={`hover:text-millet-700 transition ${
                location.pathname === '/' ? 'text-millet-700 font-semibold' : ''
              }`}
            >
              Home
            </Link>
            <Link
              to="/shop"
              className={`hover:text-millet-700 transition ${
                location.pathname === '/shop' && !location.search ? 'text-millet-700 font-semibold' : ''
              }`}
            >
              All Delicacies
            </Link>
            <Link
              to="/shop?category=millet-laddus"
              className="hover:text-millet-700 transition"
            >
              Millet Laddus
            </Link>
            <Link
              to="/about"
              className={`hover:text-millet-700 transition ${
                location.pathname === '/about' ? 'text-millet-700 font-semibold' : ''
              }`}
            >
              Our Story
            </Link>
            <Link
              to="/contact"
              className={`hover:text-millet-700 transition ${
                location.pathname === '/contact' ? 'text-millet-700 font-semibold' : ''
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Search Bar (Desktop) */}
          <div ref={searchRef} className="hidden md:flex flex-1 max-w-xs lg:max-w-sm relative">
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSearchDropdown(true)}
                placeholder="Search ragi, kavuni, dry fruit..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-full bg-cream-100 border border-cream-300 focus:bg-white focus:outline-none focus:ring-1 focus:ring-millet-600 transition"
              />
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            {/* Suggestions Dropdown */}
            {showSearchDropdown && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-soft-lg border border-cream-200 overflow-hidden z-50">
                <div className="p-2 space-y-1">
                  {suggestions.map((item) => (
                    <Link
                      key={item._id}
                      to={`/product/${item.slug}`}
                      onClick={() => setShowSearchDropdown(false)}
                      className="flex items-center gap-3 p-2 hover:bg-cream-100 rounded-xl transition"
                    >
                      <img
                        src={item.images?.[0]?.url}
                        alt={item.name}
                        className="w-10 h-10 object-cover rounded-lg bg-cream-50"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-stone-900 truncate">{item.name}</p>
                        <p className="text-[11px] text-millet-700 font-medium">₹{item.price}</p>
                      </div>
                    </Link>
                  ))}
                  <button
                    onClick={handleSearchSubmit}
                    className="w-full py-2 text-center text-xs text-millet-700 font-semibold hover:bg-cream-100 rounded-lg transition"
                  >
                    View all matching results →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Action Icons: Wishlist, Cart, User */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Wishlist */}
            <Link
              to="/account?tab=wishlist"
              className="p-2.5 rounded-full text-stone-600 hover:text-red-500 hover:bg-cream-100 transition relative"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Drawer Trigger */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="p-2.5 rounded-full text-stone-600 hover:text-millet-700 hover:bg-cream-100 transition relative"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-millet-700 text-cream-100 rounded-full text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Account Menu */}
            <div ref={userMenuRef} className="relative">
              {isAuthenticated ? (
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1.5 p-1.5 sm:px-3 rounded-full hover:bg-cream-100 transition text-stone-800"
                >
                  <div className="w-8 h-8 rounded-full bg-turmeric-500/20 text-brown-900 font-bold text-xs flex items-center justify-center border border-turmeric-500/30">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden md:inline text-xs font-semibold max-w-[90px] truncate">
                    {user?.name?.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
                </button>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-millet-600 text-white text-xs font-medium hover:bg-millet-700 transition shadow-sm"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Login</span>
                </Link>
              )}

              {/* User Dropdown Popup */}
              {userDropdownOpen && isAuthenticated && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-soft-lg border border-cream-200 overflow-hidden z-50">
                  <div className="p-3 border-b border-cream-200 bg-cream-50">
                    <p className="text-xs font-semibold text-stone-900">{user?.name}</p>
                    <p className="text-[11px] text-stone-500 truncate">{user?.email}</p>
                    {isAdmin && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-turmeric-100 text-brown-900 text-[10px] font-bold uppercase">
                        Store Admin
                      </span>
                    )}
                  </div>

                  <div className="p-2 space-y-1 text-xs">
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 hover:bg-cream-100 font-medium text-millet-700"
                      >
                        <Settings className="w-4 h-4 text-millet-600" />
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      to="/account?tab=orders"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 hover:bg-cream-100 font-medium"
                    >
                      <Package className="w-4 h-4 text-stone-500" />
                      My Orders
                    </Link>
                    <Link
                      to="/account?tab=addresses"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 hover:bg-cream-100 font-medium"
                    >
                      <MapPin className="w-4 h-4 text-stone-500" />
                      Saved Addresses
                    </Link>
                    <Link
                      to="/account?tab=wishlist"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 hover:bg-cream-100 font-medium"
                    >
                      <Heart className="w-4 h-4 text-stone-500" />
                      Wishlist ({wishlistCount})
                    </Link>
                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 font-medium transition text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-cream-200 bg-white p-4 space-y-4">
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search handcrafted millet laddus..."
              className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-cream-100 border border-cream-300 focus:outline-none"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </form>

          <nav className="flex flex-col space-y-2 text-sm font-medium text-stone-800">
            <Link to="/" className="p-2 rounded-xl hover:bg-cream-100">
              Home
            </Link>
            <Link to="/shop" className="p-2 rounded-xl hover:bg-cream-100">
              All Delicacies
            </Link>
            <Link to="/shop?category=millet-laddus" className="p-2 rounded-xl hover:bg-cream-100">
              Millet Laddus
            </Link>
            <Link to="/shop?category=millet-flours-health-mixes" className="p-2 rounded-xl hover:bg-cream-100">
              Health Mixes & Flours
            </Link>
            <Link to="/about" className="p-2 rounded-xl hover:bg-cream-100">
              Our Story
            </Link>
            <Link to="/contact" className="p-2 rounded-xl hover:bg-cream-100">
              Contact Us
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
