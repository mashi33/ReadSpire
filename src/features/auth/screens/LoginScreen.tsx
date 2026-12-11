import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../../../utils/useTheme';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../authSlice';
import { RootState, AppDispatch } from '../../../store/store';
import LoginForm from '../components/LoginForm';
import { LoginFormData } from '../authValidation';

export default function LoginScreen({ navigation }: any) {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const handleLogin = async (data: LoginFormData) => {
    const resultAction = await dispatch(
      loginUser({ username: data.username, password: data.password })
    );

    // On success, isAuthenticated = true → AppNavigator automatically navigates to Home
    if (!loginUser.fulfilled.match(resultAction)) {
      Alert.alert('Error', 'Login failed. Please try again.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          {/* Logo / Icon */}
          <View style={styles.logoWrap}>
            <Icon name="book-open" size={40} color={theme.colors.primary} />
            <Text style={[styles.logoText, { color: theme.colors.primary }]}>ReadSpire</Text>
          </View>

          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Welcome Back</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Sign in to continue your reading journey
          </Text>

          {/* Error Banner */}
          {error && (
            <View
              style={[styles.errorBanner, { backgroundColor: theme.colors.primaryLight }]}>
              <Text style={[styles.errorBannerText, { color: theme.colors.error }]}>
                ⚠️ {error}
              </Text>
            </View>
          )}

          <LoginForm onSubmit={handleLogin} isLoading={isLoading} />

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => navigation.navigate('Register')}>
            <Text style={[styles.switchText, { color: theme.colors.textSecondary }]}>
              Don't have an account?{' '}
              <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Register</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  logoWrap: { alignItems: 'center', marginBottom: 24 },

  logoText: { fontSize: 26, fontWeight: '800', letterSpacing: 0.5 },
  title: { fontSize: 26, fontWeight: '700', textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 15, textAlign: 'center', marginBottom: 24, lineHeight: 22 },
  errorBanner: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  errorBannerText: { fontSize: 13, fontWeight: '600' },
  switchButton: { marginTop: 24, alignItems: 'center' },
  switchText: { fontSize: 14 },
});
