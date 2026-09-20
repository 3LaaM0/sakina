import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { PrayerTimeItem } from '../services/prayerCalculator';

interface PrayerCardProps {
  prayer: PrayerTimeItem;
}

const getPrayerIcon = (id: string): keyof typeof Ionicons.glyphMap => {
  switch (id) {
    case 'fajr':
      return 'partly-sunny-outline';
    case 'sunrise':
      return 'sunny-outline';
    case 'dhuhr':
      return 'sunny';
    case 'asr':
      return 'cloudy-outline';
    case 'maghrib':
      return 'cloud-done-outline';
    case 'isha':
    default:
      return 'moon-outline';
  }
};

export const PrayerCard: React.FC<PrayerCardProps> = ({ prayer }) => {
  const { colors } = useTheme();
  const icon = getPrayerIcon(prayer.id);

  const isNext = prayer.isNext;
  const isPassed = prayer.isPassed;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isNext ? colors.primary : colors.surface,
          borderColor: isNext ? colors.accent : colors.border,
        },
      ]}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={20}
          color={isNext ? colors.accentLight : isPassed ? colors.textMuted : colors.primary}
        />
        {isNext && <View style={[styles.activeDot, { backgroundColor: colors.accent }]} />}
      </View>

      <Text
        style={[
          styles.prayerName,
          {
            color: isNext ? '#FFFFFF' : isPassed ? colors.textMuted : colors.textPrimary,
            fontWeight: isNext ? '700' : '500',
          },
        ]}
      >
        {prayer.nameAr}
      </Text>

      <Text
        style={[
          styles.prayerTime,
          {
            color: isNext ? colors.accentLight : isPassed ? colors.textMuted : colors.textSecondary,
            fontWeight: isNext ? '700' : '600',
          },
        ]}
      >
        {prayer.formattedTime}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 80,
    borderWidth: 1,
    marginHorizontal: 4,
    elevation: 2,
    shadowColor: '#1C261F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 6,
  },
  activeDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  prayerName: {
    fontSize: 14,
    marginBottom: 4,
  },
  prayerTime: {
    fontSize: 12,
  },
});
