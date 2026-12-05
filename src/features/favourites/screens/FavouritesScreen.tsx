import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { lightTheme } from '../../../constants/theme';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store/store';

export default function FavouritesScreen() {
  const theme = lightTheme;
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <Text style={styles.brandEmoji}>📖</Text>
        <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
          Favourites
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}>
          <Text style={styles.cardEmoji}>❤️</Text>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
            No favourites yet
          </Text>
          <Text style={[styles.cardText, { color: theme.colors.textSecondary }]}>
            Books you favourite will appear here, {user?.firstName || 'Reader'}.
          </Text>
        </View>
      </ScrollView>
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
  },
  brandEmoji: { fontSize: 24, marginRight: 8 },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  body: { padding: 20, flexGrow: 1 },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
  },
  cardEmoji: { fontSize: 48, marginBottom: 12 },
  cardTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  cardText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
