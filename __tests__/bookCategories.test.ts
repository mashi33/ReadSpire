import { bookCategories, BookCategory } from '../src/features/books/booksTypes';

// Mirrors the apiQuery composition in HomeScreen:
// [debouncedQuery, activeCategory.query].filter(nonEmpty).join(' ') || 'books'
const buildApiQuery = (searchText: string, category: BookCategory) => {
  const parts = [searchText.trim(), category.query].filter(
    (p) => p && p.trim().length > 0
  );
  return parts.join(' ').trim() || 'books';
};

describe('bookCategories (Smart Search filter chips)', () => {
  it('includes All plus all category chips with unique ids', () => {
    const ids = bookCategories.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('all');
    expect(ids).toEqual(
      expect.arrayContaining(['shortstory', 'novel', 'translations'])
    );
  });

  it("'All' chip has an empty query so it searches the whole catalog", () => {
    const all = bookCategories.find((c) => c.id === 'all');
    expect(all?.query).toBe('');
  });

  it('new chips map to sensible Open Library keywords', () => {
    expect(bookCategories.find((c) => c.id === 'shortstory')?.query).toBe(
      'short story'
    );
    expect(bookCategories.find((c) => c.id === 'novel')?.query).toBe('novel');
    expect(bookCategories.find((c) => c.id === 'translations')?.query).toBe(
      'translation'
    );
  });
});

describe('apiQuery composition (search + filter)', () => {
  const all = bookCategories.find((c) => c.id === 'all')!;
  const novel = bookCategories.find((c) => c.id === 'novel')!;

  it("'All' with empty search falls back to 'books'", () => {
    expect(buildApiQuery('', all)).toBe('books');
  });

  it("'All' uses only the bare search text (no forced keyword)", () => {
    expect(buildApiQuery('dune', all)).toBe('dune');
  });

  it('a filter chip combines search text with its keyword', () => {
    expect(buildApiQuery('dune', novel)).toBe('dune novel');
    expect(buildApiQuery('', novel)).toBe('novel');
  });
});
