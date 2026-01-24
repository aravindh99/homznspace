import axios from 'axios';

export const API_BASE_URL = 'https://api.aravn.xyz/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // Only redirect to login if it's not a login request and we get 401
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};

// User Management API
export const userAPI = {
  getUsers: (params = {}) => api.get('/auth/users', { params }),
  createUser: (userData) => api.post('/auth/register', userData),
  updateUser: (id, userData) => api.put(`/auth/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/auth/users/${id}`),
  toggleUserStatus: (id) => api.patch(`/auth/users/${id}/toggle-status`),
};

// Property API
export const propertyAPI = {
  getProperties: (params = {}) => api.get('/properties', { params }),
  getProperty: (id) => api.get(`/properties/${id}`),
  createProperty: (data) => {
    const isFormData = data instanceof FormData;
    return api.post('/properties', data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined
    });
  },
  updateProperty: (id, data) => api.put(`/properties/${id}`, data),
  deleteProperty: (id) => api.delete(`/properties/${id}`),
  searchProperties: (params = {}) => api.get('/properties/search', { params }),
  trackView: (id) => api.post(`/properties/${id}/view`),

  // Image management
  addImage: (propertyId, imageData) => {
    const isFormData = imageData instanceof FormData;
    return api.post(`/properties/${propertyId}/images`, imageData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined
    });
  },
  updateImage: (propertyId, imageId, imageData) => {
    const isFormData = imageData instanceof FormData;
    return api.put(`/properties/${propertyId}/images/${imageId}`, imageData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined
    });
  },
  deleteImage: (propertyId, imageId) => api.delete(`/properties/${propertyId}/images/${imageId}`),

  // Analytics
  getAnalytics: (params = {}) => api.get('/properties/analytics/dashboard', { params }),
  getPopularProperties: (params = {}) => api.get('/properties/analytics/popular', { params }),
};

export default api;