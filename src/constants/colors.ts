export const palette = {
  // Primary Warm Sepia & Terracotta Tones
  amber50: '#FDF8F5',
  amber100: '#FCEFE8',
  amber500: '#D97706',
  terracotta600: '#C26D3D',
  terracotta700: '#A85A2F',

  // Neutral Cream & Espresso Grays (Light Mode - Warm Paper)
  white: '#FFFFFF',
  parchment50: '#FAF7F2',
  parchment100: '#F3ECE1',
  parchment200: '#E8DCB9',
  espresso400: '#8C7A70',
  espresso600: '#594B43',
  espresso800: '#3D322C',
  espresso900: '#2C221E',

  // Dark Mode Surfaces (Deep Sepia / Night Library)
  darkBg: '#1C1614',
  darkSurface: '#26201D',
  darkBorder: '#3D322C',

  // Semantic Colors
  emerald500: '#10B981',
  amberAlert: '#D97706',
  rose500: '#EF4444',
};

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceHighlight: string;
  primary: string;
  primaryLight: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  cardShadow: string;
}

export const lightColors: ThemeColors = {
  background: palette.parchment50,      // #FAF7F2 (Cream Parchment)
  surface: palette.white,
  surfaceHighlight: palette.parchment100,
  primary: palette.terracotta600,       // #C26D3D (Terracotta Amber)
  primaryLight: palette.amber100,
  textPrimary: palette.espresso900,     // #2C221E (Espresso Brown)
  textSecondary: palette.espresso600,
  textMuted: palette.espresso400,
  border: palette.parchment200,
  success: palette.emerald500,
  warning: palette.amberAlert,
  error: palette.rose500,
  cardShadow: '#2C221E',
};

export const darkColors: ThemeColors = {
  background: palette.darkBg,
  surface: palette.darkSurface,
  surfaceHighlight: '#302824',
  primary: palette.amber500,
  primaryLight: 'rgba(217, 119, 6, 0.15)',
  textPrimary: palette.parchment50,
  textSecondary: palette.espresso400,
  textMuted: '#6B5B52',
  border: palette.darkBorder,
  success: palette.emerald500,
  warning: palette.amberAlert,
  error: palette.rose500,
  cardShadow: '#000000',
};