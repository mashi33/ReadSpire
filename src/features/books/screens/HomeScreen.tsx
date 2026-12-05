import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Feather';
import { lightTheme } from '../../../constants/theme';
import { palette } from '../../../constants/colors';
import { RootState } from '../../../store/store';
import { RootStackParamList, MainTabParamList } from '../../../navigation/types';
import { useSearchBooksQuery } from '../booksApi';
import { BookDoc, bookCategories } from '../booksTypes';
import SearchBar from '../components/SearchBar';
import FilterChips from '../components/FilterChips';
import BookCard from '../components/BookCard';
import EmptyState from '../../../components/EmptyState';

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const DEBOUNCE_MS = 400;

export default function HomeScreen() {
  const theme = lightTheme;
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
  const apiQuery = useMemo(() => {
    const parts = [debouncedQuery, activeCategory.query].filter(
      (p) => p && p.trim().length > 0
    );
    return parts.join(' ').trim() || 'books';
  }, [debouncedQuery, activeCategory]);

  const { data, isLoading, isError, refetch, isFetching } = useSearchBooksQuery({
    query: apiQuery,
    limit: 100,
  });

  const books = useMemo(() => data?.docs ?? [], [data]);

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.username || 'Reader';

  const handleBookPress = (book: BookDoc) => {
    navigation.navigate('BookDetails', {
      bookId: book.key,
      title: book.title,
    });
  };

  const renderBook = ({ item }: { item: BookDoc }) => (
    <BookCard book={item} onPress={() => handleBookPress(item)} />
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <Icon name="book-open" size={24} color={theme.colors.primary} />
          <Text style={[styles.brandTitle, { color: theme.colors.textPrimary }]}>ReadSpire</Text>
        </View>
        <View style={styles.userRow}>
          <View style={styles.greetingCol}>
            <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>Good evening</Text>
            <Text style={[styles.userName, { color: theme.colors.textPrimary }]} numberOfLines={1}>
              {displayName}
            </Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} activeOpacity={0.8}>
            {user?.image ? (
              <Image source={{ uri: user.image }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarFallback, { backgroundColor: theme.colors.primaryLight }]}>
                <Icon name="user" size={18} color={theme.colors.primary} />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Smart Search */}
      <View style={styles.searchWrap}>
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          onSubmit={() => {}}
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

      {/* States */}
      {isLoading || (isFetching && books.length === 0) ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.stateText, { color: theme.colors.textSecondary }]}>
            Loading books...
          </Text>
        </View>
      ) : isError ? (
        <View style={styles.centerState}>
          <EmptyState
            icon="📡"
            title="Couldn't load books"
            message="Check your internet connection and try again."
          />
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => refetch()}
            activeOpacity={0.8}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : books.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No books found"
          message="Try a different search or category."
        />
      ) : (
        <FlatList
          data={books}
          keyExtractor={(item) => item.key}
          renderItem={renderBook}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={[styles.resultsText, { color: theme.colors.textMuted }]}>
              {data?.numFound.toLocaleString() ?? 0} books found
            </Text>
          }
        />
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
  resultsText: { fontSize: 12, paddingHorizontal: 6, paddingBottom: 10 },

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
});
