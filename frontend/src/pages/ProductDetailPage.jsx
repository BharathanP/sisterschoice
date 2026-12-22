import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Zap,
  Truck,
  ShieldCheck,
  Leaf,
  Clock,
  Sparkles,
  Star,
  CheckCircle2,
  MapPin,
  ChevronRight,
  Plus,
  Minus,
} from 'lucide-react';
import RatingStars from '../components/common/RatingStars';
import ProductCard from '../components/common/ProductCard';
import { productService } from '../services/productService';
import { settingsService } from '../services/settingsService';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // Pincode checker
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [pincodeLoading, setPincodeLoading] = useState(false);

  // Review Form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const data = await productService.getProductBySlug(slug);
        if (data.product) {
          setProduct(data.product);
          setReviews(data.reviews || []);
          const defVariant = data.product.variants?.find((v) => v.isDefault) || data.product.variants?.[0];
          setSelectedVariant(defVariant);

          // Fetch related
          const relData = await productService.getRelatedProducts(data.product._id);
          if (relData.products) setRelatedProducts(relData.products);
        }
      } catch (err) {
        console.error('Failed to fetch product details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex justify-center items-center">
        <div className="w-12 h-12 border-4 border-millet-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-serif font-bold text-stone-800">Delicacy not found</h2>
        <Link to="/shop" className="px-6 py-2.5 rounded-xl bg-millet-700 text-white font-medium inline-block">
          Return to Shop
        </Link>
      </div>
    );
  }

  const isFavorited = isInWishlist(product._id);
  const currentPrice = selectedVariant?.price || product.price;
  const currentMrp = selectedVariant?.mrp || product.mrp;
  const discountPercent = currentMrp > currentPrice
    ? Math.round(((currentMrp - currentPrice) / currentMrp) * 100)
    : 0;

  const isOutOfStock = selectedVariant ? selectedVariant.stock <= 0 : false;

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    await addToCart(product._id, selectedVariant.sku, quantity, true);
  };

  const handleBuyNow = async () => {
    if (isOutOfStock) return;
    await addToCart(product._id, selectedVariant.sku, quantity, false);
    navigate('/checkout');
  };

  const handleCheckPincode = async (e) => {
    e.preventDefault();
    if (!pincode.trim() || pincode.length !== 6) {
      toast.error('Please enter a valid 6-digit Indian PIN code');
      return;
    }
    setPincodeLoading(true);
    try {
      const res = await settingsService.checkPincode(pincode);
      setPincodeStatus(res);
    } catch (err) {
      toast.error('Could not verify pincode');
    } finally {
      setPincodeLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to submit a review');
      navigate('/login');
      return;
    }
    if (!reviewComment.trim()) {
      toast.error('Please write a review comment');
      return;
    }

    setSubmittingReview(true);
    try {
      const formData = new FormData();
      formData.append('rating', reviewRating);
      formData.append('title', reviewTitle);
      formData.append('comment', reviewComment);

      const res = await productService.addReview(product._id, formData);
      toast.success(res.message || 'Review submitted successfully! 🌾');
      setReviews([res.review, ...reviews]);
      setReviewComment('');
      setReviewTitle('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-stone-500">
        <Link to="/" className="hover:text-stone-900">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-stone-900">Shop</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/shop?category=${product.category?.slug}`} className="hover:text-stone-900">
          {product.category?.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-stone-900 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-white border border-cream-200 shadow-soft">
            <img
              src={product.images?.[selectedImage]?.url || product.images?.[0]?.url}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
            {discountPercent > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-turmeric-500 text-brown-950 text-xs font-bold shadow">
                {discountPercent}% OFF
              </span>
            )}
            <button
              onClick={() => toggleWishlist(product)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm shadow flex items-center justify-center hover:scale-110 active:scale-95 transition"
              aria-label="Save to Wishlist"
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  isFavorited ? 'text-red-500 fill-red-500' : 'text-stone-400 hover:text-red-500'
                }`}
              />
            </button>
          </div>

          {/* Thumbnail Strip */}
          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition ${
                    selectedImage === idx ? 'border-millet-600 shadow' : 'border-cream-300 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-millet-100 text-millet-800 text-xs font-semibold">
                {product.category?.name}
              </span>
              {product.tamilName && (
                <span className="font-tamil text-stone-500 text-sm font-medium">
                  {product.tamilName}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 pt-1">
              <RatingStars rating={product.rating || 5} size={16} showScore numReviews={product.numReviews} />
              <span className="text-xs text-stone-400">•</span>
              <span className="text-xs text-millet-700 font-medium">Verified Traditional Recipe</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200/80 flex items-baseline gap-3">
            <span className="text-3xl font-bold font-serif text-brown-800">
              ₹{currentPrice}
            </span>
            {currentMrp > currentPrice && (
              <span className="text-base text-stone-400 line-through">
                ₹{currentMrp}
              </span>
            )}
            <span className="text-xs text-millet-700 font-semibold ml-auto">
              (Includes All Taxes)
            </span>
          </div>

          <p className="text-stone-600 text-sm leading-relaxed">
            {product.description}
          </p>

          {/* Variants Selection */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-cream-200">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold uppercase tracking-wider text-stone-700">Choose Weight:</span>
                <span className="text-stone-500">
                  {selectedVariant?.stock > 0 ? (
                    <strong className="text-millet-700">In Stock ({selectedVariant.stock} available)</strong>
                  ) : (
                    <strong className="text-red-500">Currently Sold Out</strong>
                  )}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {product.variants.map((v) => (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`py-3 px-4 rounded-2xl text-center border-2 transition ${
                      selectedVariant?.sku === v.sku
                        ? 'border-millet-700 bg-millet-50/50 shadow-sm'
                        : 'border-cream-300 bg-white hover:border-cream-400'
                    }`}
                  >
                    <p className="font-bold text-stone-900 text-sm">{v.weight}</p>
                    <p className="text-xs text-stone-600 font-medium pt-0.5">₹{v.price}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Cart Action Buttons */}
          <div className="pt-4 border-t border-cream-200 space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-cream-300 rounded-xl bg-white shadow-sm p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-stone-600 hover:bg-cream-100 rounded-lg transition"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-stone-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 text-stone-600 hover:bg-cream-100 rounded-lg transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`flex-1 py-3.5 px-6 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-soft ${
                  isOutOfStock
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    : 'bg-millet-700 hover:bg-millet-800 text-white active:scale-95'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                Add To Basket
              </button>

              <button
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className={`flex-1 py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-1.5 transition shadow-soft ${
                  isOutOfStock
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    : 'bg-turmeric-500 hover:bg-turmeric-600 text-brown-950 active:scale-95'
                }`}
              >
                <Zap className="w-4 h-4 fill-current" />
                Instant Buy Now
              </button>
            </div>
          </div>

          {/* Delivery Pincode Checker */}
          <div className="p-4 rounded-2xl bg-white border border-cream-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
              <MapPin className="w-4 h-4 text-millet-600" />
              <span>Check Delivery Pincode:</span>
            </div>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN code"
                className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={pincodeLoading}
                className="px-4 py-2 bg-stone-800 text-white text-xs font-semibold rounded-xl hover:bg-stone-900 transition disabled:opacity-50"
              >
                {pincodeLoading ? 'Checking...' : 'Check'}
              </button>
            </form>
            {pincodeStatus && (
              <p className={`text-xs font-medium ${pincodeStatus.serviceable ? 'text-millet-700' : 'text-red-500'}`}>
                {pincodeStatus.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Health Benefits & Ingredients Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-cream-200">
        {/* Ingredients */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-cream-200 shadow-soft space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-turmeric-500" />
            <h3 className="font-serif font-bold text-xl text-stone-900">Pure Ingredients</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.ingredients?.map((ing, i) => (
              <span
                key={i}
                className="px-3.5 py-1.5 rounded-xl bg-cream-100 border border-cream-200 text-xs font-medium text-brown-900"
              >
                {ing}
              </span>
            ))}
          </div>
          <div className="pt-2 text-xs text-stone-500 space-y-1">
            <p>• <strong>Shelf Life:</strong> {product.shelfLife}</p>
            <p>• <strong>Storage:</strong> {product.storageInstructions}</p>
          </div>
        </div>

        {/* Benefits */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-cream-200 shadow-soft space-y-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-millet-600" />
            <h3 className="font-serif font-bold text-xl text-stone-900">Health & Wellness Benefits</h3>
          </div>
          <ul className="space-y-2.5 text-xs sm:text-sm text-stone-600">
            {product.healthBenefits?.map((benefit, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-millet-600 shrink-0 mt-0.5" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="bg-white rounded-3xl border border-cream-200 shadow-soft p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-cream-200 pb-6">
          <div>
            <h3 className="text-2xl font-serif font-bold text-stone-900">Verified Customer Reviews</h3>
            <p className="text-xs text-stone-500 pt-1">
              Based on genuine feedback from verified purchasers
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-4xl font-serif font-bold text-brown-800">{product.rating}</span>
            <div>
              <RatingStars rating={product.rating || 5} size={16} />
              <span className="text-xs text-stone-500">{reviews.length} total reviews</span>
            </div>
          </div>
        </div>

        {/* Submit Review Form */}
        <form onSubmit={handleReviewSubmit} className="bg-cream-50 p-5 rounded-2xl border border-cream-200/80 space-y-4">
          <h4 className="font-serif font-bold text-stone-800 text-sm">Write a Verified Review</h4>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-stone-600">Your Rating:</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= reviewRating ? 'text-turmeric-500 fill-turmeric-500' : 'text-stone-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Headline / Summary (e.g. Incredibly fresh and soft!)"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-cream-300 bg-white focus:outline-none"
            />
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your detailed experience regarding taste, freshness and aroma..."
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-cream-300 bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submittingReview}
            className="px-6 py-2.5 rounded-xl bg-millet-700 hover:bg-millet-800 text-white text-xs font-semibold transition disabled:opacity-50"
          >
            {submittingReview ? 'Submitting...' : 'Post Customer Review'}
          </button>
        </form>

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-center text-xs text-stone-500 py-6">
              Be the first to leave a review for this freshly handcrafted delicacy!
            </p>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="p-4 rounded-2xl bg-cream-50/50 border border-cream-200/60 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-stone-900 text-xs sm:text-sm">{rev.name}</span>
                    {rev.isVerifiedPurchase && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-millet-100 text-millet-800 text-[10px] font-semibold">
                        ✓ Verified Purchase
                      </span>
                    )}
                  </div>
                  <RatingStars rating={rev.rating} size={13} />
                </div>
                {rev.title && <p className="font-semibold text-xs text-stone-800">{rev.title}</p>}
                <p className="text-xs text-stone-600 leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <h3 className="text-2xl font-serif font-bold text-stone-900">You May Also Savor</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
