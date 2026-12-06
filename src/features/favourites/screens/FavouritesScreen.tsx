import React from 'react';
import {
  View,
  Text,
  Image,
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
import { lightTheme } from '../../../constants/theme';
import { palette } from '../../../constants/colors';
import { RootState, AppDispatch } from '../../../store/store';
import { RootStackParamList, MainTabParamList } from '../../../navigation/types';
import { toggleFavourite, FavouriteBook } from '../favouritesSlice';
import EmptyState from '../../../components/EmptyState';

type FavouritesNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Favourites'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export default function FavouritesScreen() {
  const theme = lightTheme;
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<FavouritesNavigationProp>();
  const { items } = useSelector((state: RootState) => state.favourites);

  const handleRemove = (book: FavouriteBook) => {
    dispatch(toggleFavourite(book));
  };

  const renderItem = ({ item }: { item: FavouriteBook }) => {
    const coverUrl = item.cover_i
      ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`
      : null;
    return (
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
        ]}
        onPress={() => navigation.navigate('BookDetails', { bookId: item.key })}
        activeOpacity={0.85}>
        {coverUrl ? (
          <Image source={{ uri: coverUrl }} style={styles.cover} resizeMode="cover" />
        ) : (
          <View
            style={[styles.coverPlaceholder, { backgroundColor: theme.colors.primaryLight }]}>
            <Icon name="book" size={26} color={theme.colors.primary} />
          </View>
        )}
        <View style={styles.info}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={[styles.author, { color: theme.colors.textSecondary }]} numberOfLines={1}>
            {item.author_name?.join(', ') || 'Unknown author'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.removeButton, { borderColor: theme.colors.error }]}
          onPress={() => handleRemove(item)}
          activeOpacity={0.8}>
          <Icon name="trash-2" size={16} color={theme.colors.error} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <Icon name="heart" size={20} color={palette.terracotta600} />
        <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
          My Favourites
        </Text>
        <Text style={[styles.count, { color: theme.colors.textMuted }]}>{items.length}</Text>
      </View>

      {items.length === 0 ? (
        <EmptyState
          icon="❤️"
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
  count: { fontSize: 14, fontWeight: '600' },
  listContent: { padding: 16, paddingBottom: 24 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  cover: { width: 52, height: 72, borderRadius: 8, backgroundColor: '#E8DCB9' },
  coverPlaceholder: {
    width: 52,
    height: 72,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, marginLeft: 14, justifyContent: 'center' },
  title: { fontSize: 14, fontWeight: '700', lineHeight: 19, marginBottom: 4 },
  author: { fontSize: 12 },
  removeButton: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 8,
    marginLeft: 10,
  },
});
