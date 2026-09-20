import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { DayPrayerSchedule, formatTime12H } from './prayerCalculator';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const requestNotificationPermissions = async (): Promise<boolean> => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('prayer_azan_channel', {
      name: 'أذان الصلوات المفروضة',
      description: 'إشعارات مواقيت الصلاة والأذان وتنبيهات الذكر',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#234E38',
      sound: 'default',
    });
  }

  return true;
};

export const schedulePrayerNotifications = async (
  schedule: DayPrayerSchedule,
  preReminderMinutes = 15,
  enablePreReminder = true
): Promise<void> => {
  // Cancel previous scheduled notifications to avoid duplicates
  await Notifications.cancelAllScheduledNotificationsAsync();

  const now = new Date();

  for (const prayer of schedule.prayers) {
    if (prayer.id === 'sunrise') continue; // Sunrise is not a prayer call

    const prayerTime = prayer.time;

    // 1. Pre-Azan Gentle Reminder
    if (enablePreReminder && preReminderMinutes > 0) {
      const preTime = new Date(prayerTime.getTime() - preReminderMinutes * 60 * 1000);
      if (preTime.getTime() > now.getTime()) {
        const secondsUntilPre = Math.floor((preTime.getTime() - now.getTime()) / 1000);
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `اقتربت صلاة ${prayer.nameAr}`,
            body: `تبقى ${preReminderMinutes} دقيقة على موعد أذان ${prayer.nameAr} (${prayer.formattedTime}). تهيأ للوضوء والسكينة.`,
            sound: true,
            data: { prayerId: prayer.id, type: 'pre_azan' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: secondsUntilPre,
          },
        });
      }
    }

    // 2. Azan Notification
    if (prayerTime.getTime() > now.getTime()) {
      const secondsUntilAzan = Math.floor((prayerTime.getTime() - now.getTime()) / 1000);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `حان الآن موعد أذان ${prayer.nameAr}`,
          body: `الله أكبر، الله أكبر. حان الآن وقت صلاة ${prayer.nameAr} في مدينتك. الصلاة خير من النوم.`,
          sound: true,
          data: { prayerId: prayer.id, type: 'azan' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: secondsUntilAzan,
        },
      });
    }
  }
};
