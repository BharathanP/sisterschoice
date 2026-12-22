import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Check, Zap } from 'lucide-react';
import RatingStars from './RatingStars';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart, loading: cartLoading } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  // Selected variant state
  const defaultVariant = product.variants?.find((v) => v.isDefault) || product.variants?.[0];
  const [selectedVariant, setSelectedVariant] = useState(defaultVariant);
  const [adding, setAdding] = useState(false);

  const isFavorited = isInWishlist(product._id);
  const currentPrice = selectedVariant?.price || product.price;
  const currentMrp = selectedVariant?.mrp || product.mrp;
  const discountPercent = currentMrp > currentPrice
    ? Math.round(((currentMrp - currentPrice) / currentMrp) * 100)
    : 0;

  const isOutOfStock = selectedVariant ? selectedVariant.stock <= 0 : false;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    setAdding(true);
    await addToCart(product._id, selectedVariant.sku, 1, true);
    setAdding(false);
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    await addToCart(product._id, selectedVariant.sku, 1, false);
    navigate('/checkout');
  };

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-cream-200/80 shadow-soft hover:shadow-soft-lg transition-all duration-300 flex flex-col relative">
      {/* Badges & Wishlist */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
        <div className="flex flex-col gap-1 items-start">
          {discountPercent > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-turmeric-500 text-brown-950 font-bold text-xs shadow-sm">
              {discountPercent}% OFF
            </span>
          )}
          {product.tags?.[0] && (
            <span className="px-2 py-0.5 rounded-full bg-millet-100 text-millet-700 text-[10px] font-semibold tracking-wide uppercase">
              {product.tags[0].replace('-', ' ')}
            </span>
          )}
        </div>

        <button
          onClick={handleWishlistClick}
          aria-label="Save to Wishlist"
          className="pointer-events-auto w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isFavorited
                ? 'text-red-500 fill-red-500'
                : 'text-stone-400 hover:text-red-500'
            }`}
          />
        </button>
      </div>

      {/* Product Image */}
      <Link to={`/product/${product.slug}`} className="block relative aspect-square overflow-hidden bg-cream-50">
        <img
          src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=600&q=80'}
          alt={product.images?.[0]?.alt || product.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-3 py-1.5 rounded-lg bg-white text-stone-900 text-xs font-bold uppercase tracking-wider">
              Sold Out
            </span>
          </div>
        )}
      </Link>

      {/* Product Details */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1">
          {/* Category & Tamil Name */}
          <div className="flex items-center justify-between text-xs text-millet-700">
            <span className="font-medium">{product.category?.name || 'Millet Sweet'}</span>
            {product.tamilName && (
              <span className="font-tamil text-stone-500 text-[11px]">{product.tamilName}</span>
            )}
          </div>

          {/* Product Title */}
          <Link
            to={`/product/${product.slug}`}
            className="block font-serif font-semibold text-stone-900 text-base sm:text-lg hover:text-millet-600 transition-colors line-clamp-1"
          >
            {product.name}
          </Link>

          {/* Rating */}
          <div className="pt-0.5">
            <RatingStars
              rating={product.rating || 5}
              size={13}
              showScore
              numReviews={product.numReviews}
            />
          </div>
        </div>

        {/* Variants Picker (Weight Buttons) */}
        {product.variants && product.variants.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] text-stone-500 uppercase tracking-wider font-medium">Select Size:</span>
            <div className="flex flex-wrap gap-1.5">
              {product.variants.map((v) => (
                <button
                  key={v.sku}
                  type="button"
                  onClick={() => setSelectedVariant(v)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition ${
                    selectedVariant?.sku === v.sku
                      ? 'bg-millet-700 text-white shadow-sm ring-1 ring-millet-700'
                      : 'bg-cream-200/70 text-stone-700 hover:bg-cream-200'
                  }`}
                >
                  {v.weight}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Price & Action Buttons */}
        <div className="pt-3 border-t border-cream-200 space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-brown-800">
              ₹{currentPrice}
            </span>
            {currentMrp > currentPrice && (
              <span className="text-xs text-stone-400 line-through">
                ₹{currentMrp}
              </span>
            )}
            <span className="text-[11px] text-stone-500 ml-auto">
              ({selectedVariant?.weight})
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || adding}
              className={`w-full py-2.5 px-3 rounded-xl font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition ${
                isOutOfStock
                  ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  : 'bg-millet-600 hover:bg-millet-700 text-white shadow-sm active:scale-95'
              }`}
            >
              {adding ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  Add
                </>
              )}
            </button>

            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className={`w-full py-2.5 px-3 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-1 transition ${
                isOutOfStock
                  ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  : 'bg-turmeric-500 hover:bg-turmeric-600 text-brown-950 shadow-sm active:scale-95'
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
