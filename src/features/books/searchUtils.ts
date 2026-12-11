import { BookCategory, BookDoc } from './booksTypes';

// Smart Search twist constants & pure logic (unit-testable, UI-free)

/** Debounce delay — the API is not called on every keystroke */
export const SEARCH_DEBOUNCE_MS = 500;

/** Lightweight page size for incremental scroll lazy loading */
export const BOOKS_PAGE_SIZE = 20;

/** Only the Open Library fields actually rendered on search cards */
export const OPEN_LIBRARY_SEARCH_FIELDS =
  'key,title,author_name,cover_i,first_publish_year';

export type BookCoverSize = 'S' | 'M' | 'L';

/** Build an Open Library cover URL sized for the surface (M for cards, L for details). */
export function getBookCoverUrl(
  coverId?: number,
  size: BookCoverSize = 'M'
): string | null {
  if (!coverId || coverId <= 0) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

/**
 * Use Open Library's `editions` sort for empty-text browse/category chips
 * (cuts cold Solr latency from ~10s down to ~2s) and relevance sort for
 * user-typed search queries.
 */
export function getSearchSort(debouncedQuery: string): string | undefined {
  return debouncedQuery.trim().length === 0 ? 'editions' : undefined;
}

/**
 * Compose the Open Library `q` param from the debounced search text and the
 * active filter chip. 'All' has an empty query so it searches the whole
 * catalog (the deduplicated union of every chip's subset); empty input
 * falls back to 'books'.
 */
export function buildApiQuery(searchText: string, category: BookCategory): string {
  const parts = [searchText.trim(), category.query].filter(
    (p) => p && p.trim().length > 0
  );
  return parts.join(' ').trim() || 'books';
}

/**
 * Merge an incoming page of docs into the accumulated list, deduplicating
 * by Open Library work key so pagination never shows duplicate cards.
 */
export function mergeBookPages(prev: BookDoc[], incoming: BookDoc[]): BookDoc[] {
  const seen = new Set(prev.map((b) => b.key));
  const merged = [...prev];
  for (const book of incoming) {
    if (seen.has(book.key)) continue;
    seen.add(book.key);
    merged.push(book);
  }
  return merged;
}

/** Whether another page should be fetched (guards against over-fetching). */
export function canLoadMore(
  loadedCount: number,
  numFound: number,
  isFetching: boolean
): boolean {
  return !isFetching && loadedCount < numFound;
}

/**
 * Guarded check for background prefetching of the next page.
 * Avoids prefetching during initial loads, empty results, errors, or in-flight fetches.
 */
export function canPrefetchNextPage(
  loadedCount: number,
  numFound: number,
  isFetching: boolean,
  isError: boolean,
  hasCurrentData: boolean
): boolean {
  return (
    hasCurrentData &&
    !isFetching &&
    !isError &&
    loadedCount > 0 &&
    loadedCount < numFound
  );
}

/** Mutually-exclusive empty-state check when no books match and no load/error is active. */
export function shouldShowEmptyState(
  isLoading: boolean,
  isFetching: boolean,
  isError: boolean,
  booksCount: number
): boolean {
  return !isLoading && !isFetching && !isError && booksCount === 0;
}
