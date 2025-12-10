import axios from 'axios';
import { store } from '../store';
import { logout } from '../store/actions/authActions';
import { showToast } from '../store/actions/uiActions';

// Create axios instance
const api = axios.create({
  baseURL: 'http://your-api-url.com/api', // Replace with your actual API URL
  timeout: 10000, // 10 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to add auth token to requests
api.interceptors.request.use(
  (config) => {
    const { auth } = store.getState();
    
    // If token exists, add it to the headers
    if (auth.token) {
      config.headers.Authorization = `Bearer ${auth.token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;
    
    // Handle different HTTP status codes
    if (response) {
      switch (response.status) {
        case 401:
          // Auto logout if 401 response returned from API
          store.dispatch(logout());
          store.dispatch(showToast('Session expired. Please login again.', 'error'));
          break;
          
        case 403:
          store.dispatch(showToast('You are not authorized to perform this action.', 'error'));
          break;
          
        case 404:
          store.dispatch(showToast('The requested resource was not found.', 'error'));
          break;
          
        case 500:
          store.dispatch(showToast('A server error occurred. Please try again later.', 'error'));
          break;
          
        default:
          // Handle other errors
          const message = response.data?.message || 'An error occurred';
          store.dispatch(showToast(message, 'error'));
      }
    } else {
      // Network error or server is down
      store.dispatch(showToast('Network error. Please check your connection.', 'error'));
    }
    
    return Promise.reject(error);
  }
);

export default api;
