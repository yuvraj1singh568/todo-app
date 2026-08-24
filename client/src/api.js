import axios from "axios";

const TOKEN_KEY = "todo_app_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// In dev, "/api" is proxied to the Express server (see vite.config.js).
// In production, set VITE_API_URL to your deployed API's base URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

// Attach the JWT to every outgoing request if we have one.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the server rejects our token (expired/invalid) on a protected route,
// clear it so the app falls back to the login screen. We ignore 401s from
// the auth endpoints themselves (those are just "wrong credentials").
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/register");

    if (status === 401 && !isAuthEndpoint) {
      setToken(null);
    }
    return Promise.reject(error);
  }
);

export default api;
