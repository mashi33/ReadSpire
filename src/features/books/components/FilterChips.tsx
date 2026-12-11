import React, { memo } from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../../utils/useTheme';
import { palette } from '../../../constants/colors';
import { BookCategory } from '../booksTypes';

interface FilterChipsProps {
  categories: BookCategory[];
  activeId: string;
  onSelect: (id: string) => void;
}

function FilterChips({ categories, activeId, onSelect }: FilterChipsProps) {
  const theme = useTheme();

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
                isActive ? styles.chipTextActive : { color: theme.colors.textPrimary },
              ]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export default memo(FilterChips);

const styles = StyleSheet.create({
  row: { gap: 10, paddingRight: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.3,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: palette.white },
});
