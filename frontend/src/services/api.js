import axios from 'axios';

// Create axios instance with base configuration
const API = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL || 'http://localhost:8000/api',
  
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});



// API functions
export const apiService = {
  
  // Shorten a URL
  shortenUrl: async (longUrl) => {
    try {
      const response = await API.post('/shorten', { longUrl });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to shorten URL');
    }
  },

  // Get all URLs (Admin)
  getAllUrls: async () => {
    console.log("this one is hitting");
    
    try {
      const response = await API.get('/urls');
      return response.data;
    } catch (error) {
      console.log(error);
      throw new Error(error.response?.data?.message || 'Failed to fetch URLs');
    }
  },

  // Get specific URL details
  getUrlDetails: async (shortCode) => {
    try {
      const response = await API.get(`/urls/${shortCode}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch URL details');
    }
  },

  // Delete a URL (Admin)
  deleteUrl: async (urlId) => {
    try {
      const response = await API.delete(`/urls/${urlId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete URL');
    }
  },

  
};

export default API;