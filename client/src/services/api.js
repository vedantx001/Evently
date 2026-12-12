import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'evently_token';
export const USER_STORAGE_KEY = 'evently_user';
export const AUTH_EXPIRED_EVENT = 'evently:auth-expired';

const envApiUrl = import.meta.env.VITE_API_URL?.trim();
if (import.meta.env.PROD && !envApiUrl) {
  throw new Error('VITE_API_URL environment variable is required in production.');
}
const rawBaseUrl = envApiUrl || 'http://localhost:5000/api';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

// Centralized Axios client configured with the backend base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Bearer JWT on outgoing requests when a session token exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Clear persisted session if a protected request fails with 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }

    return Promise.reject(error);
  },
);

// Extract a user-friendly error message from Axios error responses
export function getApiErrorMessage(error, fallbackMessage = 'Something went wrong. Please try again.') {
  if (!error?.response) {
    return 'Unable to reach the server. Please check your connection and try again.';
  }

  return error.response.data?.message || fallbackMessage;
}

export default api;
