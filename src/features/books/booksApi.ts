import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { BookSearchArgs, BookSearchResponse } from './booksTypes';

// RTK Query API slice for the Open Library API
export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://openlibrary.org' }),
  endpoints: (builder) => ({
    // GET https://openlibrary.org/search.json?q=<query>&limit=<n>
    searchBooks: builder.query<BookSearchResponse, BookSearchArgs>({
      query: ({ query, limit = 10000 }) => ({
        url: 'search.json',
        params: {
          q: query,
          limit,
          // Fetch only the fields the UI renders
          fields:
            'key,title,author_name,cover_i,first_publish_year,edition_count,subject',
        },
      }),
    }),
  }),
});

export const { useSearchBooksQuery } = booksApi;
