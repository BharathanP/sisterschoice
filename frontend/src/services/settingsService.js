import API from './api';

export const settingsService = {
  getSettings: async () => {
    const response = await API.get('/settings');
    return response.data;
  },

  getBanners: async () => {
    const response = await API.get('/settings/banners');
    return response.data;
  },

  checkPincode: async (pincode) => {
    const response = await API.get(`/settings/check-pincode/${pincode}`);
    return response.data;
  },

  sendContactMessage: async (contactData) => {
    const response = await API.post('/contact', contactData);
    return response.data;
  },
};
