import axios from 'axios';

// Resolve backend API base URL from Vite env variables, default to localhost:8000
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor to format error messages consistently
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'An unexpected error occurred';
    if (error.response && error.response.data) {
      // Check if it matches our backend error format {"success": false, "message": "..."}
      message = error.response.data.message || error.response.data.detail || message;
    } else if (error.message) {
      message = error.message;
    }
    return Promise.reject(new Error(message));
  }
);

export const productApi = {
  getAll: async () => {
    const response = await apiClient.get('/products');
    return response.data;
  },
  getById: async (id) => {
    const response = await apiClient.get(`/products/${id}`);
    return response.data;
  },
  create: async (productData) => {
    const response = await apiClient.post('/products', productData);
    return response.data;
  },
  update: async (id, productData) => {
    const response = await apiClient.put(`/products/${id}`, productData);
    return response.data;
  },
  delete: async (id) => {
    await apiClient.delete(`/products/${id}`);
  },
};

export const customerApi = {
  getAll: async () => {
    const response = await apiClient.get('/customers');
    return response.data;
  },
  getById: async (id) => {
    const response = await apiClient.get(`/customers/${id}`);
    return response.data;
  },
  create: async (customerData) => {
    const response = await apiClient.post('/customers', customerData);
    return response.data;
  },
  delete: async (id) => {
    await apiClient.delete(`/customers/${id}`);
  },
};

export const orderApi = {
  getAll: async () => {
    const response = await apiClient.get('/orders');
    return response.data;
  },
  getById: async (id) => {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data;
  },
  create: async (orderData) => {
    const response = await apiClient.post('/orders', orderData);
    return response.data;
  },
  delete: async (id) => {
    await apiClient.delete(`/orders/${id}`);
  },
};

export default apiClient;
