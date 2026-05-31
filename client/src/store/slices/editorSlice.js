/**
 * 编辑器状态管理
 * 管理当前编辑文件、内容、保存状态
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fileAPI } from '../../utils/api';

const initialState = {
  currentFile: null,    // 当前打开的文件对象 { id, name, type, ... }
  content: '',          // 编辑器中的文本内容
  originalContent: '',  // 上次保存的原始内容，用于比较是否有修改
  saveStatus: 'idle',   // 'idle' | 'saving' | 'saved' | 'error'
  mode: 'edit',         // 'edit' | 'preview'
};

// 加载文件内容（打开文件时调用）
export const loadFileContent = createAsyncThunk(
  'editor/loadFileContent',
  async (file, { rejectWithValue }) => {
    try {
      const response = await fileAPI.getContent(file.id);
      return { file, content: response.data.data.content || '' };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '加载文件内容失败');
    }
  }
);

// 保存文件内容
export const saveFileContent = createAsyncThunk(
  'editor/saveFileContent',
  async (_, { getState, rejectWithValue }) => {
    const { editor } = getState();
    if (!editor.currentFile) return rejectWithValue('没有打开的文件');
    try {
      const response = await fileAPI.updateContent(editor.currentFile.id, editor.content);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || '保存失败');
    }
  }
);

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    // 更新编辑器中的内容（每次按键时调用）
    updateContent(state, action) {
      state.content = action.payload;
      if (state.content !== state.originalContent) {
        state.saveStatus = 'idle';
      }
    },
    // 切换编辑/预览模式
    toggleMode(state) {
      state.mode = state.mode === 'edit' ? 'preview' : 'edit';
    },
    // 关闭编辑器
    closeEditor(state) {
      state.currentFile = null;
      state.content = '';
      state.originalContent = '';
      state.saveStatus = 'idle';
      state.mode = 'edit';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadFileContent.pending, (state) => {
        state.saveStatus = 'idle';
      })
      .addCase(loadFileContent.fulfilled, (state, action) => {
        state.currentFile = action.payload.file;
        state.content = action.payload.content;
        state.originalContent = action.payload.content;
        state.saveStatus = 'saved';
        state.mode = 'edit';
      })
      .addCase(loadFileContent.rejected, (state) => {
        state.saveStatus = 'error';
      })
      .addCase(saveFileContent.pending, (state) => {
        state.saveStatus = 'saving';
      })
      .addCase(saveFileContent.fulfilled, (state, action) => {
        state.originalContent = action.payload.content;
        state.saveStatus = 'saved';
      })
      .addCase(saveFileContent.rejected, (state) => {
        state.saveStatus = 'error';
      });
  },
});

export const { updateContent, toggleMode, closeEditor } = editorSlice.actions;
export default editorSlice.reducer;
