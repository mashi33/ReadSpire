import {
  BaseQueryFn,
  createApi,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { BookDetailsResponse, BookSearchArgs, BookSearchResponse } from './booksTypes';
import { BOOKS_PAGE_SIZE, OPEN_LIBRARY_SEARCH_FIELDS } from './searchUtils';

// 15s allows Open Library Solr cold queries to finish while bounding hangs
export const BOOKS_REQUEST_TIMEOUT_MS = 15000;
export const MAX_TRANSIENT_RETRIES = 2;
export const BASE_RETRY_DELAY_MS = 300;
export const MAX_RETRY_DELAY_MS = 1500;
export const BOOKS_CACHE_SECONDS = 300;

/** Only transient Open Library throttling/gateway/unavailable responses are retried. */
export function isTransientRetryableStatus(status: unknown): boolean {
  return status === 502 || status === 503 || status === 504 || status === 429;
}

/** Compute bounded retry delay in ms, capping Retry-After to avoid long hangs. */
export function getRetryDelayMs(
  attempt: number,
  retryAfterHeader?: string | null
): number {
  if (retryAfterHeader != null) {
    const trimmed = retryAfterHeader.trim();
    if (trimmed.length > 0) {
      const parsedSeconds = Number(trimmed);
      if (Number.isFinite(parsedSeconds) && parsedSeconds >= 0) {
        return Math.min(Math.round(parsedSeconds * 1000), MAX_RETRY_DELAY_MS);
      }
    }
  }
  const exponential = BASE_RETRY_DELAY_MS * Math.pow(2, Math.max(0, attempt - 1));
  return Math.min(exponential, MAX_RETRY_DELAY_MS);
}

export interface FormattedBooksError {
  code: string;
  message: string;
}

/** Extract a clear error code and user-friendly message from an RTK Query error. */
export function formatBooksApiError(error: unknown): FormattedBooksError {
  if (!error || typeof error !== 'object') {
    return {
      code: 'UNKNOWN_ERROR',
      message: 'Check your internet connection and try again.',
    };
  }

  const err = error as {
    status?: number | string;
    originalStatus?: number;
    error?: string;
  };
  const status = err.status;

  if (status === 'TIMEOUT_ERROR') {
    return {
      code: 'TIMEOUT_ERROR',
      message: 'Open Library took too long to respond. Tap Retry to try again.',
    };
  }
  if (status === 'FETCH_ERROR') {
    return {
      code: 'FETCH_ERROR',
      message: err.error
        ? `Network error (${err.error}). Check your connection and try again.`
        : 'Check your internet connection and try again.',
    };
  }
  if (status === 'PARSING_ERROR') {
    return {
      code: `PARSING_ERROR_${err.originalStatus ?? 'UNKNOWN'}`,
      message: 'Received an unexpected response from Open Library. Please retry.',
    };
  }
  if (status === 429 || status === 502 || status === 503 || status === 504) {
    return {
      code: `HTTP_${status}`,
      message: 'Open Library is temporarily busy. Tap Retry in a moment.',
    };
  }
  if (typeof status === 'number') {
    return {
      code: `HTTP_${status}`,
      message: `Open Library returned error ${status}. Tap Retry to try again.`,
    };
  }
  return {
    code: 'UNKNOWN_ERROR',
    message: 'Check your internet connection and try again.',
  };
}

const logApiErrorInDev = (details: Record<string, unknown>) => {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.warn('[booksApi] Request failed:', JSON.stringify(details));
  }
};

const waitWithAbort = (ms: number, signal?: AbortSignal): Promise<boolean> => {
  if (signal?.aborted) return Promise.resolve(false);
  if (ms <= 0) return Promise.resolve(true);

  return new Promise((resolve) => {
    const onAbort = () => {
      clearTimeout(timer);
      resolve(false);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve(true);
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl: 'https://openlibrary.org',
  prepareHeaders: (headers) => {
    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }
    if (!headers.has('User-Agent')) {
      headers.set('User-Agent', 'ReadSpire/1.0 (IN3210-ReactNative)');
    }
    return headers;
  },
});

const executeWithTimeout = async (
  args: string | FetchArgs,
  api: Parameters<typeof rawBaseQuery>[1],
  extraOptions: Parameters<typeof rawBaseQuery>[2]
) => {
  // Use an explicit AbortController per attempt instead of AbortSignal.any/timeout
  // for consistent timeout behavior across React Native Hermes and Jest.
  const controller = new AbortController();
  let timedOut = false;

  const onParentAbort = () => {
    controller.abort();
  };

  if (api.signal?.aborted) {
    controller.abort();
  } else {
    api.signal?.addEventListener('abort', onParentAbort, { once: true });
  }

  const timeoutTimer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, BOOKS_REQUEST_TIMEOUT_MS);

  try {
    const result = await rawBaseQuery(
      args,
      { ...api, signal: controller.signal },
      extraOptions
    );

    if (timedOut && result.error) {
      return {
        ...result,
        error: {
          status: 'TIMEOUT_ERROR' as const,
          error: `Request timed out after ${BOOKS_REQUEST_TIMEOUT_MS}ms`,
        },
      };
    }

    return result;
  } finally {
    clearTimeout(timeoutTimer);
    api.signal?.removeEventListener('abort', onParentAbort);
  }
};

/**
 * Base query with explicit timeout, __DEV__ error diagnostics, and fast bounded
 * retry for transient 429/502/503/504 responses.
 */
export const baseQueryWithBoundedRetry: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const startedAt = Date.now();
  let result = await executeWithTimeout(args, api, extraOptions);
  let attempt = 0;

  while (
    result.error &&
    isTransientRetryableStatus(result.error.status) &&
    attempt < MAX_TRANSIENT_RETRIES &&
    !api.signal?.aborted
  ) {
    attempt += 1;
    const retryAfter = result.meta?.response?.headers?.get?.('Retry-After');
    const delayMs = getRetryDelayMs(attempt, retryAfter);
    const shouldContinue = await waitWithAbort(delayMs, api.signal);
    if (!shouldContinue) break;
    result = await executeWithTimeout(args, api, extraOptions);
  }

  if (result.error && !api.signal?.aborted) {
    logApiErrorInDev({
      url: typeof args === 'string' ? args : args.url,
      params: typeof args === 'string' ? undefined : args.params,
      status: result.error.status,
      originalStatus:
        'originalStatus' in result.error ? result.error.originalStatus : undefined,
      error: 'error' in result.error ? result.error.error : undefined,
      data: 'data' in result.error ? result.error.data : undefined,
      attempts: attempt + 1,
      elapsedMs: Date.now() - startedAt,
    });
  }

  return result;
};

// RTK Query API slice for the Open Library API
export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: baseQueryWithBoundedRetry,
  keepUnusedDataFor: BOOKS_CACHE_SECONDS,
  endpoints: (builder) => ({
    // GET https://openlibrary.org/search.json?q=<query>&limit=<n>&page=<p>&fields=...
    searchBooks: builder.query<BookSearchResponse, BookSearchArgs>({
      query: ({ query, limit = BOOKS_PAGE_SIZE, page = 1, sort }) => ({
        url: 'search.json',
        params: {
          q: query,
          limit,
          page,
          fields: OPEN_LIBRARY_SEARCH_FIELDS,
          ...(sort ? { sort } : {}),
        },
        // Open Library returns HTTP 422 for stop-words ("the") or <3-char queries ("a");
        // map those to an empty result so Smart Search renders EmptyState instead of an error.
        validateStatus: (response) =>
          (response.status >= 200 && response.status < 300) ||
          response.status === 422,
      }),
      transformResponse: (
        raw: Partial<BookSearchResponse> & { detail?: unknown }
      ): BookSearchResponse => {
        if (!Array.isArray(raw?.docs)) {
          return { numFound: 0, start: 0, docs: [] };
        }
        return {
          numFound: typeof raw.numFound === 'number' ? raw.numFound : raw.docs.length,
          start: typeof raw.start === 'number' ? raw.start : 0,
          docs: raw.docs,
        };
      },
      keepUnusedDataFor: BOOKS_CACHE_SECONDS,
    }),
    // GET https://openlibrary.org/works/{workKey}.json (+ author name lookups)
    getBookDetails: builder.query<BookDetailsResponse, string>({
      keepUnusedDataFor: BOOKS_CACHE_SECONDS,
      async queryFn(workKey, _api, _extraOptions, fetchWithBQ) {
        const workId = workKey.replace(/^\/works\//, '');
        const workResult = await fetchWithBQ(`works/${workId}.json`);
        if (workResult.error) return { error: workResult.error };

        const work = workResult.data as BookDetailsResponse;

        // Resolve up to 3 author display names from their /authors/{key}.json records
        const authorKeys = (work.authors ?? [])
          .map((a) => a?.author?.key?.replace(/^\/authors\//, ''))
          .filter((key): key is string => Boolean(key))
          .slice(0, 3);

        const authorNames =
          authorKeys.length === 0
            ? []
            : (
                await Promise.all(
                  authorKeys.map(async (key) => {
                    const res = await fetchWithBQ(`authors/${key}.json`);
                    return res.error
                      ? null
                      : (res.data as { name?: string }).name ?? null;
                  })
                )
              ).filter((n): n is string => Boolean(n));

        return { data: { ...work, authorNames } };
      },
    }),
  }),
});

export const { useSearchBooksQuery, useGetBookDetailsQuery } = booksApi;
