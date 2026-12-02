import React from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { lightTheme } from './src/constants/theme';

export default function App() {
  const theme = lightTheme; // Warm Paper & Sepia Theme Active

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar
        barStyle="dark-content"
      />
      
      <View style={styles.content}>
        {/* Header Badge */}
        <View
          style={[
            styles.badge,
            { backgroundColor: theme.colors.primaryLight },
          ]}>
          <Text style={[styles.badgeText, { color: theme.colors.primary }]}>
            ✨ ReadSpire Sepia Theme Active
          </Text>
        </View>

        {/* Main Title */}
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Welcome to ReadSpire
        </Text>

        {/* Subtitle */}
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Warm paper and sepia color tokens are successfully applied! Your cozy reading space is ready.
        </Text>

        {/* Test Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              shadowColor: theme.colors.cardShadow,
            },
          ]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
            📚 Cozy Reading Environment
          </Text>
          <Text style={[styles.cardText, { color: theme.colors.textSecondary }]}>
            Cream parchment background and terracotta accent colors are loaded correctly from constants.
          </Text>

          {/* Action Button */}
          <TouchableOpacity
            style={[
              styles.button,
              { backgroundColor: theme.colors.primary },
            ]}
            onPress={() => console.log('Button pressed!')}>
            <Text style={styles.buttonText}>Test Primary Button</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  card: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});