import { BookCategory, BookDoc } from './booksTypes';

// Smart Search twist constants & pure logic (unit-testable, UI-free)

/** Debounce delay — the API is not called on every keystroke */
export const SEARCH_DEBOUNCE_MS = 500;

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
