import { store } from '../src/store/store';
import { toggleFavourite } from '../src/features/favourites/favouritesSlice';
import { setCredentials } from '../src/features/auth/authSlice';

describe('Redux store', () => {
  it('has auth, favourites, booksApi and theme slices', () => {
    const state = store.getState();
    expect(state.auth).toBeDefined();
    expect(state.favourites).toBeDefined();
    expect(state.theme).toBeDefined();
    expect(state.booksApi).toBeDefined();
  });

  it('toggles a favourite on and off', async () => {
    const book = { key: '/works/OL1W', title: 'Test Book' };
    await store.dispatch(toggleFavourite(book));
    expect(store.getState().favourites.items).toHaveLength(1);
    await store.dispatch(toggleFavourite(book));
    expect(store.getState().favourites.items).toHaveLength(0);
  });

  it('stores the authenticated user', () => {
    store.dispatch(
      setCredentials({
        user: { id: 1, username: 'emilys', email: 'emily@example.com' } as never,
        token: 'test-token',
      })
    );
    expect(store.getState().auth.user?.username).toBe('emilys');
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });
});
