/**
 * 左侧边栏组件
 * 包含用户信息和目录树
 *
 * 使用 React.memo 避免在文件夹未变化时重新渲染
 */

import { useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { toggleSidebar } from '../../store/slices/uiSlice';
import { clearSelection } from '../../store/slices/folderSlice';
import DirectoryTree from '../DirectoryTree/DirectoryTree';
import styles from './Sidebar.module.scss';

function Sidebar({ onFolderSelect, onRootSelect }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { tree, currentFolderId } = useSelector((state) => state.folders);
  const { sidebarCollapsed } = useSelector((state) => state.ui);

  const handleLogout = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  const handleToggle = useCallback(() => {
    dispatch(toggleSidebar());
  }, [dispatch]);

  const handleRootClick = useCallback(() => {
    dispatch(clearSelection());
    onRootSelect();
  }, [dispatch, onRootSelect]);

  // 用 useMemo 缓存用户首字母
  const userInitial = useMemo(() => {
    return user?.username?.charAt(0).toUpperCase() || 'U';
  }, [user]);

  if (sidebarCollapsed) {
    return (
      <div className={styles.collapsed}>
        <button className={styles.expandBtn} onClick={handleToggle} title="展开侧边栏">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <aside className={styles.sidebar}>
      {/* 用户信息 */}
      <div className={styles.userSection}>
        <div className={styles.userAvatar}>{userInitial}</div>
        <div className={styles.userInfo}>
          <span className={styles.username}>{user?.username}</span>
        </div>
        <button className={styles.collapseBtn} onClick={handleToggle} title="折叠侧边栏">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* 导航区域 */}
      <div className={styles.nav}>
        <button
          className={`${styles.navItem} ${!currentFolderId ? styles.active : ''}`}
          onClick={handleRootClick}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>全部文件</span>
        </button>
      </div>

      {/* 目录树 */}
      <div className={styles.treeSection}>
        <div className={styles.treeHeader}>
          <span className={styles.treeTitle}>文件夹</span>
        </div>
        <div className={styles.treeContent}>
          <DirectoryTree
            folders={tree}
            currentFolderId={currentFolderId}
            onSelect={onFolderSelect}
          />
        </div>
      </div>

      {/* 底部分隔 */}
      <div className={styles.spacer} />

      {/* 登出按钮 */}
      <button className={styles.logoutBtn} onClick={handleLogout}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        <span>退出登录</span>
      </button>
    </aside>
  );
}

export default Sidebar;
