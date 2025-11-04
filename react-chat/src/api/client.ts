import axios from 'axios'

export const client = axios.create({
    baseURL: "http://localhost:8084/api",
    responseType: 'json',
    responseEncoding: 'utf8'
})

// Add a request interceptor to dynamically add the token
client.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('TOKEN');
      const decodedToken = window.atob(token??'')
      if (token) {
        config.headers["Authorization"] = `Bearer ${decodedToken}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
);