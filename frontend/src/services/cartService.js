import API from './api';

export const cartService = {
  getCart: async () => {
    const response = await API.get('/cart');
    return response.data;
  },

  addToCart: async (productId, variantSku, quantity = 1) => {
    const response = await API.post('/cart/items', {
      productId,
      variantSku,
      quantity,
    });
    return response.data;
  },

  updateCartItem: async (itemId, quantity) => {
    const response = await API.put(`/cart/items/${itemId}`, { quantity });
    return response.data;
  },

  removeCartItem: async (itemId) => {
    const response = await API.delete(`/cart/items/${itemId}`);
    return response.data;
  },

  clearCart: async () => {
    const response = await API.delete('/cart');
    return response.data;
  },

  applyCoupon: async (code) => {
    const response = await API.post('/cart/coupon', { code });
    return response.data;
  },

  removeCoupon: async () => {
    const response = await API.delete('/cart/coupon');
    return response.data;
  },

  syncGuestCart: async () => {
    const guestId = localStorage.getItem('scl_guest_id');
    if (!guestId) return;
    const response = await API.post('/cart/sync', { guestId });
    return response.data;
  },
};
