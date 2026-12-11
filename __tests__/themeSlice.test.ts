import { store } from '../src/store/store';
import { loadTheme, toggleDarkMode } from '../src/features/theme/themeSlice';
import { createMMKV } from 'react-native-mmkv';

const mmkv = createMMKV() as unknown as {
  getBoolean: (k: string) => boolean | undefined;
  set: (k: string, v: unknown) => void;
};

describe('dark mode persistence (theme slice)', () => {
  it('toggles isDark and persists the preference', async () => {
    const before = store.getState().theme.isDark;
    await store.dispatch(toggleDarkMode());
    const after = store.getState().theme.isDark;
    expect(after).toBe(!before);
    expect(mmkv.getBoolean('darkMode')).toBe(after);
    // restore
    await store.dispatch(toggleDarkMode());
  });

  it('loadTheme restores the persisted value', async () => {
    mmkv.set('darkMode', true);
    await store.dispatch(loadTheme());
    expect(store.getState().theme.isDark).toBe(true);
    mmkv.set('darkMode', false);
    await store.dispatch(loadTheme());
    expect(store.getState().theme.isDark).toBe(false);
  });
});
