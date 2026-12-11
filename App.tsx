import React, { useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store, RootState, AppDispatch } from './src/store/store';
import { restoreSession } from './src/features/auth/authSlice';
import { loadFavourites } from './src/features/favourites/favouritesSlice';
import { loadTheme } from './src/features/theme/themeSlice';
import AppNavigator from './src/navigation/AppNavigator';
import { useTheme } from './src/utils/useTheme';

function AppContent() {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const { isRestoring } = useSelector((state: RootState) => state.auth);
  const { loaded: favouritesLoaded } = useSelector((state: RootState) => state.favourites);
  const { loaded: themeLoaded } = useSelector((state: RootState) => state.theme);

  useEffect(() => {
    dispatch(restoreSession());
    dispatch(loadFavourites());
    dispatch(loadTheme());
  }, [dispatch]);

  if (isRestoring || !favouritesLoaded || !themeLoaded) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.colors.background }]}>
        <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
