/**
 * PersistGate 组件
 * 从 localStorage 恢复 token 和用户信息
 * 作用类似 redux-persist 的 PersistGate
 */

import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { restoreAuth } from './slices/authSlice';

export function PersistGate({ children }) {
  const dispatch = useDispatch();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // 从 localStorage 恢复登录状态
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        dispatch(restoreAuth({ user, token }));
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }

    setReady(true);
  }, [dispatch]);

  if (!ready) {
    return null; // 或 loading spinner
  }

  return children;
}
