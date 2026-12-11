import { configureStore } from '@reduxjs/toolkit';
import {
  BASE_RETRY_DELAY_MS,
  BOOKS_CACHE_SECONDS,
  BOOKS_REQUEST_TIMEOUT_MS,
  MAX_RETRY_DELAY_MS,
  MAX_TRANSIENT_RETRIES,
  booksApi,
  formatBooksApiError,
  getRetryDelayMs,
  isTransientRetryableStatus,
} from '../src/features/books/booksApi';

const createdStores: ReturnType<typeof makeRawStore>[] = [];

const makeRawStore = () =>
  configureStore({
    reducer: { booksApi: booksApi.reducer },
    middleware: (gDM) => gDM().concat(booksApi.middleware),
  });

// Minimal store with only the booksApi slice + middleware, tracked for clean teardown
const makeStore = () => {
  const s = makeRawStore();
  createdStores.push(s);
  return s;
};

const mockSearchResponse = {
  numFound: 40,
  start: 0,
  docs: [
    { key: '/works/OL1W', title: 'Dune' },
    { key: '/works/OL2W', title: 'Dune Messiah' },
  ],
};

const getCalledUrl = (call: unknown[]): string => {
  const arg0 = call[0];
  return typeof arg0 === 'string'
    ? arg0
    : ((arg0 as { url?: string }).url ?? String(arg0));
};

describe('booksApi (Open Library RTK Query, mocked fetch)', () => {
  const fetchMock = jest.fn();

  const makeResponse = (
    body: unknown,
    ok = true,
    status = 200,
    headersMap: Record<string, string> = {}
  ) => {
    const res = {
      ok,
      status,
      statusText: ok ? 'OK' : 'Error',
      headers: {
        get: (name: string) => {
          const entry = Object.entries(headersMap).find(
            ([k]) => k.toLowerCase() === name.toLowerCase()
          );
          return entry ? entry[1] : null;
        },
      },
      json: async () => body,
      text: async () => JSON.stringify(body),
      clone() {
        return makeResponse(body, ok, status, headersMap);
      },
    };
    return res;
  };

  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(makeResponse(mockSearchResponse));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(async () => {
    warnSpy.mockRestore();
    while (createdStores.length > 0) {
      const s = createdStores.pop();
      s?.dispatch(booksApi.util.resetApiState());
    }
    // Flush any 0ms requestAnimationFrame/microtask callbacks scheduled by RTK Query
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });

  it('searchBooks builds lightweight query params (q, default limit=20, page, slim fields, optional sort)', async () => {
    const store = makeStore();
    await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({
        query: 'books',
        page: 2,
        sort: 'editions',
      })
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = getCalledUrl(fetchMock.mock.calls[0]);
    expect(url).toContain('search.json');
    expect(url).toContain('q=books');
    expect(url).toContain('limit=20');
    expect(url).toContain('page=2');
    expect(url).toContain('sort=editions');
    expect(url).toContain(
      'fields=key%2Ctitle%2Cauthor_name%2Ccover_i%2Cfirst_publish_year'
    );
    expect(url).not.toContain('subject');
    expect(url).not.toContain('edition_count');
  });

  it('returns parsed docs and numFound', async () => {
    const store = makeStore();
    const result = await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'dune' })
    );
    if (result.error) throw new Error(`Request failed: ${JSON.stringify(result.error)}`);
    const data = result.data as { numFound: number; docs: { key: string }[] };
    expect(data.numFound).toBe(40);
    expect(data.docs).toHaveLength(2);
    expect(data.docs[0].key).toBe('/works/OL1W');
  });

  it('maps Open Library HTTP 422 stop-word / short-query errors to empty docs instead of error state', async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse(
        {
          detail: [
            {
              type: 'value_error',
              msg: 'Value error, Query too short, must be at least 3 characters',
            },
          ],
        },
        false,
        422
      )
    );

    const store = makeStore();
    const result = await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'the' })
    );

    expect(result.error).toBeUndefined();
    expect(result.data).toEqual({ numFound: 0, start: 0, docs: [] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('surfaces non-transient 500 errors immediately without retrying and logs in __DEV__', async () => {
    fetchMock.mockResolvedValue(makeResponse(null, false, 500));
    const store = makeStore();
    const result = await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'x' })
    );
    expect(result.error).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      '[booksApi] Request failed:',
      expect.stringContaining('"status":500')
    );
  });

  it('retries transient 503 and 429 responses quickly and succeeds when recovered', async () => {
    fetchMock
      .mockResolvedValueOnce(
        makeResponse({ error: 'busy' }, false, 503, { 'Retry-After': '0' })
      )
      .mockResolvedValueOnce(
        makeResponse({ error: 'rate limited' }, false, 429, { 'Retry-After': '0' })
      )
      .mockResolvedValueOnce(makeResponse(mockSearchResponse));

    const store = makeStore();
    const result = await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'dune' })
    );

    expect(result.error).toBeUndefined();
    expect(result.data?.docs).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('bounds transient retries to MAX_TRANSIENT_RETRIES so persistent 503 fails fast', async () => {
    fetchMock.mockImplementation(async () =>
      makeResponse({ error: 'unavailable' }, false, 503, { 'Retry-After': '0' })
    );

    const store = makeStore();
    const result = await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'persisting-503' })
    );

    expect(result.error).toBeDefined();
    expect((result.error as { status: number }).status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(1 + MAX_TRANSIENT_RETRIES);
  });

  it('configures sensible 15s request timeout and surfaces abort/network errors without retrying', async () => {
    expect(BOOKS_REQUEST_TIMEOUT_MS).toBe(15000);
    const abortErr = Object.assign(new Error('Aborted'), { name: 'AbortError' });
    fetchMock.mockRejectedValueOnce(abortErr);

    const store = makeStore();
    const result = await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'timeout-case' })
    );

    expect(result.error).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('cancels pending retry delay immediately when query is aborted', async () => {
    fetchMock.mockResolvedValueOnce(makeResponse({ error: 'busy' }, false, 503));

    const store = makeStore();
    const promise = store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'abort-during-retry' })
    );

    await new Promise<void>((resolve) => setTimeout(resolve, 10));
    promise.abort();
    const result = await promise;

    expect(result.isError).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('caches search queries and prefetched next pages for BOOKS_CACHE_SECONDS', async () => {
    expect(BOOKS_CACHE_SECONDS).toBe(300);
    const store = makeStore();

    await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'dune', limit: 20, page: 1 })
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'dune', limit: 20, page: 1 })
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await store.dispatch(
      booksApi.util.prefetch(
        'searchBooks',
        { query: 'dune', limit: 20, page: 2 },
        { ifOlderThan: BOOKS_CACHE_SECONDS }
      )
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const p2 = await store.dispatch(
      booksApi.endpoints.searchBooks.initiate({ query: 'dune', limit: 20, page: 2 })
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(p2.data?.docs).toHaveLength(2);
  });

  it('getBookDetails resolves work details and up to 3 author names safely', async () => {
    fetchMock.mockImplementation(async (arg0: unknown) => {
      const url = getCalledUrl([arg0]);
      if (url.includes('works/OL1W.json')) {
        return makeResponse({
          key: '/works/OL1W',
          title: 'Dune',
          authors: [
            { author: { key: '/authors/OL1A' } },
            {},
            { author: { key: '/authors/OL2A' } },
          ],
        });
      }
      if (url.includes('authors/OL1A.json')) {
        return makeResponse({ name: 'Frank Herbert' });
      }
      return makeResponse(null, false, 404);
    });

    const store = makeStore();
    const result = await store.dispatch(
      booksApi.endpoints.getBookDetails.initiate('/works/OL1W')
    );

    expect(result.error).toBeUndefined();
    expect(result.data?.title).toBe('Dune');
    expect(result.data?.authorNames).toEqual(['Frank Herbert']);
  });
});

describe('booksApi retry and error-formatting helpers', () => {
  it('only retries 502, 503, 504, and 429 statuses', () => {
    expect(isTransientRetryableStatus(502)).toBe(true);
    expect(isTransientRetryableStatus(503)).toBe(true);
    expect(isTransientRetryableStatus(504)).toBe(true);
    expect(isTransientRetryableStatus(429)).toBe(true);
    expect(isTransientRetryableStatus(500)).toBe(false);
    expect(isTransientRetryableStatus(422)).toBe(false);
    expect(isTransientRetryableStatus(404)).toBe(false);
    expect(isTransientRetryableStatus('TIMEOUT_ERROR')).toBe(false);
  });

  it('computes bounded exponential backoff and caps Retry-After delays', () => {
    expect(getRetryDelayMs(1)).toBe(BASE_RETRY_DELAY_MS);
    expect(getRetryDelayMs(2)).toBe(BASE_RETRY_DELAY_MS * 2);
    expect(getRetryDelayMs(10)).toBe(MAX_RETRY_DELAY_MS);
    expect(getRetryDelayMs(1, '0.4')).toBe(400);
    expect(getRetryDelayMs(1, '60')).toBe(MAX_RETRY_DELAY_MS);
    expect(getRetryDelayMs(1, 'invalid')).toBe(BASE_RETRY_DELAY_MS);
  });

  it('formats RTK Query errors into clear codes and user messages', () => {
    expect(formatBooksApiError({ status: 'TIMEOUT_ERROR' }).code).toBe(
      'TIMEOUT_ERROR'
    );
    expect(
      formatBooksApiError({ status: 'FETCH_ERROR', error: 'Network failed' })
    ).toEqual({
      code: 'FETCH_ERROR',
      message: 'Network error (Network failed). Check your connection and try again.',
    });
    expect(
      formatBooksApiError({ status: 'PARSING_ERROR', originalStatus: 502 }).code
    ).toBe('PARSING_ERROR_502');
    expect(formatBooksApiError({ status: 503 }).code).toBe('HTTP_503');
    expect(formatBooksApiError({ status: 500 }).code).toBe('HTTP_500');
    expect(formatBooksApiError(undefined).code).toBe('UNKNOWN_ERROR');
  });
});
