/**
 * 登录/注册页面
 * 支持登录和注册两种模式切换
 */

import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, register, clearError } from '../store/slices/authSlice';
import styles from './LoginPage.module.scss';

function LoginPage() {
  const dispatch = useDispatch();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');

  // 切换模式时清除错误
  const toggleMode = useCallback(() => {
    setIsRegister((prev) => !prev);
    setFormError('');
    dispatch(clearError());
    setConfirmPassword('');
  }, [dispatch]);

  // 外部错误变化时同步
  useEffect(() => {
    if (error) setFormError(error);
  }, [error]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setFormError('');

      if (!username.trim() || !password.trim()) {
        setFormError('请填写用户名和密码');
        return;
      }

      if (isRegister && password !== confirmPassword) {
        setFormError('两次密码输入不一致');
        return;
      }

      if (isRegister) {
        dispatch(register({ username: username.trim(), password }));
      } else {
        dispatch(login({ username: username.trim(), password }));
      }
    },
    [username, password, confirmPassword, isRegister, dispatch]
  );

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {/* Logo 区域 */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
            </svg>
          </div>
          <h1 className={styles.title}>文件管理系统</h1>
          <p className={styles.subtitle}>{isRegister ? '创建新账户' : '登录您的账户'}</p>
        </div>

        {/* 表单 */}
        <form className={styles.form} onSubmit={handleSubmit}>
          {formError && <div className={styles.error}>{formError}</div>}

          <div className={styles.field}>
            <label className={styles.label}>用户名</label>
            <input
              className={styles.input}
              type="text"
              placeholder="输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>密码</label>
            <input
              className={styles.input}
              type="password"
              placeholder="输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {isRegister && (
            <div className={styles.field}>
              <label className={styles.label}>确认密码</label>
              <input
                className={styles.input}
                type="password"
                placeholder="再次输入密码"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          )}

          <button
            className={styles.submitBtn}
            type="submit"
            disabled={loading}
          >
            {loading ? '处理中...' : isRegister ? '注 册' : '登 录'}
          </button>
        </form>

        {/* 切换模式 */}
        <div className={styles.footer}>
          <span>{isRegister ? '已有账户？' : '没有账户？'}</span>
          <button className={styles.linkBtn} onClick={toggleMode}>
            {isRegister ? '去登录' : '去注册'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
