import { store } from '../src/store/store';
import {
  loadFavourites,
  toggleFavourite,
} from '../src/features/favourites/favouritesSlice';
import { createMMKV } from 'react-native-mmkv';

const mmkv = createMMKV() as unknown as {
  getString: (k: string) => string | undefined;
  set: (k: string, v: unknown) => void;
};

describe('favourites MMKV persistence', () => {
  it('loads previously persisted favourites on startup', async () => {
    mmkv.set(
      'books',
      JSON.stringify([{ key: '/works/OL9W', title: 'Saved Book' }])
    );
    await store.dispatch(loadFavourites());
    const items = store.getState().favourites.items;
    expect(items.some((i) => i.key === '/works/OL9W')).toBe(true);
  });

  it('persists toggled favourites to storage immediately', async () => {
    const book = { key: '/works/OL77W', title: 'Persist Me' };
    await store.dispatch(toggleFavourite(book));
    const raw = mmkv.getString('books');
    expect(raw).toBeDefined();
    expect(JSON.parse(raw as string).some((b: { key: string }) => b.key === '/works/OL77W')).toBe(
      true
    );
    // cleanup
    await store.dispatch(toggleFavourite(book));
  });
});
