import React from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../../utils/useTheme';
import { palette } from '../../../constants/colors';
import { AppTheme } from '../../../constants/theme';
import { RootState, AppDispatch } from '../../../store/store';
import { RootStackParamList, MainTabParamList } from '../../../navigation/types';
import { toggleFavourite, FavouriteBook } from '../favouritesSlice';
import { getBookCoverUrl } from '../../books/searchUtils';
import EmptyState from '../../../components/EmptyState';

type FavouritesNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Favourites'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface FavouriteCardProps {
  item: FavouriteBook;
  theme: AppTheme;
  onPress: () => void;
  onRemove: () => void;
}

function FavouriteCard({ item, theme, onPress, onRemove }: FavouriteCardProps) {
  const coverUrl = getBookCoverUrl(item.cover_i, 'M');

  return (
    <Pressable
      style={[
        styles.card,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
      ]}
      onPress={onPress}>
      {coverUrl ? (
        <Image
          source={{ uri: coverUrl }}
          style={[styles.cover, theme.isDark ? styles.coverDarkBg : styles.coverLightBg]}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[styles.coverPlaceholder, { backgroundColor: theme.colors.primaryLight }]}>
          <Icon name="book" size={34} color={theme.colors.primary} />
        </View>
      )}
      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.author, { color: theme.colors.textSecondary }]} numberOfLines={1}>
          {item.author_name?.join(', ') || 'Unknown author'}
        </Text>
        {item.first_publish_year ? (
          <Text style={[styles.year, { color: theme.colors.textMuted }]}>
            {item.first_publish_year}
          </Text>
        ) : null}
      </View>
      <TouchableOpacity
        style={[
          styles.removeButton,
          {
            backgroundColor: `${theme.colors.error}14`,
            borderColor: `${theme.colors.error}55`,
          },
        ]}
        onPress={onRemove}
        activeOpacity={0.75}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Icon name="trash-2" size={16} color={theme.colors.error} />
      </TouchableOpacity>
    </Pressable>
  );
}

export default function FavouritesScreen() {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<FavouritesNavigationProp>();
  const { items } = useSelector((state: RootState) => state.favourites);

  const handleRemove = (book: FavouriteBook) => {
    dispatch(toggleFavourite(book));
  };

  const renderItem = ({ item }: { item: FavouriteBook }) => (
    <FavouriteCard
      item={item}
      theme={theme}
      onPress={() => navigation.navigate('BookDetails', { bookId: item.key })}
      onRemove={() => handleRemove(item)}
    />
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <Icon name="heart" size={20} color={palette.terracotta600} />
        <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
          My Favourites
        </Text>
        <View
          style={[
            styles.countBadge,
            { backgroundColor: theme.colors.primaryLight },
          ]}>
          <Text style={[styles.count, { color: theme.colors.primary }]}>{items.length}</Text>
        </View>
      </View>

      {items.length === 0 ? (
        <EmptyState
          icon="heart"
          title="No favorite books saved yet"
          message="Explore and save your reads!"
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.key}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 8,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', flex: 1 },
  countBadge: {
    borderRadius: 12,
    minWidth: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  count: { fontSize: 13, fontWeight: '700' },
  listContent: { padding: 16, paddingBottom: 24 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
  },
  cover: {
    width: 96,
    height: 128,
    borderRadius: 10,
    overflow: 'hidden',
  },
  coverLightBg: { backgroundColor: '#E8DCB9' },
  coverDarkBg: { backgroundColor: '#3A2F28' },
  coverPlaceholder: {
    width: 96,
    height: 128,
    borderRadius: 10,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, marginLeft: 18, justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '700', lineHeight: 22, marginBottom: 5 },
  author: { fontSize: 13, marginTop: 2 },
  year: { fontSize: 12, marginTop: 3 },
  removeButton: {
    minWidth: 38,
    minHeight: 38,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
});
