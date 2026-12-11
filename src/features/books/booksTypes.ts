// Open Library API response types

export interface BookDoc {
  key: string; // e.g. "/works/OL45883W"
  title: string;
  author_name?: string[];
  cover_i?: number; // cover ID used to build the cover image URL
  first_publish_year?: number;
  edition_count?: number;
  subject?: string[];
}

export interface BookSearchResponse {
  numFound: number;
  start: number;
  docs: BookDoc[];
}

export interface BookSearchArgs {
  query: string;
  limit?: number;
  page?: number; // 1-based page for paginated loading
  sort?: string; // optional Open Library sort (e.g. 'editions' for fast browse)
}

// Category filter chips — each maps to an Open Library search keyword
export interface BookCategory {
  id: string;
  label: string;
  query: string;
}

export const bookCategories: BookCategory[] = [
  // 'All' has no keyword — it searches the whole catalog, i.e. the
  // deduplicated union of every category chip's result set
  { id: 'all', label: 'All', query: '' },
  { id: 'fiction', label: 'Fiction', query: 'fiction' },
  { id: 'classics', label: 'Classics', query: 'classic' },
  { id: 'mystery', label: 'Mystery & Thriller', query: 'mystery' },
  { id: 'shortstory', label: 'Short Story', query: 'short story' },
  { id: 'novel', label: 'Novel', query: 'novel' },
  { id: 'translations', label: 'Translations', query: 'translation' },
  { id: 'scifi', label: 'Sci-Fi & Fantasy', query: 'science_fiction' },
  { id: 'romance', label: 'Romance', query: 'romance' },
  { id: 'history', label: 'History & Biography', query: 'history' },
  { id: 'poetry', label: 'Poetry', query: 'poetry' },
  { id: 'selfhelp', label: 'Self-Help & Philosophy', query: 'self_help' },
];

// Open Library /works/{key}.json response
export interface BookAuthorRef {
  author: { key: string };
}

export interface BookDetailsResponse {
  key: string;
  title: string;
  description?: string | { type?: string; value: string };
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  authors?: BookAuthorRef[];
  // Resolved author display names (populated by the API endpoint)
  authorNames?: string[];
}
