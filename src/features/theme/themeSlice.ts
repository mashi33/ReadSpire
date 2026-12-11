import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createMMKV } from 'react-native-mmkv';
import type { RootState } from '../../store/store';

const STORAGE_KEY = 'darkMode';

// MMKV native module may be unavailable — fall back to memory
let storage: ReturnType<typeof createMMKV> | null = null;
try {
  storage = createMMKV({ id: 'readspire-settings' });
} catch {
  storage = null;
}

const readPref = (): boolean => {
  try {
    if (storage) return storage.getBoolean(STORAGE_KEY) ?? false;
  } catch {}
  return false;
};

const writePref = (isDark: boolean) => {
  try {
    storage?.set(STORAGE_KEY, isDark);
  } catch {}
};

interface ThemeState {
  isDark: boolean;
  loaded: boolean;
}

const initialState: ThemeState = {
  isDark: false,
  loaded: false,
};

// Load saved theme preference on app startup
export const loadTheme = createAsyncThunk('theme/load', async () => {
  return readPref();
});

// Toggle and persist the dark mode preference
export const toggleDarkMode = createAsyncThunk(
  'theme/toggle',
  async (_, thunkAPI) => {
    const isDark = !(thunkAPI.getState() as RootState).theme.isDark;
    writePref(isDark);
    return isDark;
  }
);

export const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTheme.fulfilled, (state, action) => {
        state.isDark = action.payload;
        state.loaded = true;
      })
      .addCase(loadTheme.rejected, (state) => {
        state.loaded = true;
      })
      .addCase(toggleDarkMode.fulfilled, (state, action) => {
        state.isDark = action.payload;
      });
  },
});

export default themeSlice.reducer;
