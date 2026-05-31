/**
 * API 请求封装
 * Axios 实例 + 拦截器 + 各模块 API
 */

import axios from 'axios';

// 通过注入打破循环依赖：store/index.js → authSlice.js → api.js → store/index.js
let _store;
export const injectStore = (s) => { _store = s; };

let _logout;
export const injectLogout = (l) => { _logout = l; };

// ===== Axios 实例 =====
const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ===== 请求拦截器 =====
// 自动在请求头中添加 Authorization token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ===== 响应拦截器 =====
// 统一处理 401 未授权错误
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token 过期或无效，自动登出
      _store.dispatch(_logout());
    }
    return Promise.reject(error);
  }
);

// ===== 认证相关 API =====
export const authAPI = {
  login: (data) => apiClient.post('/auth/login', data),
  register: (data) => apiClient.post('/auth/register', data),
  getMe: () => apiClient.get('/auth/me'),
};

// ===== 文件夹相关 API =====
export const folderAPI = {
  getAll: () => apiClient.get('/folders'),
  getFlat: () => apiClient.get('/folders/flat'),
  create: (data) => apiClient.post('/folders', data),
  update: (id, data) => apiClient.put(`/folders/${id}`, data),
  remove: (id) => apiClient.delete(`/folders/${id}`),
  move: (id, data) => apiClient.put(`/folders/${id}/move`, data),
};

// ===== 文件相关 API =====
export const fileAPI = {
  getAll: (params) => apiClient.get('/files', { params }),
  getById: (id) => apiClient.get(`/files/${id}`),
  create: (data) => apiClient.post('/files', data),
  update: (id, data) => apiClient.put(`/files/${id}`, data),
  remove: (id) => apiClient.delete(`/files/${id}`),
  move: (id, data) => apiClient.put(`/files/${id}/move`, data),
  getContent: (id) => apiClient.get(`/files/${id}/content`),
  updateContent: (id, content) => apiClient.put(`/files/${id}/content`, { content }),
};

export default apiClient;
