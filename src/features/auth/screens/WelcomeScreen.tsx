
import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ImageBackground,
  TouchableOpacity,
  StatusBar,
  useWindowDimensions,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

// Warm Paper & Sepia Color Theme
const COLORS = {
  background: '#FAF7F2',
  primary: '#C26D3D',
  text: '#2C221E',
  secondary: '#70584B',
  border: '#D8B99F',
  white: '#FFFDF9',
};

interface WelcomeScreenProps {
  navigation: any;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  navigation,
}) => {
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
    <View style={styles.rootContainer}>
      <StatusBar barStyle="dark-content" />

      <ImageBackground
        source={require('../../../assets/images/welcome-bg.jpg')}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {/* Soft warm overlay */}
        <View style={styles.softOverlay} />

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
                {
                  width: Math.min(width - 40, 430),
                  paddingVertical: isSmallScreen ? 20 : 26,
                },
              ]}
            >
              {/* Brand Logo */}
              <View style={styles.logoContainer}>

                {/* Book Logo */}
                <View style={styles.bookLogo}>
                  <Text style={styles.logoStar}>✦</Text>

                  <View style={styles.bookPages}>
                    <View style={styles.leftPage} />
                    <View style={styles.rightPage} />
                  </View>

                  <View style={styles.bookSpine} />
                </View>

                {/* App Name */}
                <Text style={styles.brandTitle}>
                  Read
                  <Text style={styles.brandHighlight}>Spire</Text>
                </Text>

                {/* Brand Tagline */}
                <Text style={styles.brandTagline}>
                  Read · Relax · Rise
                </Text>
              </View>

              {/* Decorative Divider */}
              <View style={styles.dividerContainer}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerStar}>✦</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Welcome Heading */}
              <Text style={styles.welcomeHeading}>
                Find your peace{' \n'}in every page...
              </Text>

              {/* Welcome Description */}
              <Text style={styles.welcomeDescription}>
                Unwind with timeless books, discover beautiful stories,
                and enjoy a peaceful reading experience.
              </Text>

              {/* Primary Button */}
              <TouchableOpacity
                style={styles.primaryButton}
                activeOpacity={0.85}
                onPress={handleGetStarted}
                accessibilityRole="button"
                accessibilityLabel="Get Started"
              >
                <Text style={styles.primaryButtonText}>
                  Get Started
                </Text>

                <View style={styles.arrowCircle}>
                  <Text style={styles.arrowText}>→</Text>
                </View>
              </TouchableOpacity>

              {/* Secondary Button */}
              <TouchableOpacity
                style={styles.secondaryButton}
                activeOpacity={0.8}
                onPress={handleSignIn}
                accessibilityRole="button"
                accessibilityLabel="Sign In"
              >
                <Text style={styles.userIcon}>♙</Text>

                <Text style={styles.secondaryButtonText}>
                  Sign In
                </Text>
              </TouchableOpacity>

              {/* Bottom Welcome Text */}
              <Text style={styles.footerText}>
                A little peace in every page.
              </Text>

            </View>
          </ScrollView>
        </SafeAreaView>

        {/* Cover the original concept label at the bottom of the image */}
        <View style={styles.bottomImageMask} />
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({

  rootContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },

  softOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(250, 247, 242, 0.12)',
  },

  safeArea: {
    flex: 1,
  },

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

    backgroundColor: 'rgba(250, 247, 242, 0.16)',

    borderRadius: 28,
    borderWidth: 1.2,
    borderColor: 'rgba(194, 109, 61, 0.35)',

    paddingHorizontal: 24,

    shadowColor: '#2C221E',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 8,
  },

  // Logo section
  logoContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },

  bookLogo: {
    width: 58,
    height: 43,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 5,
  },

  logoStar: {
    position: 'absolute',
    top: -2,
    fontSize: 20,
    color: COLORS.primary,
  },

  bookPages: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    width: 48,
    height: 24,
  },

  leftPage: {
    width: 23,
    height: 17,
    borderWidth: 1.8,
    borderColor: COLORS.text,
    borderRightWidth: 0,
    borderTopLeftRadius: 18,
    borderBottomWidth: 2.5,
    transform: [{ rotate: '-9deg' }],
  },

  rightPage: {
    width: 23,
    height: 17,
    borderWidth: 1.8,
    borderColor: COLORS.text,
    borderLeftWidth: 0,
    borderTopRightRadius: 18,
    borderBottomWidth: 2.5,
    transform: [{ rotate: '9deg' }],
  },

  bookSpine: {
    position: 'absolute',
    bottom: 0,
    width: 2,
    height: 19,
    backgroundColor: COLORS.primary,
  },

  brandTitle: {
    fontSize: 38,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -1.2,
    textAlign: 'center',
  },

  brandHighlight: {
    color: COLORS.primary,
  },

  brandTagline: {
    marginTop: 3,
    fontSize: 15,
    fontWeight: '500',
    fontStyle: 'italic',
    color: COLORS.secondary,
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

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  dividerStar: {
    fontSize: 18,
    color: COLORS.primary,
    marginHorizontal: 13,
  },

  // Main heading
  welcomeHeading: {
    fontSize: 25,
    lineHeight: 33,
    fontWeight: '600',
    fontStyle: 'italic',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 12,
  },

  // Description
  welcomeDescription: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '400',
    color: COLORS.secondary,
    textAlign: 'center',
    paddingHorizontal: 3,
    marginBottom: 25,
  },

  // Primary button
  primaryButton: {
    width: '100%',
    minHeight: 54,

    backgroundColor: COLORS.primary,

    borderRadius: 17,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    position: 'relative',

    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 5,
  },

  primaryButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.4,
  },

  arrowCircle: {
    position: 'absolute',
    right: 9,

    width: 35,
    height: 35,
    borderRadius: 18,

    backgroundColor: COLORS.white,

    alignItems: 'center',
    justifyContent: 'center',
  },

  arrowText: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: -2,
  },

  // Secondary button
  secondaryButton: {
    width: '100%',
    minHeight: 51,

    marginTop: 13,

    borderRadius: 17,
    borderWidth: 1.3,
    borderColor: COLORS.primary,

    backgroundColor: 'rgba(255, 253, 249, 0.65)',

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  userIcon: {
    fontSize: 21,
    color: COLORS.text,
    marginRight: 9,
  },

  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },

  // Footer
  footerText: {
    marginTop: 20,
    fontSize: 11,
    fontStyle: 'italic',
    color: COLORS.secondary,
    letterSpacing: 0.6,
  },

  // Hide the baked-in concept label from the supplied image
  bottomImageMask: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    width: 260,
    height: 22,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    opacity: 0.95,
  },
});

export default WelcomeScreen;
