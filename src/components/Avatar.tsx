import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../utils/useTheme';
import { palette } from '../constants/colors';

interface AvatarProps {
  uri?: string;
  size?: number;
}

export default function Avatar({ uri, size = 40 }: AvatarProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: palette.terracotta600,
          backgroundColor: uri ? 'transparent' : theme.colors.primaryLight,
        },
      ]}>
      {uri ? (
        <Image source={{ uri }} style={styles.image} resizeMode="cover" />
      ) : (
        <Icon name="user" size={size * 0.45} color={theme.colors.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
});
