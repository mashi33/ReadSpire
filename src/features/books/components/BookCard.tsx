import React, { memo, useCallback, useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../../utils/useTheme';
import { palette } from '../../../constants/colors';
import { BookDoc } from '../booksTypes';
import { getBookCoverUrl } from '../searchUtils';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../store/store';
import { toggleFavourite, isFavouriteSelector } from '../../favourites/favouritesSlice';

interface BookCardProps {
  book: BookDoc;
  onPress: (book: BookDoc) => void;
}

function BookCard({ book, onPress }: BookCardProps) {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const selectIsFavourite = useMemo(
    () => isFavouriteSelector(book.key),
    [book.key]
  );
  const isFavourite = useSelector(selectIsFavourite);

  const handlePress = useCallback(() => {
    onPress(book);
  }, [onPress, book]);

  const handleToggleFavourite = useCallback(() => {
    dispatch(
      toggleFavourite({
        key: book.key,
        title: book.title,
        author_name: book.author_name,
        cover_i: book.cover_i,
        first_publish_year: book.first_publish_year,
      })
    );
  }, [dispatch, book]);

  const author = book.author_name?.slice(0, 2).join(', ') || 'Unknown author';
  const coverUrl = getBookCoverUrl(book.cover_i, 'M');

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.85}>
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
          <View style={[styles.coverPlaceholder, { backgroundColor: theme.colors.primaryLight }]}>
            <Icon name="book" size={34} color={theme.colors.primary} />
          </View>
        )}
        <TouchableOpacity
          style={[
            styles.badge,
            isFavourite ? styles.badgeActive : styles.badgeInactive,
          ]}
          onPress={handleToggleFavourite}
          activeOpacity={0.8}>
          <Icon
            name="heart"
            size={13}
            color={isFavourite ? palette.white : theme.colors.textMuted}
          />
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={2}>
          {book.title || 'Untitled'}
        </Text>
        <Text style={[styles.author, { color: theme.colors.textSecondary }]} numberOfLines={1}>
          {author}
        </Text>
        {book.first_publish_year ? (
          <Text style={[styles.year, { color: theme.colors.textMuted }]}>
            {book.first_publish_year}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

export default memo(BookCard);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    margin: 6,
    shadowColor: '#2C221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  coverWrap: { position: 'relative' },
  cover: {
    width: '100%',
    aspectRatio: 0.68,
    borderRadius: 12,
  },
  coverLightBg: { backgroundColor: '#E8DCB9' },
  coverDarkBg: { backgroundColor: '#3A2F28' },
  coverPlaceholder: {
    width: '100%',
    aspectRatio: 0.68,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeActive: { backgroundColor: palette.terracotta600 },
  badgeInactive: { backgroundColor: 'rgba(250,247,242,0.9)' },
  info: { marginTop: 10 },
  title: { fontSize: 14, fontWeight: '700', lineHeight: 19, minHeight: 38 },
  author: { fontSize: 12, marginTop: 3 },
  year: { fontSize: 11, marginTop: 2 },
});
