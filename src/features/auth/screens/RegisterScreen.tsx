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
import { registerUser } from '../authSlice';
import { RootState, AppDispatch } from '../../../store/store';
import RegisterForm from '../components/RegisterForm';
import { RegisterFormData } from '../authValidation';

export default function RegisterScreen({ navigation }: any) {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error } = useSelector((state: RootState) => state.auth);

  const handleRegister = async (data: RegisterFormData) => {
    const resultAction = await dispatch(
      registerUser({ firstName: data.name, email: data.email, password: data.password })
    );

    if (registerUser.fulfilled.match(resultAction)) {
      Alert.alert('Success!', 'Account created successfully. You can now sign in.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') }
      ]);
    } else {
      Alert.alert('Error', 'Registration failed. Please try again.');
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
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <View style={styles.backContent}>
              <Icon name="arrow-left" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.backText, { color: theme.colors.textSecondary }]}>Back</Text>
            </View>
          </TouchableOpacity>

          {/* Logo / Icon */}
          <View style={styles.logoWrap}>
            <Icon name="book-open" size={36} color={theme.colors.primary} />
            <Text style={[styles.logoText, { color: theme.colors.primary }]}>Join ReadSpire</Text>
          </View>

          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Create Account</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Start your immersive reading journey today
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

          <RegisterForm onSubmit={handleRegister} isLoading={isLoading} />

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.switchText, { color: theme.colors.textSecondary }]}>
              Already have an account?{' '}
              <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Sign In</Text>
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
  backButton: { position: 'absolute', top: 8, left: 16, padding: 8 },
  backContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 15, fontWeight: '600' },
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
