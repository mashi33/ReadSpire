import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../../utils/useTheme';
import { palette } from '../../../constants/colors';
import { RootState } from '../../../store/store';
import { RootStackParamList, MainTabParamList } from '../../../navigation/types';
import {
  booksApi,
  BOOKS_CACHE_SECONDS,
  formatBooksApiError,
  useSearchBooksQuery,
} from '../booksApi';
import { BookDoc, bookCategories } from '../booksTypes';
import SearchBar from '../components/SearchBar';
import FilterChips from '../components/FilterChips';
import BookCard from '../components/BookCard';
import EmptyState from '../../../components/EmptyState';
import {
  BOOKS_PAGE_SIZE,
  SEARCH_DEBOUNCE_MS,
  buildApiQuery,
  getSearchSort,
  mergeBookPages,
  canLoadMore,
  canPrefetchNextPage,
  shouldShowEmptyState,
} from '../searchUtils';

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const DEBOUNCE_MS = SEARCH_DEBOUNCE_MS;
const keyExtractor = (item: BookDoc) => item.key;

export default function HomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation<HomeNavigationProp>();
  const { user } = useSelector((state: RootState) => state.auth);

  const [searchText, setSearchText] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState('all');

  // Debounce: the API is not hit on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchText.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchText]);

  const activeCategory = useMemo(
    () => bookCategories.find((c) => c.id === activeCategoryId) ?? bookCategories[0],
    [activeCategoryId]
  );

  // Combine free-text search with the selected category keyword
  const apiQuery = useMemo(
    () => buildApiQuery(debouncedQuery, activeCategory),
    [debouncedQuery, activeCategory]
  );
  const searchSort = useMemo(
    () => getSearchSort(debouncedQuery),
    [debouncedQuery]
  );
  const queryKey = `${apiQuery}::${searchSort ?? 'relevance'}`;

  const [pagination, setPagination] = useState<{ key: string; page: number }>({
    key: queryKey,
    page: 1,
  });
  const [paginatedState, setPaginatedState] = useState<{
    key: string;
    books: BookDoc[];
    numFound: number;
  }>({
    key: queryKey,
    books: [],
    numFound: 0,
  });

  // Synchronously derive page=1 whenever queryKey changes so RTK Query never
  // fires a stale page>1 fetch before the reset effect runs.
  const page = pagination.key === queryKey ? pagination.page : 1;

  // currentData is only populated for the exact current args — prevents
  // stale results from a previous search/filter leaking into the new list
  const { currentData: data, isLoading, isError, error, refetch, isFetching } =
    useSearchBooksQuery({
      query: apiQuery,
      limit: BOOKS_PAGE_SIZE,
      page,
      sort: searchSort,
    });

  const prefetchSearch = booksApi.usePrefetch('searchBooks');

  // Surface exact error details in __DEV__ for quick diagnosis
  useEffect(() => {
    if (isError && error && typeof __DEV__ !== 'undefined' && __DEV__) {
      console.warn('[HomeScreen] searchBooks failed:', error);
    }
  }, [isError, error]);

  // Reset accumulated results whenever the search/category query changes
  useEffect(() => {
    setPagination({ key: queryKey, page: 1 });
    setPaginatedState({ key: queryKey, books: [], numFound: 0 });
  }, [queryKey]);

  // Append each fetched page, deduplicating by work key
  useEffect(() => {
    if (!data?.docs) return;
    setPaginatedState((prev) => {
      const existing = prev.key === queryKey && page > 1 ? prev.books : [];
      return {
        key: queryKey,
        books: mergeBookPages(existing, data.docs),
        numFound: data.numFound,
      };
    });
  }, [queryKey, data, page]);

  // Derive cached page-1 results immediately on render to avoid an empty-state flash
  const books = useMemo(() => {
    if (paginatedState.key === queryKey && paginatedState.books.length > 0) {
      return paginatedState.books;
    }
    if (page === 1 && data?.docs) {
      return mergeBookPages([], data.docs);
    }
    return [];
  }, [paginatedState, queryKey, page, data]);

  const numFound =
    paginatedState.key === queryKey && paginatedState.numFound > 0
      ? paginatedState.numFound
      : data?.numFound ?? 0;

  // Guarded next-page prefetching so scrolling past 50% renders from cache
  useEffect(() => {
    if (
      canPrefetchNextPage(
        books.length,
        numFound,
        isFetching,
        isError,
        Boolean(data?.docs)
      )
    ) {
      prefetchSearch(
        {
          query: apiQuery,
          limit: BOOKS_PAGE_SIZE,
          page: page + 1,
          sort: searchSort,
        },
        { ifOlderThan: BOOKS_CACHE_SECONDS }
      );
    }
  }, [
    prefetchSearch,
    apiQuery,
    searchSort,
    page,
    books.length,
    numFound,
    isFetching,
    isError,
    data,
  ]);

  const hasMore = canLoadMore(books.length, numFound, isFetching);

  const loadMore = useCallback(() => {
    if (!hasMore || isError) return;
    setPagination((prev) => ({
      key: queryKey,
      page: (prev.key === queryKey ? prev.page : 1) + 1,
    }));
  }, [hasMore, isError, queryKey]);

  const resetFilters = useCallback(() => {
    setSearchText('');
    setDebouncedQuery('');
    setActiveCategoryId('all');
  }, []);

  const handleSearchSubmit = useCallback(() => {
    setDebouncedQuery(searchText.trim());
  }, [searchText]);

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.username || 'Reader';

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const handleBookPress = useCallback(
    (book: BookDoc) => {
      navigation.navigate('BookDetails', { bookId: book.key });
    },
    [navigation]
  );

  const renderBook = useCallback(
    ({ item }: { item: BookDoc }) => (
      <BookCard book={item} onPress={handleBookPress} />
    ),
    [handleBookPress]
  );

  const formattedError = useMemo(() => formatBooksApiError(error), [error]);
  const showInitialLoading = isLoading || (isFetching && books.length === 0);
  const showInitialError = isError && books.length === 0;
  const showEmpty = shouldShowEmptyState(
    isLoading,
    isFetching,
    showInitialError,
    books.length
  );

  const listFooter = useMemo(() => {
    if (isFetching && books.length > 0) {
      return (
        <ActivityIndicator
          style={styles.loadingMore}
          color={theme.colors.primary}
        />
      );
    }
    if (isError && books.length > 0) {
      return (
        <TouchableOpacity
          style={styles.footerRetry}
          onPress={() => refetch()}
          activeOpacity={0.8}>
          <Text style={[styles.footerRetryText, { color: theme.colors.primary }]}>
            Couldn&apos;t load more · Tap to retry
          </Text>
        </TouchableOpacity>
      );
    }
    return undefined;
  }, [isFetching, isError, books.length, theme.colors.primary, refetch]);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <Icon name="book-open" size={24} color={theme.colors.primary} />
          <Text style={[styles.brandTitle, { color: theme.colors.textPrimary }]}>ReadSpire</Text>
        </View>
        <View style={styles.userRow}>
          <View style={styles.greetingCol}>
            <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>{greeting}</Text>
            <Text style={[styles.userName, { color: theme.colors.textPrimary }]} numberOfLines={1}>
              {displayName}
            </Text>
          </View>
        </View>
      </View>

      {/* Smart Search */}
      <View style={styles.searchWrap}>
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          onSubmit={handleSearchSubmit}
          placeholder="Search books or authors..."
        />
      </View>

      {/* Filter Chips */}
      <View style={styles.chipsWrap}>
        <FilterChips
          categories={bookCategories}
          activeId={activeCategoryId}
          onSelect={setActiveCategoryId}
        />
      </View>

      {/* Mutually-exclusive States */}
      {showInitialLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.stateText, { color: theme.colors.textSecondary }]}>
            Loading books...
          </Text>
        </View>
      ) : showInitialError ? (
        <View style={styles.centerState}>
          <EmptyState
            icon="wifi-off"
            title="Couldn't load books"
            message={formattedError.message}
          />
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => refetch()}
            activeOpacity={0.8}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : showEmpty ? (
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="search"
            title="No books found"
            message="Try a different search or category."
          />
          {(searchText.length > 0 || activeCategoryId !== 'all') && (
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
              onPress={resetFilters}
              activeOpacity={0.8}>
              <Text style={styles.retryText}>Clear search & filters</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <>
          {/* Fixed count bar — pinned above the grid, never scrolls */}
          <View style={styles.countBar}>
            <Icon name="book-open" size={15} color={theme.colors.primary} />
            <Text
              style={[styles.countText, { color: theme.colors.textSecondary }]}
              numberOfLines={1}>
              {numFound.toLocaleString()} books found
            </Text>
          </View>
          <FlatList
            data={books}
            keyExtractor={keyExtractor}
            renderItem={renderBook}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            initialNumToRender={8}
            maxToRenderPerBatch={8}
            windowSize={5}
            removeClippedSubviews={Platform.OS === 'android'}
            ListFooterComponent={listFooter}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Top bar
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  brandTitle: { fontSize: 20, fontWeight: '800', letterSpacing: 0.3, marginLeft: 8 },
  userRow: { flexDirection: 'row', alignItems: 'center' },
  greetingCol: { alignItems: 'flex-end', marginRight: 10 },
  greeting: { fontSize: 11, fontWeight: '500' },
  userName: { fontSize: 13, fontWeight: '700', maxWidth: 90 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: palette.terracotta600,
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: palette.terracotta600,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Search & chips
  searchWrap: { paddingHorizontal: 20 },
  chipsWrap: { paddingHorizontal: 20, paddingTop: 14 },

  // Results meta
  // Fixed count bar (above the grid, transparent, left-aligned)
  countBar: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  countText: { fontSize: 13, fontWeight: '600', textAlign: 'left' },

  // States
  centerState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  stateText: { marginTop: 12, fontSize: 14 },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },

  // Grid
  columnWrapper: { justifyContent: 'space-between' },
  listContent: { padding: 14, paddingBottom: 24 },
  loadingMore: { marginVertical: 16 },
  footerRetry: { paddingVertical: 14, alignItems: 'center' },
  footerRetryText: { fontSize: 13, fontWeight: '600' },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
