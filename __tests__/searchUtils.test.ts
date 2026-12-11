import {
  BOOKS_PAGE_SIZE,
  OPEN_LIBRARY_SEARCH_FIELDS,
  SEARCH_DEBOUNCE_MS,
  buildApiQuery,
  getSearchSort,
  mergeBookPages,
  canLoadMore,
  canPrefetchNextPage,
  shouldShowEmptyState,
  getBookCoverUrl,
} from '../src/features/books/searchUtils';
import { bookCategories, BookDoc } from '../src/features/books/booksTypes';

const cat = (id: string) => bookCategories.find((c) => c.id === id)!;
const doc = (key: string): BookDoc => ({ key, title: key });

describe('SEARCH_DEBOUNCE_MS and fast-load constants', () => {
  it('debounces at 500ms so the API is not hit per keystroke', () => {
    expect(SEARCH_DEBOUNCE_MS).toBe(500);
  });

  it('uses a lightweight grid page size and excludes heavy unused fields', () => {
    expect(BOOKS_PAGE_SIZE).toBe(20);
    expect(OPEN_LIBRARY_SEARCH_FIELDS).toBe(
      'key,title,author_name,cover_i,first_publish_year'
    );
    expect(OPEN_LIBRARY_SEARCH_FIELDS).not.toContain('subject');
    expect(OPEN_LIBRARY_SEARCH_FIELDS).not.toContain('edition_count');
  });
});

describe('getBookCoverUrl', () => {
  it('defaults to medium (-M.jpg) covers for grid cards and supports L/S sizes', () => {
    expect(getBookCoverUrl(12345)).toBe(
      'https://covers.openlibrary.org/b/id/12345-M.jpg'
    );
    expect(getBookCoverUrl(12345, 'L')).toBe(
      'https://covers.openlibrary.org/b/id/12345-L.jpg'
    );
    expect(getBookCoverUrl(12345, 'S')).toBe(
      'https://covers.openlibrary.org/b/id/12345-S.jpg'
    );
  });

  it('returns null when coverId is missing or non-positive', () => {
    expect(getBookCoverUrl(undefined)).toBeNull();
    expect(getBookCoverUrl(0)).toBeNull();
    expect(getBookCoverUrl(-5)).toBeNull();
  });
});

describe('getSearchSort', () => {
  it("uses 'editions' sort when browsing with empty search text for fast Solr responses", () => {
    expect(getSearchSort('')).toBe('editions');
    expect(getSearchSort('   ')).toBe('editions');
  });

  it('uses relevance sort (undefined) when user enters a search query', () => {
    expect(getSearchSort('dune')).toBeUndefined();
  });
});

describe('buildApiQuery (Smart Search + chips)', () => {
  it("'All' with empty or whitespace search falls back to 'books'", () => {
    expect(buildApiQuery('', cat('all'))).toBe('books');
    expect(buildApiQuery('   ', cat('all'))).toBe('books');
  });

  it("'All' uses only bare search text — whole-catalog aggregate", () => {
    expect(buildApiQuery('  dune  ', cat('all'))).toBe('dune');
  });

  it('Short Story / Novel / Translations narrow with their keywords', () => {
    expect(buildApiQuery('epic', cat('shortstory'))).toBe('epic short story');
    expect(buildApiQuery('epic', cat('novel'))).toBe('epic novel');
    expect(buildApiQuery('epic', cat('translations'))).toBe('epic translation');
    expect(buildApiQuery('', cat('translations'))).toBe('translation');
  });
});

describe('mergeBookPages (pagination dedup by work key)', () => {
  it('appends new pages without duplicates', () => {
    const p1 = [doc('/works/OL1W'), doc('/works/OL2W')];
    const p2 = [doc('/works/OL2W'), doc('/works/OL3W')];
    const merged = mergeBookPages(p1, p2);
    expect(merged.map((b) => b.key)).toEqual([
      '/works/OL1W',
      '/works/OL2W',
      '/works/OL3W',
    ]);
  });

  it('dedupes within the incoming page itself', () => {
    const merged = mergeBookPages([], [doc('/works/OL1W'), doc('/works/OL1W')]);
    expect(merged).toHaveLength(1);
  });
});

describe('canLoadMore (pagination guard)', () => {
  it('allows loading while results remain and no fetch is in flight', () => {
    expect(canLoadMore(20, 350, false)).toBe(true);
  });

  it('stops at numFound and while fetching', () => {
    expect(canLoadMore(350, 350, false)).toBe(false);
    expect(canLoadMore(20, 350, true)).toBe(false);
  });
});

describe('canPrefetchNextPage (guarded next-page prefetching)', () => {
  it('allows prefetching only when current data exists, results remain, and idle', () => {
    expect(canPrefetchNextPage(20, 100, false, false, true)).toBe(true);
  });

  it('blocks prefetching when empty, complete, fetching, errored, or missing currentData', () => {
    expect(canPrefetchNextPage(0, 100, false, false, true)).toBe(false);
    expect(canPrefetchNextPage(100, 100, false, false, true)).toBe(false);
    expect(canPrefetchNextPage(20, 100, true, false, true)).toBe(false);
    expect(canPrefetchNextPage(20, 100, false, true, true)).toBe(false);
    expect(canPrefetchNextPage(20, 100, false, false, false)).toBe(false);
  });
});

describe('shouldShowEmptyState (mutually-exclusive empty render guard)', () => {
  it('shows empty state only when idle, not errored, and zero books loaded', () => {
    expect(shouldShowEmptyState(false, false, false, 0)).toBe(true);
  });

  it('hides empty state while loading, fetching, errored, or when books exist', () => {
    expect(shouldShowEmptyState(true, false, false, 0)).toBe(false);
    expect(shouldShowEmptyState(false, true, false, 0)).toBe(false);
    expect(shouldShowEmptyState(false, false, true, 0)).toBe(false);
    expect(shouldShowEmptyState(false, false, false, 20)).toBe(false);
  });
});
