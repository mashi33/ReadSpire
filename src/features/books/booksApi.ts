import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { BookDetailsResponse, BookSearchArgs, BookSearchResponse } from './booksTypes';

// RTK Query API slice for the Open Library API
export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://openlibrary.org' }),
  endpoints: (builder) => ({
    // GET https://openlibrary.org/search.json?q=<query>&limit=<n>
    searchBooks: builder.query<BookSearchResponse, BookSearchArgs>({
      query: ({ query, limit = 100, page = 1 }) => ({
        url: 'search.json',
        params: {
          q: query,
          limit,
          page,
          // Fetch only the fields the UI renders
          fields:
            'key,title,author_name,cover_i,first_publish_year,edition_count,subject',
        },
      }),
    }),
    // GET https://openlibrary.org/works/{workKey}.json (+ author name lookups)
    getBookDetails: builder.query<BookDetailsResponse, string>({
      async queryFn(workKey, _api, _extraOptions, fetchWithBQ) {
        const workId = workKey.replace(/^\/works\//, '');
        const workResult = await fetchWithBQ(`works/${workId}.json`);
        if (workResult.error) return { error: workResult.error };

        const work = workResult.data as BookDetailsResponse;

        // Resolve author display names from their /authors/{key}.json records
        const authorKeys = (work.authors ?? [])
          .map((a) => a.author.key.replace(/^\/authors\//, ''))
          .slice(0, 3);

        const authorNames = (
          await Promise.all(
            authorKeys.map(async (key) => {
              const res = await fetchWithBQ(`authors/${key}.json`);
              return res.error ? null : (res.data as { name?: string }).name ?? null;
            })
          )
        ).filter((n): n is string => Boolean(n));

        return { data: { ...work, authorNames } };
      },
    }),
  }),
});

export const { useSearchBooksQuery, useGetBookDetailsQuery } = booksApi;
