/**
 * 文件详情面板
 * 展示文件的详细信息
 * 支持键盘关闭 (Escape)
 */

import { useEffect, useMemo, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearCurrentFile } from '../../store/slices/fileSlice';
import { hideDetailPanel } from '../../store/slices/uiSlice';
import styles from './FileDetail.module.scss';

function FileDetail() {
  const dispatch = useDispatch();
  const { currentFile } = useSelector((state) => state.files);

  // Escape 键关闭
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        dispatch(clearCurrentFile());
        dispatch(hideDetailPanel());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch]);

  const handleClose = useCallback(() => {
    dispatch(clearCurrentFile());
    dispatch(hideDetailPanel());
  }, [dispatch]);

  // 格式化日期
  const formatDate = useCallback((dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, []);

  // 格式化大小
  const formatSize = useCallback((bytes) => {
    if (!bytes || bytes === 0) return '空文件';
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let size = bytes;
    while (size >= 1024 && i < units.length - 1) {
      size /= 1024;
      i++;
    }
    return `${size.toFixed(2)} ${units[i]}`;
  }, []);

  // 使用 useMemo 缓存文件对应的图标
  const fileIcon = useMemo(() => {
    const iconMap = {
      folder: '📁',
      js: '📜',
      jsx: '⚛️',
      ts: '📘',
      tsx: '⚛️',
      css: '🎨',
      scss: '🎨',
      html: '🌐',
      json: '📋',
      md: '📝',
      txt: '📄',
      pdf: '📕',
      jpg: '🖼️',
      jpeg: '🖼️',
      png: '🖼️',
      gif: '🎬',
      svg: '🖼️',
      zip: '📦',
    };
    return iconMap[currentFile?.type] || '📄';
  }, [currentFile?.type]);

  if (!currentFile) {
    return (
      <div className={styles.panel}>
        <div className={styles.empty}>
          <p>选择一个文件查看详情</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      {/* 面板头 */}
      <div className={styles.header}>
        <h3 className={styles.title}>文件详情</h3>
        <button className={styles.closeBtn} onClick={handleClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* 文件预览 */}
      <div className={styles.preview}>
        <span className={styles.previewIcon}>{fileIcon}</span>
      </div>

      {/* 文件名 */}
      <div className={styles.nameSection}>
        <h4 className={styles.fileName}>{currentFile.name}</h4>
      </div>

      {/* 详细信息 */}
      <div className={styles.infoGrid}>
        <div className={styles.infoItem}>
          <span className={styles.label}>类型</span>
          <span className={styles.value}>{currentFile.type?.toUpperCase() || '-'}</span>
        </div>
        <div className={styles.infoItem}>
          <span className={styles.label}>大小</span>
          <span className={styles.value}>{formatSize(currentFile.size)}</span>
        </div>
        <div className={styles.infoItem}>
          <span className={styles.label}>创建时间</span>
          <span className={styles.value}>{formatDate(currentFile.createdAt)}</span>
        </div>
        <div className={styles.infoItem}>
          <span className={styles.label}>更新时间</span>
          <span className={styles.value}>{formatDate(currentFile.updatedAt)}</span>
        </div>
      </div>
    </div>
  );
}

export default FileDetail;
