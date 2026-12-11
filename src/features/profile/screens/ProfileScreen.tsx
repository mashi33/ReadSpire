import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../utils/useTheme';
import { toggleDarkMode } from '../../theme/themeSlice';
import { palette } from '../../../constants/colors';
import { logout } from '../../auth/authSlice';
import { RootState, AppDispatch } from '../../../store/store';
import { MainTabParamList } from '../../../navigation/types';

type ProfileNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Profile'>;

export default function ProfileScreen() {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<ProfileNavigationProp>();
  const { user } = useSelector((state: RootState) => state.auth);
  const isDark = useSelector((state: RootState) => state.theme.isDark);
  const favouritesCount = useSelector(
    (state: RootState) => state.favourites.items.length
  );

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.username || 'Reader';

  const handleSignOut = () => {
    dispatch(logout());
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Header */}
        <View style={styles.hero}>
          <View style={styles.heroTopRow}>
            <View style={styles.brandPill}>
              <Icon name="book-open" size={15} color={theme.colors.primary} />
              <Text style={[styles.brandPillText, { color: theme.colors.primary }]}>
                ReadSpire
              </Text>
            </View>
            <View
              style={[
                styles.memberBadge,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
              ]}>
              <Icon name="award" size={12} color={theme.colors.primary} />
              <Text style={[styles.memberText, { color: theme.colors.textSecondary }]}>
                Member
              </Text>
            </View>
          </View>
          <Text style={[styles.pageTitle, { color: theme.colors.textPrimary }]}>Profile</Text>
          <Text style={[styles.pageSubtitle, { color: theme.colors.textSecondary }]}>
            Your reading sanctuary
          </Text>
        </View>

        {/* User Profile Card */}
        <View
          style={[
            styles.card,
            styles.profileCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}>
          <View style={styles.profileInfo}>
              <Text
                style={[styles.displayName, { color: theme.colors.textPrimary }]}
                numberOfLines={1}>
                {displayName}
              </Text>
              <Text
                style={[styles.email, { color: theme.colors.textSecondary }]}
                numberOfLines={1}>
                {user?.email || 'reader@readspire.app'}
              </Text>
              <View style={[styles.roleBadge, { borderColor: theme.colors.border }]}>
                <Icon name="book-open" size={12} color={theme.colors.primary} />
                <Text style={[styles.roleText, { color: theme.colors.textSecondary }]}>
                  Book Reader
                </Text>
              </View>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Icon name="book" size={14} color={theme.colors.textMuted} />
              <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
                {user?.username ? `@${user.username}` : 'Reader'}
              </Text>
            </View>
            <View style={[styles.metaDot, { backgroundColor: theme.colors.border }]} />
            <View style={styles.metaItem}>
              <Icon name="heart" size={14} color={theme.colors.textMuted} />
              <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
                Book lover
              </Text>
            </View>
          </View>
        </View>

        {/* Saved Favourites Summary Card */}
        <TouchableOpacity
          style={[
            styles.card,
            styles.favouritesCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}
          onPress={() => navigation.navigate('Favourites')}
          activeOpacity={0.8}>
          <View
            style={[
              styles.favouritesIconWrap,
              { backgroundColor: theme.colors.primaryLight },
            ]}>
            <Icon name="bookmark" size={20} color={theme.colors.primary} />
          </View>
          <View style={styles.favouritesInfo}>
            <Text style={[styles.favouritesCount, { color: theme.colors.textPrimary }]}>
              {favouritesCount}
            </Text>
            <Text style={[styles.favouritesLabel, { color: theme.colors.textSecondary }]}>
              Saved Favourites
            </Text>
          </View>
          <View
            style={[styles.chevronWrap, { backgroundColor: theme.colors.surfaceHighlight }]}>
            <Icon name="chevron-right" size={18} color={theme.colors.primary} />
          </View>
        </TouchableOpacity>

        {/* Preferences */}
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Mode
        </Text>
        <View
          style={[
            styles.card,
            styles.prefCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          ]}>
          <View style={styles.prefRow}>
            <View style={styles.prefLabelRow}>
              <View
                style={[
                  styles.prefIconWrap,
                  { backgroundColor: theme.isDark ? 'rgba(217,119,6,0.15)' : theme.colors.primaryLight },
                ]}>
                <Icon
                  name={isDark ? 'moon' : 'sun'}
                  size={16}
                  color={theme.colors.primary}
                />
              </View>
              <View>
                <Text style={[styles.prefLabel, { color: theme.colors.textPrimary }]}>
                  {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                </Text>
                <Text style={[styles.prefHint, { color: theme.colors.textMuted }]}>
                  {isDark ? 'Dark mode is on' : 'Light mode is on'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={() => {
                dispatch(toggleDarkMode());
              }}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.primary,
              }}
              thumbColor="#FFFFFF"
              style={styles.prefSwitch}
            />
          </View>
        </View>

        {/* Log Out */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: palette.terracotta600 }]}
          onPress={handleSignOut}
          activeOpacity={0.85}>
          <Icon name="log-out" size={18} color="#FFFFFF" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={[styles.footerNote, { color: theme.colors.textMuted }]}>
          ReadSpire · Crafted for quiet reading
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 36 },

  // Hero header
  hero: { marginBottom: 22 },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(194,109,61,0.3)',
    backgroundColor: 'rgba(194,109,61,0.08)',
  },
  brandPillText: { fontSize: 14, fontWeight: '800', letterSpacing: 0.3 },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  memberText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase' },
  pageTitle: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5, marginBottom: 3 },
  pageSubtitle: { fontSize: 14, fontStyle: 'italic' },

  // Cards
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#2C221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },

  // Profile card
  profileCard: { paddingBottom: 14 },
  profileInfo: { flex: 1, justifyContent: 'center' },
  displayName: { fontSize: 19, fontWeight: '800', marginBottom: 3 },
  email: { fontSize: 13, marginBottom: 10 },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  roleText: { fontSize: 12, fontWeight: '700' },
  divider: { height: 1, marginTop: 16, marginBottom: 12, opacity: 0.6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 12, fontWeight: '600' },
  metaDot: { width: 4, height: 4, borderRadius: 2 },

  // Favourites card
  favouritesCard: { flexDirection: 'row', alignItems: 'center' },
  favouritesIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favouritesInfo: { flex: 1, marginLeft: 14 },
  favouritesCount: { fontSize: 22, fontWeight: '800' },
  favouritesLabel: { fontSize: 13, fontWeight: '500', marginTop: 1 },
  chevronWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Preferences
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10, marginTop: 6 },
  prefCard: { paddingVertical: 6 },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: 6,
  },
  prefLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  prefIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefLabel: { fontSize: 15, fontWeight: '600' },
  prefHint: { fontSize: 11, marginTop: 1 },
  prefSwitch: { transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }] },

  // Log out
  logoutButton: {
    minHeight: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  logoutText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },

  footerNote: { textAlign: 'center', fontSize: 11, fontStyle: 'italic', marginTop: 22 },
});
