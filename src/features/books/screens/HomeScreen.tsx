import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { lightTheme } from '../../../constants/theme';
import { logout } from '../../auth/authSlice';
import { RootState, AppDispatch } from '../../../store/store';

export default function HomeScreen() {
  const theme = lightTheme;
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.username || 'Reader';

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <View style={styles.brandRow}>
          <Text style={styles.brandEmoji}>📖</Text>
          <Text style={[styles.brandText, { color: theme.colors.textPrimary }]}>ReadSpire</Text>
        </View>

        <View style={styles.userRow}>
          {user?.image ? (
            <Image source={{ uri: user.image }} style={styles.avatar} />
          ) : (
            <View
              style={[styles.avatarFallback, { backgroundColor: theme.colors.primaryLight }]}>
              <Text style={styles.avatarFallbackText}>👤</Text>
            </View>
          )}
          <Text
            style={[styles.userName, { color: theme.colors.textPrimary }]}
            numberOfLines={1}>
            {displayName}
          </Text>
          <TouchableOpacity
            style={[styles.logoutButton, { borderColor: theme.colors.border }]}
            onPress={handleLogout}
            activeOpacity={0.7}>
            <Text style={styles.logoutText}>🚪</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Body */}
      <ScrollView contentContainerStyle={styles.body}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}>
          <Text style={styles.cardEmoji}>✨</Text>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
            Welcome back, {user?.firstName || 'Reader'}!
          </Text>
          <Text style={[styles.cardText, { color: theme.colors.textSecondary }]}>
            You are signed in as @{user?.username}
            {user?.email ? ` (${user.email})` : ''}
          </Text>
          <Text style={[styles.comingSoon, { color: theme.colors.textMuted }]}>
            📚 Book search and discovery coming soon...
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  brandEmoji: { fontSize: 24, marginRight: 8 },
  brandText: { fontSize: 20, fontWeight: '800', letterSpacing: 0.5 },
  userRow: { flexDirection: 'row', alignItems: 'center', maxWidth: '55%' },
  avatar: { width: 34, height: 34, borderRadius: 17 },
  avatarFallback: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: { fontSize: 16 },
  userName: { fontSize: 14, fontWeight: '600', marginLeft: 8, flexShrink: 1 },
  logoutButton: {
    marginLeft: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  logoutText: { fontSize: 15 },
  body: { padding: 20, flexGrow: 1 },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
  },
  cardEmoji: { fontSize: 48, marginBottom: 12 },
  cardTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  cardText: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 16 },
  comingSoon: { fontSize: 13, fontStyle: 'italic' },
});
