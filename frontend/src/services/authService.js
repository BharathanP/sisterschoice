import API from './api';

export const authService = {
  login: async (credentials) => {
    const response = await API.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('scl_token', response.data.token);
      localStorage.setItem('scl_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  register: async (userData) => {
    const response = await API.post('/auth/register', userData);
    if (response.data.token) {
      localStorage.setItem('scl_token', response.data.token);
      localStorage.setItem('scl_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: async () => {
    const response = await API.post('/auth/logout');
    localStorage.removeItem('scl_token');
    localStorage.removeItem('scl_user');
    return response.data;
  },

  getMe: async () => {
    const response = await API.get('/auth/me');
    return response.data;
  },

  updateDetails: async (data) => {
    const response = await API.put('/auth/updatedetails', data);
    if (response.data.user) {
      localStorage.setItem('scl_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  updatePassword: async (data) => {
    const response = await API.put('/auth/updatepassword', data);
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await API.post('/auth/forgotpassword', { email });
    return response.data;
  },

  resetPassword: async (token, password) => {
    const response = await API.put(`/auth/resetpassword/${token}`, { password });
    return response.data;
  },

  // Address
  addAddress: async (addressData) => {
    const response = await API.post('/auth/addresses', addressData);
    return response.data;
  },

  updateAddress: async (addressId, addressData) => {
    const response = await API.put(`/auth/addresses/${addressId}`, addressData);
    return response.data;
  },

  deleteAddress: async (addressId) => {
    const response = await API.delete(`/auth/addresses/${addressId}`);
    return response.data;
  },

  // Wishlist
  getWishlist: async () => {
    const response = await API.get('/auth/wishlist');
    return response.data;
  },

  toggleWishlist: async (productId) => {
    const response = await API.post(`/auth/wishlist/${productId}`);
    return response.data;
  },
};
