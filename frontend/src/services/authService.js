import api from './api';

// Hosted instances can take over a minute to start. Never replay a signup.
const authOptions = { timeout: 120000 };

const authService = {
  warmUp: () => api.get('/health', { ...authOptions, maxRetries: 0 }).catch(() => {
    // Best effort only. The form reports errors from the actual request.
  }),

  signup: async (userData) => {
    const response = await api.post('/auth/signup', userData, authOptions);
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
      localStorage.setItem('company', JSON.stringify(response.data.data.company));
    }
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials, authOptions);
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
      localStorage.setItem('company', JSON.stringify(response.data.data.company));
    }
    return response.data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('company');
    }
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    if (response.data.success) {
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
      localStorage.setItem('company', JSON.stringify(response.data.data.company));
    }
    return response.data;
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

export default authService;
