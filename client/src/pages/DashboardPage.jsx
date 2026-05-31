/**
 * 在线文档管理平台 - 首页面板
 * 三栏布局：左侧目录树 20% / 中间文件列表 30% / 右侧编辑器 50%
 *
 * 性能优化：
 * - useCallback：handleFolderSelect / handleRootSelect / handleFileOpen 回调缓存，
 *   防止子组件（Sidebar, FileList）因 prop 引用变化而触发 React.memo 失效
 * - useMemo：layoutClass 缓存 className 拼接，避免每次渲染重新 join
 */

import { useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFolders, fetchFoldersFlat, selectFolder } from '../store/slices/folderSlice';
import { fetchFiles, moveFile } from '../store/slices/fileSlice';
import { setSearchQuery } from '../store/slices/uiSlice';
import { loadFileContent } from '../store/slices/editorSlice';
import { useDebounce } from '../hooks/useDebounce';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';
import FileList from '../components/FileList/FileList';
import Editor from '../components/Editor/Editor';
import styles from './DashboardPage.module.scss';

function DashboardPage() {
  const dispatch = useDispatch();
  const { currentFolderId } = useSelector((state) => state.folders);
  const { sidebarCollapsed } = useSelector((state) => state.ui);
  const searchQuery = useSelector((state) => state.ui.searchQuery);
  const editorFile = useSelector((state) => state.editor.currentFile);
  const debouncedSearch = useDebounce(searchQuery, 300);

  // 初始加载数据
  useEffect(() => {
    dispatch(fetchFolders());
    dispatch(fetchFoldersFlat());
    dispatch(fetchFiles());
  }, [dispatch]);

  // 搜索时实时过滤文件
  useEffect(() => {
    const params = {};
    if (currentFolderId) params.folderId = currentFolderId;
    if (debouncedSearch) params.search = debouncedSearch;
    dispatch(fetchFiles(params));
  }, [dispatch, currentFolderId, debouncedSearch]);

  // 监听文件拖拽放置事件
  useEffect(() => {
    const handleFileDrop = (e) => {
      const { fileId, folderId } = e.detail;
      dispatch(moveFile({ id: fileId, folderId }));
    };

    window.addEventListener('file-drop', handleFileDrop);
    return () => window.removeEventListener('file-drop', handleFileDrop);
  }, [dispatch]);

  // 点击文件夹
  const handleFolderSelect = useCallback(
    (folderId) => {
      dispatch(selectFolder(folderId));
    },
    [dispatch]
  );

  // 点击根目录
  const handleRootSelect = useCallback(() => {
    dispatch(selectFolder(null));
    dispatch(fetchFiles());
  }, [dispatch]);

  // 搜索变更
  const handleSearchChange = useCallback(
    (query) => {
      dispatch(setSearchQuery(query));
    },
    [dispatch]
  );

  // 点击文件 → 在编辑器中打开
  const handleFileOpen = useCallback(
    (file) => {
      dispatch(loadFileContent(file));
    },
    [dispatch]
  );

  // 使用 useMemo 计算布局 class，避免每次渲染重建字符串
  const layoutClass = useMemo(() => {
    const classes = [styles.layout];
    if (sidebarCollapsed) classes.push(styles.collapsed);
    if (editorFile) classes.push(styles.editorOpen);
    return classes.join(' ');
  }, [sidebarCollapsed, editorFile]);

  return (
    <div className={layoutClass}>
      {/* 左侧目录树 */}
      <Sidebar
        onFolderSelect={handleFolderSelect}
        onRootSelect={handleRootSelect}
      />

      {/* 中间区域：顶部搜索栏 + 文件列表 */}
      <div className={styles.filePanel}>
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
        />
        <div className={styles.fileList}>
          <FileList onFileOpen={handleFileOpen} />
        </div>
      </div>

      {/* 右侧编辑器 —— 仅在打开文件后显示 */}
      {editorFile && (
        <div className={styles.editorPanel}>
          <Editor />
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
