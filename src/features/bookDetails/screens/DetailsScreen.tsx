import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../../utils/useTheme';
import { palette } from '../../../constants/colors';
import { RootStackParamList } from '../../../navigation/types';
import { useGetBookDetailsQuery } from '../../books/booksApi';
import { getBookCoverUrl } from '../../books/searchUtils';
import { toggleFavourite, isFavouriteSelector, FavouriteBook } from '../../favourites/favouritesSlice';
import { RootState, AppDispatch } from '../../../store/store';
import EmptyState from '../../../components/EmptyState';

type DetailsRouteProp = RouteProp<RootStackParamList, 'BookDetails'>;
type DetailsNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function DetailsScreen() {
  const theme = useTheme();
  const route = useRoute<DetailsRouteProp>();
  const navigation = useNavigation<DetailsNavigationProp>();
  const { bookId } = route.params;

  const { data, isLoading, isError, refetch } = useGetBookDetailsQuery(bookId);
  const dispatch = useDispatch<AppDispatch>();
  const selectIsFavourite = useMemo(
    () => isFavouriteSelector(bookId),
    [bookId]
  );
  const isFavourite = useSelector(selectIsFavourite);
  const favouriteItem = useSelector((state: RootState) =>
    state.favourites.items.find((item) => item.key === bookId)
  );

  const title = data?.title ?? 'Book Details';
  const author = data?.authorNames?.join(', ') || 'Unknown author';
  const coverId = data?.covers?.[0];
  const coverUrl = getBookCoverUrl(coverId, 'L');
  const description =
    typeof data?.description === 'string'
      ? data.description
      : data?.description?.value;
  const subjects = (data?.subjects ?? []).slice(0, 8);

  // publish year from the work API, falling back to the saved favourite
  const publishYear = useMemo(() => {
    const fromApi = data?.first_publish_date?.match(/\d{4}/)?.[0];
    if (fromApi) return parseInt(fromApi, 10);
    return favouriteItem?.first_publish_year;
  }, [data?.first_publish_date, favouriteItem?.first_publish_year]);

  const handleToggleFavourite = useCallback(() => {
    const book: FavouriteBook = {
      key: bookId,
      title,
      author_name: data?.authorNames,
      cover_i: coverId,
      first_publish_year: publishYear,
    };
    dispatch(toggleFavourite(book));
  }, [dispatch, bookId, title, data?.authorNames, coverId, publishYear]);

  return (
    <View style={styles.root}>
      <Image
        source={require('../../../assets/images/background.jpeg')}
        style={[StyleSheet.absoluteFill, styles.backdropImage]}
        resizeMode="cover"
        blurRadius={50}
        accessibilityIgnoresInvertColors
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          theme.isDark ? styles.backdropOverlayDark : styles.backdropOverlayLight,
        ]}
      />
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Icon name="arrow-left" size={22} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text
          style={[styles.headerTitle, { color: theme.colors.textPrimary }]}
          numberOfLines={1}>
          {title}
        </Text>
        <TouchableOpacity
          onPress={handleToggleFavourite}
          style={[
            styles.headerButton,
            isFavourite && styles.headerFavActive,
          ]}>
          <Icon
            name="heart"
            size={20}
            color={isFavourite ? palette.white : theme.colors.textMuted}
          />
        </TouchableOpacity>
      </View>

      {/* States */}
      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.stateText, { color: theme.colors.textSecondary }]}>
            Loading book details...
          </Text>
        </View>
      ) : isError ? (
        <View style={styles.centerState}>
          <EmptyState
            icon="wifi-off"
            title="Couldn't load book details"
            message="Check your internet connection and try again."
          />
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => refetch()}
            activeOpacity={0.8}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {/* Cover */}
          <View style={styles.coverWrap}>
            {coverUrl ? (
              <Image
                source={{ uri: coverUrl }}
                style={[
                  styles.cover,
                  theme.isDark ? styles.coverDarkBg : styles.coverLightBg,
                ]}
                resizeMode="cover"
              />
            ) : (
              <View
                style={[
                  styles.coverPlaceholder,
                  { backgroundColor: theme.colors.primaryLight },
                ]}>
                <Icon name="book" size={48} color={theme.colors.primary} />
              </View>
            )}
          </View>

          {/* Meta */}
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
          <Text style={[styles.author, { color: theme.colors.primary }]}>{author}</Text>
          {publishYear ? (
            <View style={styles.metaRow}>
              <Icon name="calendar" size={14} color={theme.colors.textMuted} />
              <Text style={[styles.metaText, { color: theme.colors.textMuted }]}>
                First published: {publishYear}
              </Text>
            </View>
          ) : data?.first_publish_date ? (
            <View style={styles.metaRow}>
              <Icon name="calendar" size={14} color={theme.colors.textMuted} />
              <Text style={[styles.metaText, { color: theme.colors.textMuted }]}>
                {data.first_publish_date}
              </Text>
            </View>
          ) : null}

          {/* Favourite action */}
          <TouchableOpacity
            style={[
              styles.favouriteButton,
              {
                backgroundColor: isFavourite
                  ? palette.terracotta600
                  : theme.colors.surface,
                borderColor: isFavourite ? palette.terracotta600 : theme.colors.border,
              },
            ]}
            onPress={handleToggleFavourite}
            activeOpacity={0.85}>
            <Icon
              name="heart"
              size={17}
              color={isFavourite ? palette.white : theme.colors.textSecondary}
            />
            <Text
              style={[
                styles.favouriteText,
                isFavourite
                  ? styles.favouriteTextActive
                  : { color: theme.colors.textSecondary },
              ]}>
              {isFavourite ? 'Saved to Favourites' : 'Add to Favourites'}
            </Text>
          </TouchableOpacity>

          {/* Description */}
          {description ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                About this book
              </Text>
              <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
                {description}
              </Text>
            </View>
          ) : null}

          {/* Subjects */}
          {subjects.length > 0 ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                Subjects
              </Text>
              <View style={styles.subjectsRow}>
                {subjects.map((subject) => (
                  <View
                    key={subject}
                    style={[styles.subjectChip, { borderColor: theme.colors.border }]}>
                    <Text style={[styles.subjectText, { color: theme.colors.textSecondary }]}>
                      {subject}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  backdropImage: {
    width: '100%',
    height: '100%',
  },
  backdropOverlayDark: { backgroundColor: 'rgba(34, 21, 14, 0.82)' },
  backdropOverlayLight: { backgroundColor: 'rgba(251, 246, 238, 0.78)' },
  container: { flex: 1, backgroundColor: 'transparent' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerButton: {
    width: 44,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerFavActive: {
    backgroundColor: palette.terracotta600,
    borderRadius: 22,
  },
  headerTitle: { flex: 1, fontSize: 16, fontWeight: '700', textAlign: 'center' },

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

  // Body
  body: { padding: 20, paddingBottom: 40 },
  coverWrap: { alignItems: 'center', marginBottom: 18 },
  cover: {
    width: 170,
    height: 250,
    borderRadius: 14,
    shadowColor: '#2C221E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  coverLightBg: { backgroundColor: '#E8DCB9' },
  coverDarkBg: { backgroundColor: '#3A2F28' },
  coverPlaceholder: {
    width: 170,
    height: 250,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  author: { fontSize: 15, fontWeight: '600', textAlign: 'center', marginBottom: 10 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 16,
  },
  metaText: { fontSize: 13 },

  // Favourite
  favouriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.3,
    borderRadius: 14,
    paddingVertical: 13,
    marginBottom: 22,
  },
  favouriteText: { fontSize: 15, fontWeight: '700' },
  favouriteTextActive: { color: palette.white },

  // Sections
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  description: { fontSize: 14, lineHeight: 22 },
  subjectsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  subjectChip: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  subjectText: { fontSize: 12, fontWeight: '500' },
});
