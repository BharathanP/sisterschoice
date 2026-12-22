import API from './api';

export const adminService = {
  // 1. Dashboard
  getDashboardStats: async () => {
    const response = await API.get('/admin/dashboard');
    return response.data;
  },

  // 2. Products
  getProducts: async (params = {}) => {
    const response = await API.get('/products', { params });
    return response.data;
  },

  createProduct: async (productData) => {
    const isFormData = typeof FormData !== 'undefined' && productData instanceof FormData;
    const response = await API.post('/admin/products', productData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return response.data;
  },

  updateProduct: async (id, productData) => {
    const isFormData = typeof FormData !== 'undefined' && productData instanceof FormData;
    const response = await API.put(`/admin/products/${id}`, productData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return response.data;
  },

  deleteProduct: async (id) => {
    const response = await API.delete(`/admin/products/${id}`);
    return response.data;
  },

  toggleFeatured: async (id) => {
    const response = await API.patch(`/admin/products/${id}/toggle-featured`);
    return response.data;
  },

  // 3. Categories
  getCategories: async () => {
    const response = await API.get('/categories');
    return response.data;
  },

  createCategory: async (categoryData) => {
    const response = await API.post('/admin/categories', categoryData);
    return response.data;
  },

  updateCategory: async (id, categoryData) => {
    const response = await API.put(`/admin/categories/${id}`, categoryData);
    return response.data;
  },

  deleteCategory: async (id) => {
    const response = await API.delete(`/admin/categories/${id}`);
    return response.data;
  },

  // 4. Orders
  getOrders: async (params = {}) => {
    const response = await API.get('/admin/orders', { params });
    return response.data;
  },

  updateOrderStatus: async (id, status, note) => {
    const response = await API.put(`/admin/orders/${id}/status`, { status, note });
    return response.data;
  },

  // 5. Customers
  getCustomers: async () => {
    const response = await API.get('/admin/customers');
    return response.data;
  },

  toggleBlockCustomer: async (id) => {
    const response = await API.patch(`/admin/customers/${id}/toggle-block`);
    return response.data;
  },

  // 6. Coupons
  getCoupons: async () => {
    const response = await API.get('/admin/coupons');
    return response.data;
  },

  createCoupon: async (couponData) => {
    const response = await API.post('/admin/coupons', couponData);
    return response.data;
  },

  deleteCoupon: async (id) => {
    const response = await API.delete(`/admin/coupons/${id}`);
    return response.data;
  },

  // 7. Reviews
  getReviews: async () => {
    const response = await API.get('/admin/reviews');
    return response.data;
  },

  toggleReviewApproval: async (id) => {
    const response = await API.patch(`/admin/reviews/${id}/toggle-approval`);
    return response.data;
  },

  // 8. Settings
  getAdminSettings: async () => {
    const response = await API.get('/admin/settings');
    return response.data;
  },

  updateSettings: async (settingsData) => {
    const isFormData = typeof FormData !== 'undefined' && settingsData instanceof FormData;
    const response = await API.put('/admin/settings', settingsData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return response.data;
  },

  sendTestEmail: async (to) => {
    const response = await API.post('/admin/settings/test-email', to ? { to } : {});
    return response.data;
  },
};
