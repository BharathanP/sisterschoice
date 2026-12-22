import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(null);
  const [subtotal, setSubtotal] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [deliveryPrice, setDeliveryPrice] = useState(0);
  const [total, setTotal] = useState(0);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(500);
  const [amountForFreeShipping, setAmountForFreeShipping] = useState(500);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const data = await cartService.getCart();
      if (data.success) {
        setCart(data.cart);
        setSubtotal(data.subtotal || 0);
        setDiscountAmount(data.discountAmount || 0);
        setDeliveryPrice(data.deliveryPrice || 0);
        setTotal(data.total || 0);
        setFreeShippingThreshold(data.freeShippingThreshold || 500);
        setAmountForFreeShipping(data.amountForFreeShipping || 0);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  }, []);

  // Fetch cart on mount and when authentication changes
  useEffect(() => {
    const initCart = async () => {
      if (isAuthenticated) {
        try {
          await cartService.syncGuestCart();
        } catch (err) {
          // Ignore
        }
      }
      fetchCart();
    };

    initCart();
  }, [isAuthenticated, fetchCart]);

  const addToCart = async (productId, variantSku, quantity = 1, showDrawer = true) => {
    setLoading(true);
    try {
      const data = await cartService.addToCart(productId, variantSku, quantity);
      if (data.success) {
        setCart(data.cart);
        setSubtotal(data.subtotal);
        setDiscountAmount(data.discountAmount);
        setDeliveryPrice(data.deliveryPrice);
        setTotal(data.total);
        setAmountForFreeShipping(data.amountForFreeShipping);
        toast.success(data.message || 'Added to bag!');
        if (showDrawer) {
          setIsDrawerOpen(true);
        }
      }
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to add item';
      toast.error(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const data = await cartService.updateCartItem(itemId, quantity);
      if (data.success) {
        setCart(data.cart);
        setSubtotal(data.subtotal);
        setDiscountAmount(data.discountAmount);
        setDeliveryPrice(data.deliveryPrice);
        setTotal(data.total);
        setAmountForFreeShipping(data.amountForFreeShipping);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update quantity');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const data = await cartService.removeCartItem(itemId);
      if (data.success) {
        setCart(data.cart);
        setSubtotal(data.subtotal);
        setDiscountAmount(data.discountAmount);
        setDeliveryPrice(data.deliveryPrice);
        setTotal(data.total);
        setAmountForFreeShipping(data.amountForFreeShipping);
        toast.success('Item removed from bag');
      }
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      const data = await cartService.clearCart();
      if (data.success) {
        setCart(data.cart);
        setSubtotal(0);
        setDiscountAmount(0);
        setDeliveryPrice(0);
        setTotal(0);
        setAmountForFreeShipping(freeShippingThreshold);
      }
    } catch (error) {
      console.error('Failed to clear cart');
    }
  };

  const applyCoupon = async (code) => {
    try {
      const data = await cartService.applyCoupon(code);
      if (data.success) {
        setCart(data.cart);
        setSubtotal(data.subtotal);
        setDiscountAmount(data.discountAmount);
        setDeliveryPrice(data.deliveryPrice);
        setTotal(data.total);
        setAmountForFreeShipping(data.amountForFreeShipping);
        toast.success(data.message || 'Coupon applied successfully!');
        return { success: true };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Invalid coupon';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const removeCoupon = async () => {
    try {
      const data = await cartService.removeCoupon();
      if (data.success) {
        setCart(data.cart);
        setSubtotal(data.subtotal);
        setDiscountAmount(0);
        setDeliveryPrice(data.deliveryPrice);
        setTotal(data.total);
        setAmountForFreeShipping(data.amountForFreeShipping);
        toast.success('Coupon removed');
      }
    } catch (error) {
      toast.error('Failed to remove coupon');
    }
  };

  const cartCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const value = {
    cart,
    cartCount,
    subtotal,
    discountAmount,
    deliveryPrice,
    total,
    freeShippingThreshold,
    amountForFreeShipping,
    isDrawerOpen,
    setIsDrawerOpen,
    loading,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    refreshCart: fetchCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => useContext(CartContext);
