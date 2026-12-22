import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchWishlist = async () => {
      if (isAuthenticated) {
        try {
          const data = await authService.getWishlist();
          if (data.wishlist) {
            setWishlist(data.wishlist);
          }
        } catch (error) {
          console.error('Error fetching wishlist:', error);
        }
      } else {
        // Fallback to localStorage for guest
        const saved = localStorage.getItem('scl_wishlist');
        if (saved) {
          try {
            setWishlist(JSON.parse(saved));
          } catch (e) {
            setWishlist([]);
          }
        }
      }
    };

    fetchWishlist();
  }, [isAuthenticated]);

  const toggleWishlist = async (product) => {
    const productId = product._id;
    const isPresent = wishlist.some((item) => (item._id || item) === productId);

    if (isAuthenticated) {
      try {
        const data = await authService.toggleWishlist(productId);
        if (data.inWishlist) {
          setWishlist((prev) => [...prev, product]);
          toast.success('Saved to wishlist! ❤️');
        } else {
          setWishlist((prev) => prev.filter((item) => (item._id || item) !== productId));
          toast.success('Removed from wishlist');
        }
      } catch (err) {
        toast.error('Could not update wishlist');
      }
    } else {
      // Local guest wishlist
      let updated;
      if (isPresent) {
        updated = wishlist.filter((item) => (item._id || item) !== productId);
        toast.success('Removed from wishlist');
      } else {
        updated = [...wishlist, product];
        toast.success('Saved to wishlist! ❤️');
      }
      setWishlist(updated);
      localStorage.setItem('scl_wishlist', JSON.stringify(updated));
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => (item._id || item) === productId);
  };

  const value = {
    wishlist,
    wishlistCount: wishlist.length,
    toggleWishlist,
    isInWishlist,
    loading,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = () => useContext(WishlistContext);
