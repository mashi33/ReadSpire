import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createMMKV } from 'react-native-mmkv';
import type { RootState } from '../../store/store';

const STORAGE_KEY = 'books';

// MMKV is a native module — fall back to in-memory storage if unavailable
let storage: ReturnType<typeof createMMKV> | null = null;
const memoryFallback = new Map<string, string>();
try {
  storage = createMMKV({ id: 'readspire-favourites' });
  console.log('[Favourites] MMKV storage initialized (native)');
} catch (e) {
  storage = null;
  console.warn('[Favourites] MMKV unavailable, using in-memory fallback:', e);
}

const storageGet = (key: string): string | undefined =>
  storage ? storage.getString(key) : memoryFallback.get(key);

const storageSet = (key: string, value: string) => {
  if (storage) {
    storage.set(key, value);
  } else {
    memoryFallback.set(key, value);
  }
};

// Minimal book shape stored for favourites
export interface FavouriteBook {
  key: string; // Open Library work key, e.g. "/works/OL45883W"
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
}

interface FavouritesState {
  items: FavouriteBook[];
  loaded: boolean;
}

const initialState: FavouritesState = {
  items: [],
  loaded: false,
};

const loadFromStorage = (): FavouriteBook[] => {
  try {
    const raw = storageGet(STORAGE_KEY);
    console.log('[Favourites] loadFromStorage raw:', raw ? `${raw.length} chars` : 'null');
    const items = raw ? (JSON.parse(raw) as FavouriteBook[]) : [];
    console.log('[Favourites] loaded items:', items.length);
    return items;
  } catch (e) {
    console.error('[Favourites] loadFromStorage failed:', e);
    return [];
  }
};

const persistToStorage = (items: FavouriteBook[]) => {
  storageSet(STORAGE_KEY, JSON.stringify(items));
  console.log('[Favourites] persisted items:', items.length);
};

// Load saved favourites on app startup
export const loadFavourites = createAsyncThunk('favourites/load', async () => {
  return loadFromStorage();
});

// Toggle a book in/out of favourites and persist immediately
export const toggleFavourite = createAsyncThunk(
  'favourites/toggle',
  async (book: FavouriteBook, thunkAPI) => {
    const state = thunkAPI.getState() as RootState;
    const exists = state.favourites.items.some((i) => i.key === book.key);
    const items = exists
      ? state.favourites.items.filter((i) => i.key !== book.key)
      : [...state.favourites.items, book];
    persistToStorage(items);
    return items;
  }
);

export const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loaded = true;
      })
      .addCase(loadFavourites.rejected, (state) => {
        state.loaded = true;
      })
      .addCase(toggleFavourite.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export const isFavouriteSelector =
  (key: string) =>
  (state: RootState): boolean =>
    state.favourites.items.some((i) => i.key === key);

export default favouritesSlice.reducer;
