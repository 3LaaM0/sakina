import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { HijriDateInfo } from '../services/hijriCalendar';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  hijriDate?: HijriDateInfo;
  cityName?: string;
  onOpenSettings?: () => void;
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'سَكِينَة',
  subtitle,
  hijriDate,
  cityName,
  onOpenSettings,
  onToggleTheme,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
      <View style={styles.topRow}>
        <View style={styles.actionsGroup}>
          {onToggleTheme && (
            <TouchableOpacity
              style={[styles.iconButton, { backgroundColor: colors.surface }]}
              onPress={onToggleTheme}
              accessibilityLabel="تبديل المظهر"
            >
              <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={20}
                color={colors.primary}
              />
            </TouchableOpacity>
          )}

          {onOpenSettings && (
            <TouchableOpacity
              style={[styles.iconButton, { backgroundColor: colors.surface }]}
              onPress={onOpenSettings}
              accessibilityLabel="الإعدادات"
            >
              <Ionicons name="settings-outline" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.titleGroup}>
          <Text style={[styles.brandTitle, { color: colors.primary }]}>{title}</Text>
          {cityName && (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={13} color={colors.textSecondary} />
              <Text style={[styles.locationText, { color: colors.textSecondary }]}>{cityName}</Text>
            </View>
          )}
        </View>
      </View>

      {hijriDate && (
        <View style={styles.metaRow}>
          <Text style={[styles.hijriText, { color: colors.textPrimary }]}>
            {hijriDate.formattedAr}
          </Text>

          {hijriDate.isFastingRecommended && (
            <View style={[styles.fastingBadge, { backgroundColor: colors.badgeBackground }]}>
              <Ionicons name="leaf-outline" size={13} color={colors.primary} />
              <Text style={[styles.fastingBadgeText, { color: colors.badgeText }]}>
                {hijriDate.fastingReasonAr || 'صيام سنة'}
              </Text>
            </View>
          )}
        </View>
      )}

      {subtitle && (
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 12 : 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionsGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleGroup: {
    alignItems: 'flex-end',
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
    letterSpacing: 0.5,
  },
  locationRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  locationText: {
    fontSize: 12,
  },
  metaRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  hijriText: {
    fontSize: 13,
    fontWeight: '600',
  },
  fastingBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  fastingBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'right',
    marginTop: 6,
  },
});
