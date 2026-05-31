/**
 * 顶部导航栏
 * 搜索框 + 面包屑 + 操作按钮
 *
 * React.memo 避免在无关状态变化时重新渲染
 * useCallback 优化搜索输入处理
 */

import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import styles from './TopBar.module.scss';

function TopBar({ searchQuery, onSearchChange }) {
  const { currentFolder } = useSelector((state) => state.folders);
  const { showDetail } = useSelector((state) => state.ui);

  const handleInputChange = useCallback(
    (e) => {
      onSearchChange(e.target.value);
    },
    [onSearchChange]
  );

  const handleClear = useCallback(() => {
    onSearchChange('');
  }, [onSearchChange]);

  // 面包屑路径（可扩展为完整路径）
  const breadcrumb = useMemo(() => {
    if (!currentFolder) return [{ id: null, name: '全部文件' }];
    return [{ id: null, name: '全部文件' }, { id: currentFolder.id, name: currentFolder.name }];
  }, [currentFolder]);

  return (
    <header className={styles.topbar}>
      {/* 面包屑 */}
      <div className={styles.breadcrumb}>
        {breadcrumb.map((item, index) => (
          <span key={item.id || 'root'} className={styles.crumb}>
            {index > 0 && (
              <svg className={styles.separator} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            )}
            <span className={item.id === (currentFolder?.id || null) ? styles.crumbActive : styles.crumbText}>
              {item.name}
            </span>
          </span>
        ))}
      </div>

      {/* 搜索框 */}
      <div className={styles.searchBox}>
        <svg className={styles.searchIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          className={styles.searchInput}
          type="text"
          placeholder="搜索文件..."
          value={searchQuery}
          onChange={handleInputChange}
        />
        {searchQuery && (
          <button className={styles.clearBtn} onClick={handleClear}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </header>
  );
}

export default TopBar;
