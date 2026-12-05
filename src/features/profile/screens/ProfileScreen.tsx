import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Switch,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { lightTheme } from '../../../constants/theme';
import { palette } from '../../../constants/colors';
import { logout } from '../../auth/authSlice';
import { RootState, AppDispatch } from '../../../store/store';
import { MainTabParamList } from '../../../navigation/types';

type ProfileNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Profile'>;

export default function ProfileScreen() {
  const theme = lightTheme;
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<ProfileNavigationProp>();
  const { user } = useSelector((state: RootState) => state.auth);

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [selectedTheme, setSelectedTheme] = useState<'light' | 'dark'>('light');

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.username || 'Reader';

  const handleSignOut = () => {
    dispatch(logout());
  };

  const goToFavourites = () => {
    navigation.navigate('Favourites');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Avatar / Header */}
        <View style={styles.headerSection}>
          {user?.image ? (
            <Image source={{ uri: user.image }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarFallback, { backgroundColor: theme.colors.primaryLight }]}>
              <Text style={styles.avatarFallbackText}>📖</Text>
            </View>
          )}

          <Text style={[styles.displayName, { color: theme.colors.textPrimary }]}>
            {displayName}
          </Text>
          <Text style={[styles.email, { color: theme.colors.textSecondary }]}>
            {user?.email || 'reader@readspire.app'}
          </Text>

          {/* Reading level / streak badge */}
          <View style={[styles.badge, { backgroundColor: theme.colors.primaryLight }]}>
            <Text style={[styles.badgeText, { color: theme.colors.primary }]}>
              🔥 7-Day Reading Streak · Avid Reader
            </Text>
          </View>
        </View>

        {/* Reading Statistics */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: 'rgba(255, 255, 255, 0.55)',
              borderColor: theme.colors.border,
            },
          ]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
            Reading Statistics
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>24</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Books Read
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>1.2k</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Pages Turned
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.colors.border }]} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>36h</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Reading Time
              </Text>
            </View>
          </View>
        </View>

        {/* Account & Preferences */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: 'rgba(255, 255, 255, 0.55)',
              borderColor: theme.colors.border,
            },
          ]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
            Account & Preferences
          </Text>

          {/* Reading theme selection */}
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
            Reading Theme
          </Text>
          <View style={styles.themeRow}>
            {(['light', 'dark'] as const).map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[
                  styles.themePill,
                  {
                    borderColor: theme.colors.border,
                    backgroundColor:
                      selectedTheme === mode
                        ? theme.colors.primary
                        : 'rgba(255, 255, 255, 0.6)',
                  },
                ]}
                onPress={() => setSelectedTheme(mode)}>
                <Text
                  style={[
                    styles.themePillText,
                    {
                      color:
                        selectedTheme === mode ? '#FFFFFF' : theme.colors.textPrimary,
                    },
                  ]}>
                  {mode === 'light' ? '☀️ Light' : '🌙 Dark'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Notifications toggle */}
          <View style={styles.preferenceRow}>
            <Text style={[styles.preferenceLabel, { color: theme.colors.textPrimary }]}>
              🔔 Reading Reminders
            </Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: theme.colors.border, true: theme.colors.primaryLight }}
              thumbColor={notificationsEnabled ? theme.colors.primary : theme.colors.textMuted}
            />
          </View>

          {/* Saved favorites shortcut */}
          <TouchableOpacity
            style={[styles.preferenceRow, styles.favouritesRow]}
            onPress={goToFavourites}
            activeOpacity={0.7}>
            <Text style={[styles.preferenceLabel, { color: theme.colors.textPrimary }]}>
              ❤️ Saved Favorites
            </Text>
            <Text style={{ color: theme.colors.primary, fontSize: 18 }}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          style={[styles.signOutButton, { borderColor: theme.colors.error }]}
          onPress={handleSignOut}
          activeOpacity={0.8}>
          <Text style={[styles.signOutText, { color: theme.colors.error }]}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 32 },

  // Header
  headerSection: { alignItems: 'center', marginBottom: 24 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: palette.terracotta600,
    marginBottom: 14,
  },
  avatarFallback: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: palette.terracotta600,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarFallbackText: { fontSize: 40 },
  displayName: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  email: { fontSize: 14, marginBottom: 12 },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  badgeText: { fontSize: 13, fontWeight: '700' },

  // Cards (glassmorphic)
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 18,
    shadowColor: '#2C221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', marginBottom: 16 },

  // Stats
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: palette.terracotta600,
    marginBottom: 4,
  },
  statLabel: { fontSize: 12, fontWeight: '500' },
  statDivider: { width: 1, height: 36 },

  // Preferences
  sectionLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  themeRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  themePill: {
    flex: 1,
    borderWidth: 1.3,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  themePillText: { fontSize: 14, fontWeight: '600' },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(216, 185, 159, 0.4)',
  },
  favouritesRow: { marginTop: 4 },
  preferenceLabel: { fontSize: 15, fontWeight: '500' },

  // Sign out
  signOutButton: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  signOutText: { fontSize: 16, fontWeight: '700' },
});
