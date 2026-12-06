import React, { useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store, RootState, AppDispatch } from './src/store/store';
import { restoreSession } from './src/features/auth/authSlice';
import { loadFavourites } from './src/features/favourites/favouritesSlice';
import { lightTheme } from './src/constants/theme';
import AppNavigator from './src/navigation/AppNavigator';

function AppContent() {
  const dispatch = useDispatch<AppDispatch>();
  const { isRestoring } = useSelector((state: RootState) => state.auth);
  const { loaded: favouritesLoaded } = useSelector((state: RootState) => state.favourites);

  useEffect(() => {
    dispatch(restoreSession());
    dispatch(loadFavourites());
  }, [dispatch]);

  if (isRestoring || !favouritesLoaded) {
    return (
      <View style={[styles.loading, { backgroundColor: lightTheme.colors.background }]}>
        <ActivityIndicator size="large" color={lightTheme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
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
