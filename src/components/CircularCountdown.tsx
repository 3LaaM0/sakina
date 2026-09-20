import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { formatDurationHMS, PrayerTimeItem } from '../services/prayerCalculator';

interface CircularCountdownProps {
  nextPrayer: PrayerTimeItem;
  remainingSeconds: number;
  percentageElapsed: number; // 0 to 1
  onPlayAzanPreview?: () => void;
  isPlayingAzan?: boolean;
}

export const CircularCountdown: React.FC<CircularCountdownProps> = ({
  nextPrayer,
  remainingSeconds,
  percentageElapsed,
  onPlayAzanPreview,
  isPlayingAzan = false,
}) => {
  const { colors } = useTheme();
  const timeFormatted = formatDurationHMS(remainingSeconds);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.topInfoRow}>
        <View style={[styles.tagPill, { backgroundColor: colors.badgeBackground }]}>
          <Text style={[styles.tagPillText, { color: colors.primary }]}>الصلاة القادمة</Text>
        </View>
        <Text style={[styles.prayerTitle, { color: colors.primary }]}>{nextPrayer.nameAr}</Text>
      </View>

      <View style={styles.centerRingWrapper}>
        {/* Outer concentric serene border */}
        <View
          style={[
            styles.outerRing,
            {
              borderColor: colors.border,
              backgroundColor: colors.surfaceElevated,
            },
          ]}
        >
          {/* Inner timer circle */}
          <View style={[styles.innerRing, { borderColor: colors.accent }]}>
            <Text style={[styles.timeNumbers, { color: colors.textPrimary }]}>{timeFormatted}</Text>
            <Text style={[styles.timeLabel, { color: colors.textSecondary }]}>
              متبقي حتى موعد الأذان
            </Text>
            <Text style={[styles.scheduledTime, { color: colors.primary }]}>
              {nextPrayer.formattedTime}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.bottomBar}>
        {/* Simple visual progress indicator */}
        <View style={[styles.progressBarBackground, { backgroundColor: colors.borderLight }]}>
          <View
            style={[
              styles.progressBarFill,
              {
                backgroundColor: colors.primary,
                width: `${Math.round(percentageElapsed * 100)}%`,
              },
            ]}
          />
        </View>

        {onPlayAzanPreview && (
          <TouchableOpacity
            style={[styles.audioButton, { backgroundColor: isPlayingAzan ? colors.accent : colors.badgeBackground }]}
            onPress={onPlayAzanPreview}
            activeOpacity={0.8}
            accessibilityLabel="استماع للأذان"
          >
            <Ionicons
              name={isPlayingAzan ? 'volume-high' : 'volume-medium-outline'}
              size={16}
              color={colors.primary}
            />
            <Text style={[styles.audioButtonText, { color: colors.primary }]}>
              {isPlayingAzan ? 'إيقاف الأذان' : 'تجربة الأذان'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#1C261F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  topInfoRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  prayerTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  centerRingWrapper: {
    marginVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1,
  },
  innerRing: {
    width: 174,
    height: 174,
    borderRadius: 87,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderStyle: 'dashed',
  },
  timeNumbers: {
    fontSize: 30,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },
  timeLabel: {
    fontSize: 11,
    marginTop: 4,
  },
  scheduledTime: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 6,
  },
  bottomBar: {
    width: '100%',
    marginTop: 14,
    alignItems: 'center',
    gap: 10,
  },
  progressBarBackground: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  audioButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  audioButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
