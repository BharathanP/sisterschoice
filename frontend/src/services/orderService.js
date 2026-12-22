import API from './api';

export const orderService = {
  createOrder: async (orderData) => {
    const response = await API.post('/orders', orderData);
    return response.data;
  },

  getMyOrders: async () => {
    const response = await API.get('/orders/myorders');
    return response.data;
  },

  getOrderById: async (id) => {
    const response = await API.get(`/orders/${id}`);
    return response.data;
  },

  cancelOrder: async (id, reason) => {
    const response = await API.put(`/orders/${id}/cancel`, { reason });
    return response.data;
  },

  // Razorpay
  createRazorpayOrder: async (amount, receipt) => {
    const response = await API.post('/payments/razorpay-order', { amount, receipt });
    return response.data;
  },

  verifyRazorpayPayment: async (paymentData) => {
    const response = await API.post('/payments/verify', paymentData);
    return response.data;
  },
};
