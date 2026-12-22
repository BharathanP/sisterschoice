import API from './api';

export const productService = {
  getProducts: async (params = {}) => {
    const response = await API.get('/products', { params });
    return response.data;
  },

  getProductBySlug: async (slug) => {
    const response = await API.get(`/products/slug/${slug}`);
    return response.data;
  },

  getProductById: async (id) => {
    const response = await API.get(`/products/${id}`);
    return response.data;
  },

  getFeaturedProducts: async () => {
    const response = await API.get('/products/featured');
    return response.data;
  },

  getRelatedProducts: async (id) => {
    const response = await API.get(`/products/${id}/related`);
    return response.data;
  },

  getFiltersMeta: async () => {
    const response = await API.get('/products/filters/meta');
    return response.data;
  },

  getCategories: async () => {
    const response = await API.get('/categories');
    return response.data;
  },

  // Reviews
  getProductReviews: async (productId) => {
    const response = await API.get(`/reviews/product/${productId}`);
    return response.data;
  },

  addReview: async (productId, formData) => {
    const response = await API.post(`/reviews/product/${productId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
