import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';

interface TasbeehCounterProps {
  phraseAr: string;
  targetCount: number;
  initialCount?: number;
  onCountChange?: (newCount: number) => void;
  onTargetReached?: () => void;
}

export const TasbeehCounter: React.FC<TasbeehCounterProps> = ({
  phraseAr,
  targetCount,
  initialCount = 0,
  onCountChange,
  onTargetReached,
}) => {
  const { colors } = useTheme();
  const [count, setCount] = useState(initialCount);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleTap = async () => {
    const nextCount = count + 1;
    setCount(nextCount);

    // Subtle haptic pulse on click
    try {
      if (nextCount === targetCount) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        if (onTargetReached) onTargetReached();
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch {
      // Haptics fallback
    }

    if (onCountChange) onCountChange(nextCount);
  };

  const handleReset = async () => {
    setCount(0);
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    if (onCountChange) onCountChange(0);
  };

  const progressPercent = targetCount > 0 ? Math.min(100, Math.round((count / targetCount) * 100)) : 0;
  const isCompleted = count >= targetCount;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {/* Top Controls */}
      <View style={styles.topRow}>
        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: colors.surfaceElevated }]}
          onPress={handleReset}
          accessibilityLabel="إعادة ضبط العداد"
        >
          <Ionicons name="refresh-outline" size={18} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.targetBadge}>
          <Text style={[styles.targetBadgeText, { color: colors.textSecondary }]}>
            الهدف: {targetCount}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: colors.surfaceElevated }]}
          onPress={() => setSoundEnabled((prev) => !prev)}
          accessibilityLabel="تبديل الصوت"
        >
          <Ionicons
            name={soundEnabled ? 'volume-medium-outline' : 'volume-mute-outline'}
            size={18}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Phrase Header */}
      <Text style={[styles.phraseText, { color: colors.primary }]}>{phraseAr}</Text>

      {/* Giant Full-Card Tap Circle */}
      <TouchableOpacity
        style={[
          styles.giantTapCircle,
          {
            backgroundColor: isCompleted ? colors.badgeBackground : colors.surfaceElevated,
            borderColor: isCompleted ? colors.primary : colors.accent,
          },
        ]}
        onPress={handleTap}
        activeOpacity={0.8}
        accessibilityLabel="اضغط للتسبيح"
      >
        <Text style={[styles.countNumber, { color: colors.textPrimary }]}>{count}</Text>
        <Text style={[styles.tapPrompt, { color: colors.textSecondary }]}>
          {isCompleted ? 'تم إكمال الورد المبارك' : 'المس للشروع في الذكر'}
        </Text>

        <View style={[styles.progressBarBase, { backgroundColor: colors.borderLight }]}>
          <View
            style={[
              styles.progressBarFill,
              {
                backgroundColor: colors.primary,
                width: `${progressPercent}%`,
              },
            ]}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#1C261F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
  },
  smallBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  targetBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  phraseText: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginVertical: 10,
  },
  giantTapCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingHorizontal: 20,
  },
  countNumber: {
    fontSize: 54,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  tapPrompt: {
    fontSize: 12,
    marginTop: 4,
  },
  progressBarBase: {
    width: '70%',
    height: 4,
    borderRadius: 2,
    marginTop: 14,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
});
