import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { Header } from '../components/Header';
import { CircularCountdown } from '../components/CircularCountdown';
import { PrayerCard } from '../components/PrayerCard';
import {
  calculatePrayerTimes,
  DayPrayerSchedule,
  formatTime12H,
} from '../services/prayerCalculator';
import { getHijriDate } from '../services/hijriCalendar';
import { getUserSettings } from '../database/db';
import { audioPlayer } from '../services/audioPlayer';
import { schedulePrayerNotifications } from '../services/notifications';

interface HomeScreenProps {
  onNavigateTab: (tab: any) => void;
  onOpenSettings: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigateTab, onOpenSettings }) => {
  const { colors, toggleTheme } = useTheme();

  const [settings, setSettings] = useState(() => getUserSettings());
  const [schedule, setSchedule] = useState<DayPrayerSchedule>(() =>
    calculatePrayerTimes(settings.latitude, settings.longitude, settings.calculationMethod, settings.asrJuristic)
  );
  const [hijriDate, setHijriDate] = useState(() => getHijriDate());
  const [isPlayingAzan, setIsPlayingAzan] = useState(false);

  // Periodic 1-second interval to update remaining prayer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      const updatedSchedule = calculatePrayerTimes(
        settings.latitude,
        settings.longitude,
        settings.calculationMethod,
        settings.asrJuristic
      );
      setSchedule(updatedSchedule);
    }, 1000);

    return () => clearInterval(timer);
  }, [settings]);

  // Schedule notifications once on mount
  useEffect(() => {
    schedulePrayerNotifications(schedule, settings.preAzanReminderMinutes, settings.enablePreAzanAlert);
  }, [schedule, settings]);

  const handleToggleAzanPreview = async () => {
    if (isPlayingAzan) {
      await audioPlayer.stop();
      setIsPlayingAzan(false);
    } else {
      setIsPlayingAzan(true);
      await audioPlayer.playAzan(settings.selectedMuadhin, () => {
        setIsPlayingAzan(false);
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="سَكِينَة"
        cityName={settings.cityName}
        hijriDate={hijriDate}
        onOpenSettings={onOpenSettings}
        onToggleTheme={toggleTheme}
      />

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Dynamic Circular Countdown to Next Prayer */}
        <CircularCountdown
          nextPrayer={schedule.nextPrayer}
          remainingSeconds={schedule.remainingSecondsToNext}
          percentageElapsed={schedule.percentageElapsed}
          onPlayAzanPreview={handleToggleAzanPreview}
          isPlayingAzan={isPlayingAzan}
        />

        {/* Horizontal Prayers Timeline */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>مواقيت الصلاة اليوم</Text>
          <Text style={[styles.sectionSub, { color: colors.textSecondary }]}>
            {settings.calculationMethod === 'Egyptian' ? 'الهيئة المصرية للمساحة' : settings.calculationMethod}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.prayersScrollContent}
        >
          {schedule.prayers.map((prayer) => (
            <PrayerCard key={prayer.id} prayer={prayer} />
          ))}
        </ScrollView>

        {/* Qiyam & Imsak Cards */}
        <View style={styles.nightTimesRow}>
          <View style={[styles.nightTimeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="moon" size={18} color={colors.secondary} />
            <View style={styles.nightTimeInfo}>
              <Text style={[styles.nightTimeLabel, { color: colors.textSecondary }]}>قيام الليل (الثلث الأخير)</Text>
              <Text style={[styles.nightTimeValue, { color: colors.primary }]}>
                {formatTime12H(schedule.qiyam)}
              </Text>
            </View>
          </View>

          <View style={[styles.nightTimeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="sunny-outline" size={18} color={colors.accent} />
            <View style={styles.nightTimeInfo}>
              <Text style={[styles.nightTimeLabel, { color: colors.textSecondary }]}>الإمساك (قبل الفجر)</Text>
              <Text style={[styles.nightTimeValue, { color: colors.primary }]}>
                {formatTime12H(schedule.imsak)}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Hub Navigation Cards */}
        <View style={styles.quickHubGrid}>
          <TouchableOpacity
            style={[styles.hubCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => onNavigateTab('qibla')}
            activeOpacity={0.8}
          >
            <View style={[styles.hubIconCircle, { backgroundColor: colors.badgeBackground }]}>
              <Ionicons name="compass-outline" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.hubCardTitle, { color: colors.textPrimary }]}>بوصلة القبلة</Text>
            <Text style={[styles.hubCardSub, { color: colors.textSecondary }]}>توجيه دقيق للحرَم</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.hubCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => onNavigateTab('athkar')}
            activeOpacity={0.8}
          >
            <View style={[styles.hubIconCircle, { backgroundColor: colors.badgeBackground }]}>
              <Ionicons name="hand-left-outline" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.hubCardTitle, { color: colors.textPrimary }]}>حصن المسلم</Text>
            <Text style={[styles.hubCardSub, { color: colors.textSecondary }]}>أذكار الصباح والمساء</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.hubCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => onNavigateTab('quran')}
            activeOpacity={0.8}
          >
            <View style={[styles.hubIconCircle, { backgroundColor: colors.badgeBackground }]}>
              <Ionicons name="book-outline" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.hubCardTitle, { color: colors.textPrimary }]}>المصحف الشريف</Text>
            <Text style={[styles.hubCardSub, { color: colors.textSecondary }]}>قراءة وتفسير وتلاوة</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.hubCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => onNavigateTab('mutoon')}
            activeOpacity={0.8}
          >
            <View style={[styles.hubIconCircle, { backgroundColor: colors.badgeBackground }]}>
              <Ionicons name="library-outline" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.hubCardTitle, { color: colors.textPrimary }]}>متون طالب العلم</Text>
            <Text style={[styles.hubCardSub, { color: colors.textSecondary }]}>المستوى الأول والثاني</Text>
          </TouchableOpacity>
        </View>

        {/* Daily Verse Reflection Card */}
        <View
          style={[
            styles.reflectionCard,
            { backgroundColor: colors.surfaceElevated, borderColor: colors.accentMuted },
          ]}
        >
          <View style={styles.reflectionHeader}>
            <Ionicons name="sparkles" size={16} color={colors.accent} />
            <Text style={[styles.reflectionTitle, { color: colors.primary }]}>آية وسكينة</Text>
          </View>
          <Text style={[styles.reflectionAyah, { color: colors.textPrimary }]}>
            ﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾
          </Text>
          <Text style={[styles.reflectionSource, { color: colors.textSecondary }]}>
            [سورة الرعد: 28]
          </Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 20,
    marginTop: 14,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionSub: {
    fontSize: 12,
  },
  prayersScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  nightTimesRow: {
    flexDirection: 'row-reverse',
    paddingHorizontal: 16,
    gap: 10,
    marginTop: 14,
  },
  nightTimeCard: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  nightTimeInfo: {
    alignItems: 'flex-end',
  },
  nightTimeLabel: {
    fontSize: 11,
  },
  nightTimeValue: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  quickHubGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    marginTop: 18,
    gap: 10,
  },
  hubCard: {
    width: '48%',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'flex-end',
  },
  hubIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  hubCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  hubCardSub: {
    fontSize: 11,
  },
  reflectionCard: {
    marginHorizontal: 16,
    marginTop: 18,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
  },
  reflectionHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  reflectionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  reflectionAyah: {
    fontSize: 18,
    lineHeight: 34,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
    marginBottom: 8,
  },
  reflectionSource: {
    fontSize: 12,
  },
});
