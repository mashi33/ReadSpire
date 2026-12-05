import React from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { lightTheme } from '../../../constants/theme';
import { palette } from '../../../constants/colors';
import { BookCategory } from '../booksTypes';

interface FilterChipsProps {
  categories: BookCategory[];
  activeId: string;
  onSelect: (id: string) => void;
}

export default function FilterChips({ categories, activeId, onSelect }: FilterChipsProps) {
  const theme = lightTheme;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
      {categories.map((cat) => {
        const isActive = activeId === cat.id;
        return (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.chip,
              {
                backgroundColor: isActive ? palette.terracotta600 : theme.colors.surface,
                borderColor: isActive ? palette.terracotta600 : theme.colors.border,
              },
            ]}
            onPress={() => onSelect(cat.id)}
            activeOpacity={0.8}>
            <Text
              style={[
                styles.chipText,
                { color: isActive ? '#FFFFFF' : theme.colors.textPrimary },
              ]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 10, paddingRight: 8 },
  chip: {
    borderWidth: 1.3,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
});
