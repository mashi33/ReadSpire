import { configureStore } from '@reduxjs/toolkit';
import { booksApi } from '../src/features/books/booksApi';

// Minimal store with only the booksApi slice + middleware
const makeStore = () =>
  configureStore({
    reducer: { booksApi: booksApi.reducer },
    middleware: (gDM) => gDM().concat(booksApi.middleware),
  });

const mockSearchResponse = {
  numFound: 2,
  start: 0,
  docs: [
    { key: '/works/OL1W', title: 'Dune' },
    { key: '/works/OL2W', title: 'Dune Messiah' },
  ],
};

describe('booksApi (Open Library RTK Query, mocked fetch)', () => {
  const fetchMock = jest.fn();

  const makeResponse = (body: unknown, ok = true, status = 200) => {
    const res = {
      ok,
      status,
      statusText: ok ? 'OK' : 'Error',
      headers: { get: () => null },
      json: async () => body,
      text: async () => JSON.stringify(body),
      clone() {
        return makeResponse(body, ok, status);
      },
    };
    return res;
  };

  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(makeResponse(mockSearchResponse));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it('searchBooks builds correct query params (q, limit, page, fields)', async () => {
    const store = makeStore();
    await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'dune', limit: 100, page: 2 })
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const arg0 = fetchMock.mock.calls[0][0] as unknown;
    const url =
      typeof arg0 === 'string'
        ? arg0
        : ((arg0 as { url?: string }).url ?? String(arg0));
    expect(url).toContain('search.json');
    expect(url).toContain('q=dune');
    expect(url).toContain('limit=100');
    expect(url).toContain('page=2');
    expect(url).toContain('fields=');
  });

  it('returns parsed docs and numFound', async () => {
    const store = makeStore();
    const result = await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'dune' })
    );
    if (result.error) throw new Error(`Request failed: ${JSON.stringify(result.error)}`);
    const data = result.data as { numFound: number; docs: { key: string }[] };
    expect(data.numFound).toBe(2);
    expect(data.docs).toHaveLength(2);
    expect(data.docs[0].key).toBe('/works/OL1W');
  });

  it('surfaces API errors instead of throwing', async () => {
    fetchMock.mockResolvedValue(makeResponse(null, false, 500));
    const store = makeStore();
    const result = await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'x' })
    );
    expect(result.error).toBeDefined();
  });
});
