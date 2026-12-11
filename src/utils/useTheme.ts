import { useSelector } from 'react-redux';
import { darkTheme, lightTheme } from '../constants/theme';
import { RootState } from '../store/store';

// Returns the active theme (light or dark) based on Redux state
export const useTheme = () => {
  const isDark = useSelector((state: RootState) => state.theme.isDark);
  return isDark ? darkTheme : lightTheme;
};
