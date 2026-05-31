/**
 * 文件卡片项
 * 展示文件图标、名称、类型、大小
 * 支持搜索关键词高亮和编辑器当前文件高亮
 *
 * 性能优化：
 * - React.memo：文件列表中每个 FileItem 都是独立的卡片。当用户搜索、编辑文件内容时，
 *   只有匹配搜索关键词或当前打开的文件状态变化时才需要重新渲染该卡片，
 *   其他卡片应被 memo 阻断，避免整个网格跟随重绘
 * - useMemo (HighlightText.textParts)：正则 split 是 O(n) 操作，文本较长时开销明显，
 *   缓存 split 结果避免每次渲染重复执行正则
 * - useMemo (cardClass)：减少 className 拼接的字符串创建
 */

import { memo, useMemo } from 'react';
import styles from './FileList.module.scss';

/**
 * 高亮搜索关键词
 * 将匹配的文字用 <mark> 标签包裹
 */
function HighlightText({ text, highlight }) {
  if (!highlight || !text) {
    return <>{text}</>;
  }

  // 为什么用 useMemo：
  //   split + 正则匹配在每次渲染时都会执行。文件名可能包含特殊字符，
  //   正则需先转义再构建，避免 XSS 风险的同时也带来开销。
  //   仅当 text 或 highlight 变化时才重新计算
  const parts = useMemo(() => {
    const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    return text.split(regex);
  }, [text, highlight]);

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === highlight.toLowerCase() ? (
          <mark key={i} className={styles.highlight}>
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}

/**
 * React.memo：
 *   父组件 FileList 在用户输入搜索、文件夹切换时会频繁重渲染，
 *   FileItem 默认会跟随全部重绘。通过 memo 使只有自身 props
 *   （file 对象、isActive 状态等）变化时才重渲染，减少 DOM 操作量
 */
const FileItem = memo(function FileItem({
  file,
  isActive,
  searchQuery,
  getFileIcon,
  formatSize,
  formatDate,
  onClick,
  onDelete,
  onRename,
  onDragStart,
  onDragEnd,
}) {
  // 为什么用 useMemo：
  //   className 拼接在每次渲染都会创建新字符串，虽然开销很小，
  //   但配合 React.memo 可以进一步减少不必要的字符串分配
  const cardClass = useMemo(() => {
    const classes = [styles.fileCard];
    if (isActive) classes.push(styles.active);
    return classes.join(' ');
  }, [isActive]);

  return (
    <div
      className={cardClass}
      onClick={() => onClick(file)}
      title={file.name}
      draggable
      onDragStart={(e) => onDragStart?.(e, file)}
      onDragEnd={onDragEnd}
    >
      {/* 文件图标 */}
      <div className={styles.fileIcon}>
        {getFileIcon(file.type)}
      </div>

      {/* 文件名（支持高亮） */}
      <div className={styles.fileName}>
        <HighlightText text={file.name} highlight={searchQuery} />
      </div>

      {/* 文件信息 */}
      <div className={styles.fileMeta}>
        <span className={styles.fileType}>{file.type.toUpperCase()}</span>
        {file.size > 0 && (
          <span className={styles.fileSize}>{formatSize(file.size)}</span>
        )}
      </div>

      {/* 创建时间 */}
      <div className={styles.fileDate}>{formatDate(file.createdAt)}</div>

      {/* 操作按钮 */}
      <div className={styles.fileActions}>
        <button
          className={styles.action}
          onClick={(e) => {
            e.stopPropagation();
            onRename(file.id, file.name);
          }}
          title="重命名"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
        <button
          className={styles.action}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(file.id);
          }}
          title="删除"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
        </button>
      </div>
    </div>
  );
});

export default FileItem;
