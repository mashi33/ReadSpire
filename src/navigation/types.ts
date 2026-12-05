import { NavigatorScreenParams } from '@react-navigation/native';

// Auth flow screens (shown before login)
export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
};

// Bottom tab screens (shown after login)
export type MainTabParamList = {
  Home: undefined;
  Favourites: undefined;
  Profile: undefined;
};

// Root stack — switches between Auth and Main based on auth state
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  BookDetails: { bookId: string; title: string };
};
