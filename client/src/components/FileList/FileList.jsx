/**
 * 文件列表组件
 * 展示当前文件夹下的所有文件，支持打开到编辑器
 *
 * 使用高阶搜索：同时支持后端搜索和前端高亮
 *
 * 性能优化：
 * - useCallback：getFileIcon / formatSize / formatDate 缓存工具函数引用，
 *   避免传递给 20+ 个 FileItem 时每个都因引用变化而触发 memo 失效
 * - useMemo：stats 缓存统计对象，防止 items 未变化时重新创建对象引用
 */

import { useState, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  deleteFile,
  renameFile,
  createFile,
} from '../../store/slices/fileSlice';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import FileItem from './FileItem';
import styles from './FileList.module.scss';

function FileList({ onFileOpen }) {
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.files);
  const searchQuery = useSelector((state) => state.ui.searchQuery);
  const { currentFolderId } = useSelector((state) => state.folders);
  // 当前在编辑器中打开的文件 ID —— 用于高亮
  const editorCurrentFile = useSelector((state) => state.editor.currentFile);

  const [isCreating, setIsCreating] = useState(false);
  const [newFileName, setNewFileName] = useState('');

  // 拖拽功能
  const {
    handleDragStart,
    handleDragEnd,
  } = useDragAndDrop();

  // 根据文件类型返回图标
  const getFileIcon = useCallback((type) => {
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
      exe: '⚙️',
    };
    return iconMap[type] || '📄';
  }, []);

  // 格式化文件大小
  const formatSize = useCallback((bytes) => {
    if (!bytes || bytes === 0) return '';
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let size = bytes;
    while (size >= 1024 && i < units.length - 1) {
      size /= 1024;
      i++;
    }
    return `${size.toFixed(1)} ${units[i]}`;
  }, []);

  // 格式化日期
  const formatDate = useCallback((dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, []);

  // 点击文件 → 在编辑器中打开
  const handleFileClick = useCallback(
    (file) => {
      if (onFileOpen) {
        onFileOpen(file);
      }
    },
    [onFileOpen]
  );

  // 删除文件
  const handleDelete = useCallback(
    (id) => {
      if (window.confirm('确定要删除该文件吗？')) {
        dispatch(deleteFile(id));
      }
    },
    [dispatch]
  );

  // 重命名文件
  const handleRename = useCallback(
    (id, name) => {
      const newName = window.prompt('请输入新文件名：', name);
      if (newName && newName !== name) {
        dispatch(renameFile({ id, name: newName }));
      }
    },
    [dispatch]
  );

  // 创建新文件
  const handleCreateFile = useCallback(() => {
    setIsCreating(true);
    setNewFileName('');
  }, []);

  const handleCreateSubmit = useCallback(() => {
    if (newFileName.trim()) {
      const parts = newFileName.trim().split('.');
      const type = parts.length > 1 ? parts.pop() : 'txt';
      dispatch(
        createFile({
          name: newFileName.trim(),
          type,
          size: 0,
          folderId: currentFolderId,
        })
      );
    }
    setIsCreating(false);
    setNewFileName('');
  }, [dispatch, newFileName, currentFolderId]);

  const handleCreateCancel = useCallback(() => {
    setIsCreating(false);
    setNewFileName('');
  }, []);

  // 用 useMemo 缓存统计信息
  const stats = useMemo(() => {
    const fileCount = items.length;
    return { fileCount };
  }, [items]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <span>加载中...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* 工具栏 */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <span className={styles.count}>
            {searchQuery
              ? `搜索 "${searchQuery}" 结果 (${stats.fileCount})`
              : `共 ${stats.fileCount} 个文件`}
          </span>
        </div>
        <div className={styles.toolbarRight}>
          <button className={styles.actionBtn} onClick={handleCreateFile}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
            新建文件
          </button>
        </div>
      </div>

      {/* 新建文件弹窗 */}
      {isCreating && (
        <div className={styles.overlay} onClick={handleCreateCancel}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>新建文件</h3>
            <input
              className={styles.modalInput}
              type="text"
              placeholder="文件名（如：readme.md）"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateSubmit();
                if (e.key === 'Escape') handleCreateCancel();
              }}
              autoFocus
            />
            <div className={styles.modalActions}>
              <button className={styles.modalCancel} onClick={handleCreateCancel}>
                取消
              </button>
              <button className={styles.modalConfirm} onClick={handleCreateSubmit}>
                确认
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 文件列表网格视图 */}
      {items.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <p className={styles.emptyText}>
            {searchQuery ? '没有找到匹配的文件' : '当前文件夹为空'}
          </p>
          <p className={styles.emptyHint}>
            {searchQuery ? '尝试其他关键词' : '点击上方按钮新建文件'}
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {items.map((file) => (
            <FileItem
              key={file.id}
              file={file}
              isActive={editorCurrentFile?.id === file.id}
              searchQuery={searchQuery}
              getFileIcon={getFileIcon}
              formatSize={formatSize}
              formatDate={formatDate}
              onClick={handleFileClick}
              onDelete={handleDelete}
              onRename={handleRename}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default FileList;
