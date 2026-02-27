import axios from 'axios';

const api = axios.create({
  // Use a relative URL so the dev server proxy can handle it, or production build can use the same domain.
  baseURL: process.env.NODE_ENV === 'production' ? '/api' : '/api',
});

// Add a request interceptor to add token if exists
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

export default api;