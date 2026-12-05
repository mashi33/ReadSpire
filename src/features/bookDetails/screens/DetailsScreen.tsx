import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { lightTheme } from '../../../constants/theme';
import { RootStackParamList } from '../../../navigation/types';

type DetailsRouteProp = RouteProp<RootStackParamList, 'BookDetails'>;

export default function DetailsScreen() {
  const theme = lightTheme;
  const route = useRoute<DetailsRouteProp>();
  const navigation = useNavigation();
  const { bookId, title } = route.params;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={[styles.backText, { color: theme.colors.primary }]}>← Back</Text>
        </TouchableOpacity>
        <Text
          style={[styles.headerTitle, { color: theme.colors.textPrimary }]}
          numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.backButton} />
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
          <Text style={styles.cardEmoji}>📖</Text>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>{title}</Text>
          <Text style={[styles.cardText, { color: theme.colors.textSecondary }]}>
            Book ID: {bookId}
          </Text>
          <Text style={[styles.comingSoon, { color: theme.colors.textMuted }]}>
            Full book details coming soon...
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backButton: { width: 60 },
  backText: { fontSize: 16, fontWeight: '700' },
  headerTitle: { fontSize: 17, fontWeight: '700', flex: 1, textAlign: 'center' },
  body: { padding: 20, flexGrow: 1 },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
  },
  cardEmoji: { fontSize: 48, marginBottom: 12 },
  cardTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  cardText: { fontSize: 14, marginBottom: 12 },
  comingSoon: { fontSize: 13, fontStyle: 'italic' },
});
