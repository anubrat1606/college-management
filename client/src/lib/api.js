import axios from "axios";

const api = axios.create({ baseURL: "/api" });

// attach token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("campusos_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// on 401, clear session (handled by AuthContext listener)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      window.dispatchEvent(new Event("campusos:unauthorized"));
    }
    return Promise.reject(err);
  }
);

export default api;
