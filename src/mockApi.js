// src/mockApi.js
import axios from 'axios';

// Point this to your running Flask backend URL (e.g., http://localhost:8000 or your hosted server)
const API_BASE_URL = 'https://sheka-data.onrender.com'; // Use 10.0.2.2 for Android Emulator, or your live server URL

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const mockApi = {
  async post(endpoint, data) {
    try {
      // Map frontend endpoints to your Flask backend routes
      let targetEndpoint = endpoint;

      if (endpoint.includes('/purchase') || endpoint.includes('/airtime')) {
        targetEndpoint = endpoint.includes('/airtime') ? '/api/airtime' : '/api/purchase';
      } else if (endpoint.includes('/electricity')) {
        targetEndpoint = endpoint.includes('/verify') ? '/api/electricity/verify' : '/api/electricity';
      } else if (endpoint.includes('/cable')) {
        targetEndpoint = endpoint.includes('/verify') ? '/api/cable/verify' : '/api/cable';
      } else if (endpoint.includes('/exam')) {
        targetEndpoint = '/api/exam';
      } else if (endpoint.includes('/fund-wallet')) {
        targetEndpoint = '/api/fund-wallet';
      } else if (endpoint.includes('/login') || endpoint.includes('/signup')) {
        targetEndpoint = '/api/login';
      } else if (endpoint.includes('/set-pin')) {
        targetEndpoint = '/api/set-pin';
      } else if (endpoint.includes('/forgot-password')) {
        targetEndpoint = '/api/forgot-password';
      }

      // Extract actual payload data if wrapped by components like PinVerificationScreen
      const requestData = data?.payload || data;

      const response = await apiClient.post(targetEndpoint, requestData);

      return {
        ok: true,
        success: true,
        data: response.data,
        json: async () => response.data,
        ...response.data
      };
    } catch (err) {
      console.error("API call failed:", err.response?.data || err.message);
      const errorMsg = err.response?.data?.error || err.message || "Request failed";
      throw new Error(errorMsg);
    }
  },

  async get(endpoint) {
    try {
      let targetEndpoint = endpoint;
      // Handle dynamic route parameters like /api/balance/USER_ID or /api/transactions/USER_ID
      const response = await apiClient.get(targetEndpoint);

      return {
        ok: true,
        success: true,
        data: response.data,
        json: async () => response.data,
        ...response.data
      };
    } catch (err) {
      console.error("API GET failed:", err.response?.data || err.message);
      throw err;
    }
  }
};
