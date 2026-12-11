import axios from 'axios';

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 15000 });
http.interceptors.request.use(config => {
  const token = localStorage.getItem('devflow_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export function apiError(error) {
  return error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';
}
export default http;
