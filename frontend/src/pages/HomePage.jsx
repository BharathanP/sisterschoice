import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Leaf,
  Heart,
  Award,
  Star,
  CheckCircle2,
} from 'lucide-react';
import ProductCard from '../components/common/ProductCard';
import { ProductGridSkeleton } from '../components/common/SkeletonLoader';
import { productService } from '../services/productService';
import { settingsService } from '../services/settingsService';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [prodData, bannerData] = await Promise.all([
          productService.getFeaturedProducts(),
          settingsService.getBanners(),
        ]);

        if (prodData.products) setFeaturedProducts(prodData.products);
        if (bannerData.banners && bannerData.banners.length > 0) {
          setBanners(bannerData.banners);
        }
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // Banner auto-slide
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [banners.length]);

  const activeBanner = banners[currentBannerIndex] || {
    title: 'Pure. Natural. Made With Love.',
    subtitle: 'Handmade Millet Laddus prepared fresh with Pure Cow Ghee and Country Jaggery.',
    badgeText: 'Traditional Taste • Zero White Sugar',
    link: '/shop?category=millet-laddus',
    buttonText: 'Order Fresh Laddus',
    image: {
      url: '/images/sisterbanner.png',
    },
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* 1. HERO BANNER SECTION */}
      <section className="relative overflow-hidden bg-cream-50/50 border-b border-cream-200/60 pt-4 pb-8 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Main Hero Showcase Banner - 100% natural vibrant colors, zero bleaching overlay, zero cropping */}
          <Link
            to={activeBanner.link || '/shop?category=millet-laddus'}
            className="block relative w-full aspect-[3576/1184] rounded-2xl sm:rounded-3xl overflow-hidden shadow-soft-xl border border-cream-200/80 group transition-all duration-300 hover:shadow-soft-2xl bg-[#EFE5D8]"
            aria-label="Sisters Choice Festive Delicacies"
          >
            <div
              className="w-full h-full bg-cover bg-center bg-no-repeat transform group-hover:scale-[1.01] transition-transform duration-700"
              style={{
                backgroundImage: "url('/images/sisterbanner.png')",
              }}
            />
          </Link>

          {/* Trust Highlights & Quick Actions Bar */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-cream-200/90 shadow-soft p-5 sm:p-6">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-millet-100 text-millet-800 text-xs font-semibold tracking-wide">
                  <Leaf className="w-3.5 h-3.5 text-millet-600" />
                  {activeBanner.badgeText || 'Traditional Taste • Zero White Sugar'}
                </div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-brown-800">
                  {activeBanner.title || 'Pure. Natural. Made With Love.'}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 max-w-xl">
                  {activeBanner.subtitle || 'Handmade Millet Laddus prepared fresh with Pure Cow Ghee and Country Jaggery.'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-6 sm:gap-8 text-center border-y lg:border-y-0 lg:border-x border-cream-200 py-3 lg:py-0 lg:px-8">
                <div>
                  <p className="text-xl sm:text-2xl font-bold font-serif text-millet-700">0%</p>
                  <p className="text-[11px] sm:text-xs text-stone-500 font-medium">Refined Sugar</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold font-serif text-brown-700">100%</p>
                  <p className="text-[11px] sm:text-xs text-stone-500 font-medium">Native Millets</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold font-serif text-turmeric-600">Pure</p>
                  <p className="text-[11px] sm:text-xs text-stone-500 font-medium">Desi Cow Ghee</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  to={activeBanner.link || '/shop?category=millet-laddus'}
                  className="px-6 py-3.5 rounded-xl bg-millet-700 hover:bg-millet-800 text-white font-medium text-sm sm:text-base transition-all shadow-soft hover:shadow-soft-lg flex items-center gap-2 active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {activeBanner.buttonText || 'Order Fresh Laddus'}
                </Link>
                <Link
                  to="/about"
                  className="px-6 py-3.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-brown-800 border border-cream-300 font-medium text-sm sm:text-base transition active:scale-95"
                >
                  Our Heritage Story
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PRODUCTS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-millet-700">Customer Favorites</p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
              Freshly Prepared Bestsellers
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cream-200/70 hover:bg-cream-200 text-stone-800 font-semibold text-xs sm:text-sm transition"
          >
            <span>View All Delicacies</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. WHY CHOOSE SISTERS CHOICE LADDUS */}
      <section className="bg-cream-200/50 py-16 sm:py-20 border-y border-cream-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold tracking-widest uppercase text-millet-700">The Sisters Choice Difference</p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
              Why Families Trust Our Kitchen
            </h2>
            <p className="text-sm text-stone-600">
              Rooted in grandmother’s kitchen secrets from Madurai, preserving traditional recipes without industrial chemicals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-3xl border border-cream-200 shadow-soft text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-millet-100 flex items-center justify-center text-millet-700">
                <Leaf className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-lg text-stone-900">Zero White Sugar</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Sweetened exclusively with natural iron-rich Country Jaggery (Nattu Sakkarai) and Arabian dates.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-cream-200 shadow-soft text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-turmeric-100 flex items-center justify-center text-turmeric-600">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-lg text-stone-900">Pure Desi Cow Ghee</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Slow-roasted in authentic aromatic ghee, providing good fatty acids for healthy brain and joint function.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-cream-200 shadow-soft text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-millet-100 flex items-center justify-center text-millet-700">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-lg text-stone-900">Zero Preservatives</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                No artificial colors, flavors, or chemicals. Prepared fresh in small sanitized home batches.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-cream-200 shadow-soft text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-brown-100 flex items-center justify-center text-brown-700">
                <Heart className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-bold text-lg text-stone-900">Sprouted Nutrition</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Sprouting unlocks 300% more bioavailable calcium, zinc, and iron for growing children and seniors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SPOTLIGHT BANNER: HANDCRAFTED MILLET LADDUS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-millet-800 to-millet-900 rounded-3xl overflow-hidden text-white shadow-2xl p-8 sm:p-14 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-turmeric-500 text-brown-950 text-xs font-bold uppercase tracking-wider">
                Handmade Traditional Sweets
              </div>
              <h2 className="text-3xl sm:text-5xl font-serif font-bold leading-tight text-cream-100">
                Pure Cow Ghee & Native Jaggery Laddus
              </h2>
              <p className="text-cream-200 text-sm sm:text-base leading-relaxed">
                Slow-roasted to golden perfection with Sprouted Ragi, Foxtail, and Pearl Millets. Naturally sweetened with iron-rich Country Jaggery, completely free from white sugar and chemical preservatives.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  to="/shop?category=millet-laddus"
                  className="px-6 py-3 rounded-xl bg-turmeric-500 hover:bg-turmeric-400 text-brown-950 font-semibold text-sm transition shadow-md"
                >
                  Shop Millet Laddus
                </Link>
                <Link
                  to="/shop"
                  className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm backdrop-blur-sm transition border border-white/20"
                >
                  Explore All Delicacies
                </Link>
              </div>
            </div>

            <div className="relative aspect-video rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl bg-cream-50">
              <img
                src="/images/sisterladdu.png"
                alt="Handcrafted Millet Laddus"
                className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold tracking-widest uppercase text-millet-700">Real Customer Love</p>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
            Loved by Over 5,000+ Families
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-cream-200 shadow-soft space-y-4">
            <div className="flex text-turmeric-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-stone-700 italic leading-relaxed">
              "The aroma of pure ghee and cardamom takes me straight back to my grandmother's home in Tirunelveli. My 6-year-old eats Ragi laddu daily instead of biscuits!"
            </p>
            <div className="pt-2 border-t border-cream-200">
              <p className="font-semibold text-stone-900 text-sm">Sangeetha Natarajan</p>
              <p className="text-xs text-stone-500">Chennai, Verified Buyer</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-cream-200 shadow-soft space-y-4">
            <div className="flex text-turmeric-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-stone-700 italic leading-relaxed">
              "Ordered the Ragi and Thinai laddus for my parents. Perfectly sweetened with country jaggery, wonderfully fresh and melt-in-mouth. Will definitely reorder regularly!"
            </p>
            <div className="pt-2 border-t border-cream-200">
              <p className="font-semibold text-stone-900 text-sm">Dr. Karthik S.</p>
              <p className="text-xs text-stone-500">Bengaluru, Verified Buyer</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-cream-200 shadow-soft space-y-4">
            <div className="flex text-turmeric-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-stone-700 italic leading-relaxed">
              "Finding authentic sugar-free dry fruit laddus that actually taste delicious was impossible until Sisters Choice. Truly natural and diabetic friendly."
            </p>
            <div className="pt-2 border-t border-cream-200">
              <p className="font-semibold text-stone-900 text-sm">Meenakshi Sundaram</p>
              <p className="text-xs text-stone-500">Madurai, Verified Buyer</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
