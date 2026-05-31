/**
 * 目录树节点（递归组件）
 * 处理展开/折叠、选中高亮
 * 支持拖拽文件到文件夹
 *
 * React.memo：相同 props 跳过渲染
 * useCallback：优化事件传递
 */

import { useState, useCallback, memo } from 'react';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import styles from './DirectoryTree.module.scss';

function TreeNode({ folder, currentFolderId, onSelect, depth }) {
  const [expanded, setExpanded] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const hasChildren = folder.children && folder.children.length > 0;
  const isActive = currentFolderId === folder.id;

  // 拖拽放置处理
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    // 使用自定义事件触发文件移动
    const fileId = parseInt(e.dataTransfer.getData('text/plain'));
    if (fileId) {
      // dispatch 移动操作通过全局状态处理
      const event = new CustomEvent('file-drop', {
        detail: { fileId, folderId: folder.id },
      });
      window.dispatchEvent(event);
    }
  }, [folder.id]);

  // 展开/折叠 - 使用 useCallback 避免子组件不必要渲染
  const handleToggle = useCallback((e) => {
    e.stopPropagation();
    setExpanded((prev) => !prev);
  }, []);

  // 选中文件夹
  const handleSelect = useCallback(() => {
    onSelect(folder.id);
  }, [onSelect, folder.id]);

  return (
    <div className={styles.nodeContainer}>
      {/* 节点行 - 支持拖拽放置 */}
      <div
        className={`${styles.node} ${isActive ? styles.active : ''} ${isDragOver ? styles.dragOver : ''}`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={handleSelect}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* 展开/折叠图标 */}
        <button
          className={`${styles.toggle} ${!hasChildren ? styles.hidden : ''} ${expanded ? styles.expanded : ''}`}
          onClick={handleToggle}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* 文件夹图标 - 展开/折叠状态不同图标 */}
        <span className={styles.icon}>
          {expanded ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
              <line x1="6" y1="9" x2="6" y2="15" />
              <line x1="9" y1="12" x2="3" y2="12" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
            </svg>
          )}
        </span>

        {/* 文件夹名 */}
        <span className={styles.name}>{folder.name}</span>
      </div>

      {/* 递归渲染子节点 */}
      {hasChildren && expanded && (
        <div className={styles.children}>
          {folder.children.map((child) => (
            <TreeNode
              key={child.id}
              folder={child}
              currentFolderId={currentFolderId}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default memo(TreeNode);
