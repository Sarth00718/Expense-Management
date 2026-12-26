import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000 // 30 second timeout
});

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// Helper to determine if error is retryable
const isRetryableError = (error) => {
  if (!error.response) {
    // Network errors are retryable
    return true;
  }
  
  const status = error.response.status;
  // Retry on 5xx errors and 429 (rate limit)
  return status >= 500 || status === 429;
};

// Helper to delay execution
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Initialize retry count
    config.retryCount = config.retryCount || 0;
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors and retries
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    // Handle 401 Unauthorized - redirect to login (but not if already on auth pages)
    if (error.response?.status === 401) {
      const isAuthPage = window.location.pathname.includes('/login') || 
                         window.location.pathname.includes('/signup');
      
      if (!isAuthPage) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('company');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    // Retry logic for retryable errors
    if (config?.method === 'get' && isRetryableError(error) && config.retryCount < (config.maxRetries ?? MAX_RETRIES)) {
      config.retryCount += 1;
      
      console.log(`Retrying request (${config.retryCount}/${MAX_RETRIES}):`, config.url);
      
      // Exponential backoff
      const delayTime = RETRY_DELAY * Math.pow(2, config.retryCount - 1);
      await delay(delayTime);
      
      return api(config);
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
      const message = config?.url === '/auth/signup'
        ? 'We couldn’t confirm account creation. Try signing in before submitting again.'
        : 'The server didn’t respond. Check your connection and try again in a moment.';
      return Promise.reject({ message, code: error.code });
    }

    // Format error for consistent handling
    const formattedError = {
      message: error.response?.data?.error?.message || error.message || 'An unexpected error occurred',
      code: error.response?.data?.error?.code || 'UNKNOWN_ERROR',
      status: error.response?.status,
      details: error.response?.data?.error?.details
    };

    return Promise.reject(formattedError);
  }
);

// Helper function to handle API errors in components
export const handleApiError = (error, defaultMessage = 'An error occurred') => {
  if (typeof error === 'string') {
    return error;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return defaultMessage;
};

export default api;
