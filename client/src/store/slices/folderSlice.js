/**
 * 文件夹状态管理
 * 目录树的 CRUD 和当前选中状态
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { folderAPI } from '../../utils/api';

const initialState = {
  tree: [],           // 树形结构
  flat: [],           // 扁平列表
  currentFolderId: null, // 当前选中的文件夹 ID
  currentFolder: null,   // 当前选中的文件夹完整信息
  loading: false,
  error: null,
};

// 获取文件夹树
export const fetchFolders = createAsyncThunk(
  'folders/fetchFolders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await folderAPI.getAll();
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取文件夹失败');
    }
  }
);

// 获取扁平列表
export const fetchFoldersFlat = createAsyncThunk(
  'folders/fetchFoldersFlat',
  async (_, { rejectWithValue }) => {
    try {
      const response = await folderAPI.getFlat();
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取文件夹失败');
    }
  }
);

// 创建文件夹
export const createFolder = createAsyncThunk(
  'folders/createFolder',
  async ({ name, parentId }, { rejectWithValue }) => {
    try {
      const response = await folderAPI.create({ name, parentId });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '创建文件夹失败');
    }
  }
);

// 重命名文件夹
export const renameFolder = createAsyncThunk(
  'folders/renameFolder',
  async ({ id, name }, { rejectWithValue }) => {
    try {
      const response = await folderAPI.update(id, { name });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '重命名失败');
    }
  }
);

// 删除文件夹
export const deleteFolder = createAsyncThunk(
  'folders/deleteFolder',
  async (id, { rejectWithValue }) => {
    try {
      await folderAPI.remove(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '删除失败');
    }
  }
);

// 移动文件夹
export const moveFolder = createAsyncThunk(
  'folders/moveFolder',
  async ({ id, parentId }, { rejectWithValue }) => {
    try {
      const response = await folderAPI.move(id, { parentId });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '移动失败');
    }
  }
);

const folderSlice = createSlice({
  name: 'folders',
  initialState,
  reducers: {
    // 选中文件夹
    selectFolder(state, action) {
      const folderId = action.payload;
      state.currentFolderId = folderId;

      // 在扁平列表中查找当前文件夹信息
      if (folderId && state.flat.length > 0) {
        state.currentFolder = state.flat.find((f) => f.id === folderId) || null;
      } else {
        state.currentFolder = null;
      }
    },
    // 清除选中
    clearSelection(state) {
      state.currentFolderId = null;
      state.currentFolder = null;
    },
  },
  extraReducers: (builder) => {
    // 获取树
    builder
      .addCase(fetchFolders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFolders.fulfilled, (state, action) => {
        state.loading = false;
        state.tree = action.payload;
      })
      .addCase(fetchFolders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // 获取扁平列表
    builder
      .addCase(fetchFoldersFlat.fulfilled, (state, action) => {
        state.flat = action.payload;
      });

    // 创建文件夹
    builder
      .addCase(createFolder.fulfilled, (state, action) => {
        state.flat.push({
          ...action.payload,
          _count: { children: 0, files: 0 },
        });
      });

    // 重命名
    builder
      .addCase(renameFolder.fulfilled, (state, action) => {
        const idx = state.flat.findIndex((f) => f.id === action.payload.id);
        if (idx !== -1) {
          state.flat[idx].name = action.payload.name;
        }
      });

    // 删除
    builder
      .addCase(deleteFolder.fulfilled, (state, action) => {
        state.flat = state.flat.filter((f) => f.id !== action.payload);
        if (state.currentFolderId === action.payload) {
          state.currentFolderId = null;
          state.currentFolder = null;
        }
      });

    // 移动
    builder
      .addCase(moveFolder.fulfilled, (state, action) => {
        const idx = state.flat.findIndex((f) => f.id === action.payload.id);
        if (idx !== -1) {
          state.flat[idx].parentId = action.payload.parentId;
        }
      });
  },
});

export const { selectFolder, clearSelection } = folderSlice.actions;
export default folderSlice.reducer;
