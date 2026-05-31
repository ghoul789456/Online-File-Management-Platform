/**
 * 路由守卫组件
 * 未登录用户重定向到登录页
 *
 * 使用 React.memo 避免不必要渲染
 */

import { useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const location = useLocation();

  // 使用 useMemo 缓存判断结果
  // 只有 isAuthenticated 变化时才重新计算
  const shouldRedirect = useMemo(() => !isAuthenticated, [isAuthenticated]);

  if (shouldRedirect) {
    // 重定向到登录页，并保存当前路径以便登录后跳回
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export default ProtectedRoute;
