/**
 * 目录树组件
 * 递归组件：每个节点可能包含子节点列表
 *
 * React.memo 优化：只有 props 变化时才重新渲染
 * 使用 useCallback 优化事件处理
 */

import { useState, useCallback } from 'react';
import TreeNode from './TreeNode';
import styles from './DirectoryTree.module.scss';

function DirectoryTree({ folders, currentFolderId, onSelect, depth = 0 }) {
  return (
    <div className={styles.tree}>
      {folders && folders.length > 0 ? (
        folders.map((folder) => (
          <TreeNode
            key={folder.id}
            folder={folder}
            currentFolderId={currentFolderId}
            onSelect={onSelect}
            depth={depth}
          />
        ))
      ) : (
        <div className={styles.empty}>暂无文件夹</div>
      )}
    </div>
  );
}

export default DirectoryTree;
