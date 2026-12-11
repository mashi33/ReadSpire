import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../../utils/useTheme';

interface WelcomeScreenProps {
  navigation: any;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  navigation,
}) => {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();

  const isSmallScreen = height < 700;

  // Navigate to Register Screen
  const handleGetStarted = () => {
    navigation.navigate('Register');
  };

  // Navigate to Login Screen
  const handleSignIn = () => {
    navigation.navigate('Login');
  };

  return (
    <View style={[styles.rootContainer, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.backgroundWrapper}>
        <Image
          source={require('../../../assets/images/background.jpeg')}
          style={[StyleSheet.absoluteFill, styles.backgroundImage]}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />

        {/* Soft warm overlay */}
        <View
          style={[
            StyleSheet.absoluteFill,
            theme.isDark ? styles.softOverlayDark : styles.softOverlayLight,
          ]}
        />

        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* Main Welcome Card */}
            <View
              style={[
                styles.welcomeCard,
                isSmallScreen ? styles.welcomeCardCompact : styles.welcomeCardRegular,
                theme.isDark ? styles.welcomeCardDark : styles.welcomeCardLight,
                { width: Math.min(width - 40, 430) },
              ]}
            >
              {/* Brand Logo — same Feather book-open icon used across the app */}
              <View style={styles.logoContainer}>
                <Icon name="book-open" size={44} color={theme.colors.primary} />

                {/* App Name */}
                <Text style={[styles.brandTitle, { color: theme.colors.textPrimary }]}>
                  Read
                  <Text style={{ color: theme.colors.primary }}>Spire</Text>
                </Text>

                {/* Brand Tagline */}
                <Text style={[styles.brandTagline, { color: theme.colors.textPrimary }]}>
                  Read · Relax · Rise
                </Text>
              </View>

              {/* Decorative Divider */}
              <View style={styles.dividerContainer}>
                <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
                <Icon
                  name="star"
                  size={10}
                  color={theme.colors.primary}
                  style={styles.dividerStar}
                />
                <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
              </View>

              {/* Welcome Heading */}
              <Text style={[styles.welcomeHeading, { color: theme.colors.textPrimary }]}>
                Find your peace{' \n'}in every page...
              </Text>

              {/* Welcome Description */}
              <Text style={[styles.welcomeDescription, { color: theme.colors.textPrimary }]}>
                Unwind with timeless books, discover beautiful stories,
                and enjoy a peaceful reading experience.
              </Text>

              {/* Primary Button */}
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: theme.colors.primary }]}
                activeOpacity={0.85}
                onPress={handleGetStarted}
                accessibilityRole="button"
                accessibilityLabel="Get Started"
              >
                <Text style={styles.primaryButtonText}>Get Started</Text>

                <Icon
                  name="arrow-right"
                  size={20}
                  color="#FFFFFF"
                  style={styles.arrowIcon}
                />
              </TouchableOpacity>

              {/* Secondary Button */}
              <TouchableOpacity
                style={[
                  styles.secondaryButton,
                  theme.isDark ? styles.secondaryButtonDark : styles.secondaryButtonLight,
                  { borderColor: theme.colors.primary },
                ]}
                activeOpacity={0.8}
                onPress={handleSignIn}
                accessibilityRole="button"
                accessibilityLabel="Sign In"
              >
                <Icon
                  name="user"
                  size={18}
                  color={theme.colors.primary}
                  style={styles.userIcon}
                />

                <Text style={[styles.secondaryButtonText, { color: theme.colors.textPrimary }]}>
                  Sign In
                </Text>
              </TouchableOpacity>

              {/* Bottom Welcome Text */}
              <Text style={[styles.footerText, { color: theme.colors.textPrimary }]}>
                A little peace in every page.
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>

        {/* Cover the original concept label at the bottom of the image */}
        <View
          style={[styles.bottomImageMask, { backgroundColor: theme.colors.background }]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  rootContainer: { flex: 1 },

  backgroundWrapper: { flex: 1 },

  backgroundImage: {
    width: '100%',
    height: '100%',
  },

  softOverlayDark: { backgroundColor: 'rgba(28, 22, 20, 0.35)' },
  softOverlayLight: { backgroundColor: 'rgba(250, 247, 242, 0.12)' },

  safeArea: { flex: 1 },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },

  // Main translucent welcome card
  welcomeCard: {
    alignItems: 'center',
    alignSelf: 'center',

    borderRadius: 28,
    borderWidth: 1.2,

    paddingHorizontal: 24,

    shadowColor: '#2C221E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 8,
  },
  welcomeCardCompact: { paddingVertical: 20 },
  welcomeCardRegular: { paddingVertical: 26 },
  welcomeCardDark: {
    backgroundColor: 'rgba(38, 32, 29, 0.72)',
    borderColor: 'rgba(217, 119, 6, 0.4)',
  },
  welcomeCardLight: {
    backgroundColor: 'rgba(255, 253, 249, 0.45)',
    borderColor: 'rgba(194, 109, 61, 0.35)',
  },

  // Logo section
  logoContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },

  brandTitle: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1.2,
    textAlign: 'center',
    marginTop: 10,
  },

  brandTagline: {
    marginTop: 3,
    fontSize: 15,
    fontWeight: '500',
    fontStyle: 'italic',
    letterSpacing: 1.1,
  },

  // Decorative divider
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '75%',
    marginVertical: 17,
  },

  dividerLine: { flex: 1, height: 1 },

  dividerStar: { marginHorizontal: 13 },

  // Main heading
  welcomeHeading: {
    fontSize: 25,
    lineHeight: 33,
    fontWeight: '600',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 12,
  },

  // Description
  welcomeDescription: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '400',
    textAlign: 'center',
    paddingHorizontal: 3,
    marginBottom: 25,
  },

  // Primary button
  primaryButton: {
    width: '100%',
    minHeight: 54,

    borderRadius: 17,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    position: 'relative',

    shadowColor: '#2C221E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 5,
  },

  primaryButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },

  arrowIcon: { position: 'absolute', right: 18 },

  // Secondary button
  secondaryButton: {
    width: '100%',
    minHeight: 51,

    marginTop: 13,

    borderRadius: 17,
    borderWidth: 1.3,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonDark: { backgroundColor: 'rgba(38, 32, 29, 0.6)' },
  secondaryButtonLight: { backgroundColor: 'rgba(255, 253, 249, 0.65)' },

  userIcon: { marginRight: 9 },

  secondaryButtonText: { fontSize: 16, fontWeight: '600' },

  // Footer
  footerText: {
    marginTop: 20,
    fontSize: 11,
    fontStyle: 'italic',
    letterSpacing: 0.6,
  },

  // Hide the baked-in concept label from the supplied image
  bottomImageMask: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    width: 260,
    height: 22,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    opacity: 0.95,
  },
});

export default WelcomeScreen;
