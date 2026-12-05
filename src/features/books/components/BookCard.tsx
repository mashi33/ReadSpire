import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { lightTheme } from '../../../constants/theme';
import { palette } from '../../../constants/colors';
import { BookDoc } from '../booksTypes';

interface BookCardProps {
  book: BookDoc;
  onPress: () => void;
}

export default function BookCard({ book, onPress }: BookCardProps) {
  const theme = lightTheme;
  const author = book.author_name?.slice(0, 2).join(', ') || 'Unknown author';
  const coverUrl = book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
    : null;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.85}>
      {/* Cover */}
      <View style={styles.coverWrap}>
        {coverUrl ? (
          <Image source={{ uri: coverUrl }} style={styles.cover} resizeMode="cover" />
        ) : (
          <View style={[styles.coverPlaceholder, { backgroundColor: theme.colors.primaryLight }]}>
            <Icon name="book" size={34} color={theme.colors.primary} />
          </View>
        )}
        <View style={[styles.badge, { backgroundColor: palette.terracotta600 }]}>
          <Icon name="bookmark" size={11} color="#FFFFFF" />
        </View>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={2}>
          {book.title}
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
    backgroundColor: '#E8DCB9',
  },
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
  info: { marginTop: 10 },
  title: { fontSize: 14, fontWeight: '700', lineHeight: 19, minHeight: 38 },
  author: { fontSize: 12, marginTop: 3 },
  year: { fontSize: 11, marginTop: 2 },
});
