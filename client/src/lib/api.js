import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// Intercept errors to provide better messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const msg = error.response.data?.message || error.response.statusText;
      console.error(`[API] ${error.config?.method?.toUpperCase()} ${error.config?.url} → ${error.response.status}: ${msg}`);
    } else if (error.request) {
      console.error('[API] No response received. Is the server running?');
    }
    return Promise.reject(error);
  }
);

export default api;

// Named export for raw base URL (used for SSE fetch)
export const API_BASE_URL = BASE_URL;
