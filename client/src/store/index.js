/**
 * Redux Store 配置
 * 组合所有 slice，配置中间件
 */

import { configureStore } from '@reduxjs/toolkit';
import authReducer, { logout } from './slices/authSlice';
import folderReducer from './slices/folderSlice';
import fileReducer from './slices/fileSlice';
import editorReducer from './slices/editorSlice';
import uiReducer from './slices/uiSlice';
import { injectStore, injectLogout } from '../utils/api';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    folders: folderReducer,
    files: fileReducer,
    editor: editorReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // 忽略 Redux Persist 的 action
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

// 打破循环依赖：将 store 和 logout 注入到 api.js
injectStore(store);
injectLogout(logout);
