/**
 * 文件状态管理
 * 文件的 CRUD 和搜索
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fileAPI } from '../../utils/api';

const initialState = {
  items: [],         // 文件列表
  currentFile: null, // 当前查看详情的文件
  loading: false,
  error: null,
};

// 获取文件列表
export const fetchFiles = createAsyncThunk(
  'files/fetchFiles',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await fileAPI.getAll(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '获取文件列表失败');
    }
  }
);

// 创建文件
export const createFile = createAsyncThunk(
  'files/createFile',
  async (fileData, { rejectWithValue }) => {
    try {
      const response = await fileAPI.create(fileData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '创建文件失败');
    }
  }
);

// 重命名文件
export const renameFile = createAsyncThunk(
  'files/renameFile',
  async ({ id, name }, { rejectWithValue }) => {
    try {
      const response = await fileAPI.update(id, { name });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '重命名失败');
    }
  }
);

// 删除文件
export const deleteFile = createAsyncThunk(
  'files/deleteFile',
  async (id, { rejectWithValue }) => {
    try {
      await fileAPI.remove(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '删除失败');
    }
  }
);

// 移动文件
export const moveFile = createAsyncThunk(
  'files/moveFile',
  async ({ id, folderId }, { rejectWithValue }) => {
    try {
      const response = await fileAPI.move(id, { folderId });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '移动失败');
    }
  }
);

const fileSlice = createSlice({
  name: 'files',
  initialState,
  reducers: {
    // 设置当前查看详情的文件
    setCurrentFile(state, action) {
      state.currentFile = action.payload;
    },
    // 清除详情
    clearCurrentFile(state) {
      state.currentFile = null;
    },
    // 本地搜索过滤（也可由后端搜索替代）
    clearFiles(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    // 获取文件列表
    builder
      .addCase(fetchFiles.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFiles.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchFiles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // 创建文件
    builder
      .addCase(createFile.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      });

    // 重命名
    builder
      .addCase(renameFile.fulfilled, (state, action) => {
        const idx = state.items.findIndex((f) => f.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx].name = action.payload.name;
        }
      });

    // 删除
    builder
      .addCase(deleteFile.fulfilled, (state, action) => {
        state.items = state.items.filter((f) => f.id !== action.payload);
        if (state.currentFile?.id === action.payload) {
          state.currentFile = null;
        }
      });

    // 移动
    builder
      .addCase(moveFile.fulfilled, (state, action) => {
        // 移除被移动的文件（它将出现在新文件夹的列表中）
        state.items = state.items.filter(
          (f) => f.id !== action.payload.id
        );
      });
  },
});

export const { setCurrentFile, clearCurrentFile, clearFiles } = fileSlice.actions;
export default fileSlice.reducer;
