import {
  SEARCH_DEBOUNCE_MS,
  buildApiQuery,
  mergeBookPages,
  canLoadMore,
} from '../src/features/books/searchUtils';
import { bookCategories, BookDoc } from '../src/features/books/booksTypes';

const cat = (id: string) => bookCategories.find((c) => c.id === id)!;
const doc = (key: string): BookDoc => ({ key, title: key });

describe('SEARCH_DEBOUNCE_MS', () => {
  it('debounces at 500ms so the API is not hit per keystroke', () => {
    expect(SEARCH_DEBOUNCE_MS).toBe(500);
  });
});

describe('buildApiQuery (Smart Search + chips)', () => {
  it("'All' with empty search falls back to 'books'", () => {
    expect(buildApiQuery('', cat('all'))).toBe('books');
  });

  it("'All' uses only bare search text — whole-catalog aggregate", () => {
    expect(buildApiQuery('dune', cat('all'))).toBe('dune');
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
    expect(canLoadMore(100, 350, false)).toBe(true);
  });

  it('stops at numFound and while fetching', () => {
    expect(canLoadMore(350, 350, false)).toBe(false);
    expect(canLoadMore(100, 350, true)).toBe(false);
  });
});
