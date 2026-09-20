import {
  Coordinates,
  CalculationMethod,
  CalculationParameters,
  PrayerTimes,
  SunnahTimes,
  Madhab,
  HighLatitudeRule,
} from 'adhan';

export interface PrayerTimeItem {
  id: string;
  nameAr: string;
  nameEn: string;
  time: Date;
  formattedTime: string;
  isPassed: boolean;
  isNext: boolean;
}

export interface DayPrayerSchedule {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  imsak: Date;       // 10 minutes before Fajr
  qiyam: Date;       // Last third of the night
  middleOfTheNight: Date;
  prayers: PrayerTimeItem[];
  nextPrayer: PrayerTimeItem;
  remainingSecondsToNext: number;
  percentageElapsed: number; // 0 to 1
}

export interface OfflineCity {
  id: string;
  nameAr: string;
  nameEn: string;
  countryAr: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export const OFFLINE_CITIES: OfflineCity[] = [
  { id: 'cairo', nameAr: 'القاهرة', nameEn: 'Cairo', countryAr: 'مصر', latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo' },
  { id: 'alexandria', nameAr: 'الإسكندرية', nameEn: 'Alexandria', countryAr: 'مصر', latitude: 31.2001, longitude: 29.9187, timezone: 'Africa/Cairo' },
  { id: 'giza', nameAr: 'الجيزة', nameEn: 'Giza', countryAr: 'مصر', latitude: 30.0131, longitude: 31.2089, timezone: 'Africa/Cairo' },
  { id: 'aswan', nameAr: 'أسوان', nameEn: 'Aswan', countryAr: 'مصر', latitude: 24.0889, longitude: 32.8998, timezone: 'Africa/Cairo' },
  { id: 'luxor', nameAr: 'الأقصر', nameEn: 'Luxor', countryAr: 'مصر', latitude: 25.6872, longitude: 32.6396, timezone: 'Africa/Cairo' },
  { id: 'mansoura', nameAr: 'المنصورة', nameEn: 'Mansoura', countryAr: 'مصر', latitude: 31.0409, longitude: 31.3785, timezone: 'Africa/Cairo' },
  { id: 'tanta', nameAr: 'طنطا', nameEn: 'Tanta', countryAr: 'مصر', latitude: 30.7865, longitude: 31.0004, timezone: 'Africa/Cairo' },
  { id: 'port_said', nameAr: 'بورسعيد', nameEn: 'Port Said', countryAr: 'مصر', latitude: 31.2653, longitude: 32.3019, timezone: 'Africa/Cairo' },
  { id: 'suez', nameAr: 'السويس', nameEn: 'Suez', countryAr: 'مصر', latitude: 29.9668, longitude: 32.5498, timezone: 'Africa/Cairo' },
  { id: 'ismailia', nameAr: 'الإسماعيلية', nameEn: 'Ismailia', countryAr: 'مصر', latitude: 30.5965, longitude: 32.2715, timezone: 'Africa/Cairo' },
  { id: 'makkah', nameAr: 'مكة المكرمة', nameEn: 'Makkah', countryAr: 'السعودية', latitude: 21.4225, longitude: 39.8262, timezone: 'Asia/Riyadh' },
  { id: 'madinah', nameAr: 'المدينة المنورة', nameEn: 'Madinah', countryAr: 'السعودية', latitude: 24.5247, longitude: 39.5692, timezone: 'Asia/Riyadh' },
  { id: 'riyadh', nameAr: 'الرياض', nameEn: 'Riyadh', countryAr: 'السعودية', latitude: 24.7136, longitude: 46.6753, timezone: 'Asia/Riyadh' },
  { id: 'jeddah', nameAr: 'جدة', nameEn: 'Jeddah', countryAr: 'السعودية', latitude: 21.4858, longitude: 39.1925, timezone: 'Asia/Riyadh' },
  { id: 'jerusalem', nameAr: 'القدس الشريف', nameEn: 'Jerusalem', countryAr: 'فلسطين', latitude: 31.7683, longitude: 35.2137, timezone: 'Asia/Jerusalem' },
  { id: 'gaza', nameAr: 'غزة', nameEn: 'Gaza', countryAr: 'فلسطين', latitude: 31.5017, longitude: 34.4668, timezone: 'Asia/Gaza' },
  { id: 'amman', nameAr: 'عَمّان', nameEn: 'Amman', countryAr: 'الأردن', latitude: 31.9454, longitude: 35.9284, timezone: 'Asia/Amman' },
  { id: 'damascus', nameAr: 'دمشق', nameEn: 'Damascus', countryAr: 'سوريا', latitude: 33.5138, longitude: 36.2765, timezone: 'Asia/Damascus' },
  { id: 'beirut', nameAr: 'بيروت', nameEn: 'Beirut', countryAr: 'لبنان', latitude: 33.8938, longitude: 35.5018, timezone: 'Asia/Beirut' },
  { id: 'baghdad', nameAr: 'بغداد', nameEn: 'Baghdad', countryAr: 'العراق', latitude: 33.3152, longitude: 44.3661, timezone: 'Asia/Baghdad' },
  { id: 'kuwait', nameAr: 'الكويت', nameEn: 'Kuwait City', countryAr: 'الكويت', latitude: 29.3759, longitude: 47.9774, timezone: 'Asia/Kuwait' },
  { id: 'doha', nameAr: 'الدوحة', nameEn: 'Doha', countryAr: 'قطر', latitude: 25.2854, longitude: 51.5310, timezone: 'Asia/Qatar' },
  { id: 'dubai', nameAr: 'دبي', nameEn: 'Dubai', countryAr: 'الإمارات', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai' },
  { id: 'abu_dhabi', nameAr: 'أبو ظبي', nameEn: 'Abu Dhabi', countryAr: 'الإمارات', latitude: 24.4539, longitude: 54.3773, timezone: 'Asia/Dubai' },
  { id: 'muscat', nameAr: 'مسقط', nameEn: 'Muscat', countryAr: 'عُمان', latitude: 23.5880, longitude: 58.3829, timezone: 'Asia/Muscat' },
  { id: 'manama', nameAr: 'المنامة', nameEn: 'Manama', countryAr: 'البحرين', latitude: 26.2285, longitude: 50.5860, timezone: 'Asia/Bahrain' },
  { id: 'sanaa', nameAr: 'صنعاء', nameEn: 'Sanaa', countryAr: 'اليمن', latitude: 15.3694, longitude: 44.1910, timezone: 'Asia/Aden' },
  { id: 'tripoli', nameAr: 'طرابلس', nameEn: 'Tripoli', countryAr: 'ليبيا', latitude: 32.8872, longitude: 13.1913, timezone: 'Africa/Tripoli' },
  { id: 'tunis', nameAr: 'تونس', nameEn: 'Tunis', countryAr: 'تونس', latitude: 36.8065, longitude: 10.1815, timezone: 'Africa/Tunis' },
  { id: 'algiers', nameAr: 'الجزائر', nameEn: 'Algiers', countryAr: 'الجزائر', latitude: 36.7538, longitude: 3.0588, timezone: 'Africa/Algiers' },
  { id: 'rabat', nameAr: 'الرباط', nameEn: 'Rabat', countryAr: 'المغرب', latitude: 34.0209, longitude: -6.8416, timezone: 'Africa/Casablanca' },
  { id: 'khartoum', nameAr: 'الخرطوم', nameEn: 'Khartoum', countryAr: 'السودان', latitude: 15.5007, longitude: 32.5599, timezone: 'Africa/Khartoum' },
  { id: 'istanbul', nameAr: 'إسطنبول', nameEn: 'Istanbul', countryAr: 'تركيا', latitude: 41.0082, longitude: 28.9784, timezone: 'Europe/Istanbul' },
];

export const formatTime12H = (date: Date): string => {
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const period = hours24 >= 12 ? 'م' : 'ص';
  const hours12 = hours24 % 12 || 12;
  const minutesStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `${hours12}:${minutesStr} ${period}`;
};

export const formatDurationHMS = (totalSeconds: number): string => {
  if (totalSeconds <= 0) return '00:00:00';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  const hh = h < 10 ? `0${h}` : `${h}`;
  const mm = m < 10 ? `0${m}` : `${m}`;
  const ss = s < 10 ? `0${s}` : `${s}`;
  return `${hh}:${mm}:${ss}`;
};

export const calculatePrayerTimes = (
  latitude: number,
  longitude: number,
  methodName: string = 'Egyptian',
  asrJuristic: 'Shafii' | 'Hanafi' = 'Shafii',
  date: Date = new Date()
): DayPrayerSchedule => {
  const coordinates = new Coordinates(latitude, longitude);

  let params: CalculationParameters;
  switch (methodName) {
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'MWL':
      params = CalculationMethod.MuslimWorldLeague();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'ISNA':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'Egyptian':
    default:
      params = CalculationMethod.Egyptian(); // الهيئة المصرية العامة للمساحة
      break;
  }

  if (asrJuristic === 'Hanafi') {
    params.madhab = Madhab.Hanafi;
  } else {
    params.madhab = Madhab.Shafi;
  }

  params.highLatitudeRule = HighLatitudeRule.MiddleOfTheNight;

  const prayerTimes = new PrayerTimes(coordinates, date, params);
  const sunnahTimes = new SunnahTimes(prayerTimes);

  // Imsak: 10 minutes prior to Fajr
  const imsakDate = new Date(prayerTimes.fajr.getTime() - 10 * 60 * 1000);
  // Qiyam: Last third of the night
  const qiyamDate = sunnahTimes.lastThirdOfTheNight;
  const middleOfTheNightDate = sunnahTimes.middleOfTheNight;

  const now = new Date();

  const rawPrayers = [
    { id: 'fajr', nameAr: 'الفَجْر', nameEn: 'Fajr', time: prayerTimes.fajr },
    { id: 'sunrise', nameAr: 'الشُّرُوق', nameEn: 'Sunrise', time: prayerTimes.sunrise },
    { id: 'dhuhr', nameAr: 'الظُّهْر', nameEn: 'Dhuhr', time: prayerTimes.dhuhr },
    { id: 'asr', nameAr: 'العَصْر', nameEn: 'Asr', time: prayerTimes.asr },
    { id: 'maghrib', nameAr: 'المَغْرِب', nameEn: 'Maghrib', time: prayerTimes.maghrib },
    { id: 'isha', nameAr: 'العِشَاء', nameEn: 'Isha', time: prayerTimes.isha },
  ];

  // Determine next prayer
  let nextIndex = -1;
  for (let i = 0; i < rawPrayers.length; i++) {
    if (now.getTime() < rawPrayers[i].time.getTime()) {
      nextIndex = i;
      break;
    }
  }

  // If all prayers passed today, next is tomorrow's Fajr
  let nextPrayerItem: PrayerTimeItem;
  let remainingSec = 0;
  let prevPrayerTime: Date;

  if (nextIndex === -1) {
    // Tomorrow's Fajr
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
    nextPrayerItem = {
      id: 'fajr',
      nameAr: 'الفَجْر (غداً)',
      nameEn: 'Fajr (Tomorrow)',
      time: tomorrowTimes.fajr,
      formattedTime: formatTime12H(tomorrowTimes.fajr),
      isPassed: false,
      isNext: true,
    };
    remainingSec = Math.max(0, Math.floor((tomorrowTimes.fajr.getTime() - now.getTime()) / 1000));
    prevPrayerTime = prayerTimes.isha;
  } else {
    const p = rawPrayers[nextIndex];
    nextPrayerItem = {
      id: p.id,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      time: p.time,
      formattedTime: formatTime12H(p.time),
      isPassed: false,
      isNext: true,
    };
    remainingSec = Math.max(0, Math.floor((p.time.getTime() - now.getTime()) / 1000));
    prevPrayerTime = nextIndex > 0 ? rawPrayers[nextIndex - 1].time : imsakDate;
  }

  // Calculate percentage elapsed between previous prayer and next prayer
  const totalWindowMs = nextPrayerItem.time.getTime() - prevPrayerTime.getTime();
  const elapsedMs = now.getTime() - prevPrayerTime.getTime();
  const percentageElapsed = totalWindowMs > 0 ? Math.min(1, Math.max(0, elapsedMs / totalWindowMs)) : 0;

  const prayerItems: PrayerTimeItem[] = rawPrayers.map((p, idx) => ({
    id: p.id,
    nameAr: p.nameAr,
    nameEn: p.nameEn,
    time: p.time,
    formattedTime: formatTime12H(p.time),
    isPassed: now.getTime() >= p.time.getTime(),
    isNext: idx === nextIndex,
  }));

  return {
    fajr: prayerTimes.fajr,
    sunrise: prayerTimes.sunrise,
    dhuhr: prayerTimes.dhuhr,
    asr: prayerTimes.asr,
    maghrib: prayerTimes.maghrib,
    isha: prayerTimes.isha,
    imsak: imsakDate,
    qiyam: qiyamDate,
    middleOfTheNight: middleOfTheNightDate,
    prayers: prayerItems,
    nextPrayer: nextPrayerItem,
    remainingSecondsToNext: remainingSec,
    percentageElapsed,
  };
};
