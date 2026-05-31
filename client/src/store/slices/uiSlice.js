/**
 * UI 状态管理
 * 界面布局、弹窗、搜索等
 */

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  searchQuery: '',        // 搜索关键词
  showDetail: false,      // 是否显示详情面板
  showCreateFolder: false, // 是否显示新建文件夹输入框
  contextMenu: null,      // 右键菜单: { x, y, type, data }
  sidebarCollapsed: false, // 左侧边栏是否折叠
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    toggleDetail(state) {
      state.showDetail = !state.showDetail;
    },
    showDetailPanel(state) {
      state.showDetail = true;
    },
    hideDetailPanel(state) {
      state.showDetail = false;
    },
    setShowCreateFolder(state, action) {
      state.showCreateFolder = action.payload;
    },
    // 右键菜单
    setContextMenu(state, action) {
      state.contextMenu = action.payload;
    },
    clearContextMenu(state) {
      state.contextMenu = null;
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
  },
});

export const {
  setSearchQuery,
  toggleDetail,
  showDetailPanel,
  hideDetailPanel,
  setShowCreateFolder,
  setContextMenu,
  clearContextMenu,
  toggleSidebar,
} = uiSlice.actions;

export default uiSlice.reducer;
