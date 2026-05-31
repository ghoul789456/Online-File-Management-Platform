/**
 * 编辑器组件
 * VSCode 风格深色编辑器，支持自动保存和 Markdown 预览
 *
 * 性能优化：
 * - React.memo：父组件（DashboardPage）频繁因搜索/文件夹切换重渲染，
 *   编辑器自身状态仅依赖 Redux editor slice，通过 memo 避免不必要的跟随渲染
 * - useCallback：debouncedSave 和 handleChange 缓存引用，防止 textarea 每次
 *   键盘输入后因回调引用变化而触发不必要的 useEffect 重跑
 * - useMemo：statusText 缓存状态文案查找，避免每次渲染重新做字符串映射
 * - useRef：保存定时器和 DOM 引用，变更不触发渲染，避免闭包陷阱
 */

import { useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import ReactMarkdown from 'react-markdown';
import { updateContent, toggleMode, saveFileContent, closeEditor } from '../../store/slices/editorSlice';
import styles from './Editor.module.scss';

const statusLabels = {
  idle: '',
  saving: 'Saving...',
  saved: '● 已保存',
  error: '⚠ 保存失败',
};

const Editor = memo(function Editor() {
  const dispatch = useDispatch();
  const { currentFile, content, saveStatus, mode } = useSelector((state) => state.editor);
  const saveTimerRef = useRef(null);
  const textareaRef = useRef(null);

  // === 自动保存（debounce 1000ms）===
  // 为什么用 useCallback：
  //   debouncedSave 被 handleChange 依赖，而 handleChange 绑定到 textarea 的 onChange。
  //   如果每次渲染都创建新的 debouncedSave，handleChange 也会跟着变，
  //   导致 textarea 每次输入都要重新绑定事件处理器。
  const debouncedSave = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = setTimeout(() => {
      dispatch(saveFileContent());
    }, 1000);
  }, [dispatch]);

  // 清理定时器，防止组件卸载后仍有回调执行
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  // 内容变化处理
  // 为什么用 useCallback：
  //   传递给原生 textarea 的 onChange，引用稳定可避免 React diff 阶段
  //   判断 textarea 是否需要重新挂载事件（虽然受控组件不受此影响，但保持好习惯）
  const handleChange = useCallback((e) => {
    const newContent = e.target.value;
    dispatch(updateContent(newContent));
    debouncedSave();
  }, [dispatch, debouncedSave]);

  // 快捷键
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+S / Cmd+S 立即保存
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
        }
        dispatch(saveFileContent());
      }
      // Esc 关闭编辑器
      if (e.key === 'Escape' && mode === 'edit') {
        dispatch(closeEditor());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, mode]);

  // 切换文件时自动聚焦编辑器
  useEffect(() => {
    if (currentFile && textareaRef.current && mode === 'edit') {
      textareaRef.current.focus();
    }
  }, [currentFile?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // 为什么用 useMemo：
  //   statusLabels 对象查找虽然轻量，但 saveStatus 变化频率低（仅保存时变化），
  //   用 useMemo 缓存可以确保文本编辑过程中（高频渲染）不做无意义查找
  const statusText = useMemo(() => statusLabels[saveStatus], [saveStatus]);

  if (!currentFile) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon}>📝</span>
        <p>选择一个文件开始编辑</p>
      </div>
    );
  }

  return (
    <div className={styles.editor}>
      {/* 顶部工具栏 */}
      <div className={styles.toolbar}>
        <span className={styles.fileName}>{currentFile.name}</span>
        <div className={styles.toolbarRight}>
          <span className={`${styles.saveStatus} ${styles[saveStatus]}`}>
            {statusText}
          </span>
          {/* 编辑 / 预览 模式切换 */}
          <div className={styles.modeToggle}>
            <button
              className={`${styles.modeBtn} ${mode === 'edit' ? styles.active : ''}`}
              onClick={() => {
                if (mode === 'preview') dispatch(toggleMode());
              }}
            >
              编辑
            </button>
            <button
              className={`${styles.modeBtn} ${mode === 'preview' ? styles.active : ''}`}
              onClick={() => {
                if (mode === 'edit') dispatch(toggleMode());
              }}
            >
              预览
            </button>
          </div>
          {/* 关闭编辑器 */}
          <button
            className={styles.closeBtn}
            onClick={() => dispatch(closeEditor())}
            title="关闭 (Esc)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* 编辑 / 预览 区域 */}
      <div className={styles.content}>
        {mode === 'edit' ? (
          <textarea
            ref={textareaRef}
            className={styles.textarea}
            value={content}
            onChange={handleChange}
            placeholder="开始编辑..."
            spellCheck={false}
          />
        ) : (
          <div className={styles.preview}>
            <ReactMarkdown>{content || '*暂无内容*'}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
});

export default Editor;
