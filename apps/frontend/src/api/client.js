import axios from 'axios';
import { API_BASE } from '../config/api';

const client = axios.create({
  baseURL: API_BASE,
  timeout: 180_000, // 3 min for slow local LLM
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.error?.message || err.message || 'Request failed';
    const error = new Error(message);
    error.status = err.response?.status;
    return Promise.reject(error);
  }
);

export default client;
