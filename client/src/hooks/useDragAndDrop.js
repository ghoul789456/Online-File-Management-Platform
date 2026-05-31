/**
 * 拖拽 Hook
 * 文件拖拽移动功能
 * 使用原生 HTML5 Drag & Drop API
 *
 * 返回拖拽状态和事件处理器
 */

import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { moveFile } from '../store/slices/fileSlice';

export function useDragAndDrop() {
  const dispatch = useDispatch();
  const [draggedItem, setDraggedItem] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);

  // 开始拖拽
  const handleDragStart = useCallback((e, file) => {
    setDraggedItem(file);
    e.dataTransfer.setData('text/plain', String(file.id));
    e.dataTransfer.effectAllowed = 'move';

    // 设置拖拽时的光标样式
    const target = e.currentTarget;
    target.style.opacity = '0.5';
  }, []);

  // 结束拖拽
  const handleDragEnd = useCallback((e) => {
    setDraggedItem(null);
    setDropTarget(null);
    const target = e.currentTarget;
    target.style.opacity = '1';
  }, []);

  // 拖拽经过目标（阻止默认以允许 drop）
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  // 进入目标区域
  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    setDropTarget(e.currentTarget);
  }, []);

  // 离开目标区域
  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setDropTarget(null);
  }, []);

  // 释放到目标
  const handleDrop = useCallback(
    (e, targetFolderId) => {
      e.preventDefault();
      setDropTarget(null);

      const fileId = parseInt(e.dataTransfer.getData('text/plain'));
      if (fileId && targetFolderId !== undefined) {
        dispatch(
          moveFile({
            id: fileId,
            folderId: targetFolderId,
          })
        );
      }
    },
    [dispatch]
  );

  return {
    draggedItem,
    dropTarget,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    handleDrop,
  };
}
