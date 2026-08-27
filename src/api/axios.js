import axios from 'axios';

const API = axios.create({
  baseURL: 'https://donation-platform-api-t80x.onrender.com',  // tumhara FastAPI backend
});

// Har request mein automatically token attach ho jayega agar available ho
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
},
  (error) => Promise.reject(error)
);

// Response interceptor — token expiry handle karo
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expire ho gaya ya invalid hai
      localStorage.removeItem('token');
      localStorage.removeItem('user');
 
      // Login page pe bhejo with message
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        window.location.href = '/login?session=expired';
      }
    }
    return Promise.reject(error);
  }
);


export default API;