export interface Surah {
  id: number;
  nameAr: string;
  nameEn: string;
  revelationPlace: 'مكية' | 'مدنية';
  totalVerses: number;
  startPage: number;
}

export interface Verse {
  id: number;
  surahId: number;
  verseNumber: number;
  textUthmani: string;
  textSimple: string; // Diacritic-free for instant fuzzy/exact search
  pageNumber: number;
  juzNumber: number;
  hizbQuarter: number;
  sajda: boolean;
}

export interface Tafseer {
  surahId: number;
  verseNumber: number;
  tafseerMuyassar: string;
  tafseerSaadi: string;
}

export interface Bookmark {
  id?: number;
  surahId: number;
  verseNumber: number;
  surahNameAr: string;
  pageNumber: number;
  colorTag: 'olive' | 'gold' | 'palm';
  note?: string;
  createdAt: string;
}

export interface AthkarCategory {
  id: string;
  titleAr: string;
  descriptionAr: string;
  iconName: string;
}

export interface AthkarItem {
  id: number;
  categoryId: string;
  textAr: string;
  targetCount: number;
  fadlAr?: string;
  sourceAr?: string;
}

export interface MutoonBook {
  id: string;
  titleAr: string;
  authorAr: string;
  level: 1 | 2;
  categoryAr: string;
  chaptersCount: number;
  descriptionAr: string;
}

export interface MutoonChapter {
  id: number;
  bookId: string;
  chapterTitleAr: string;
  orderIndex: number;
  contentVowelledAr: string;
}

export interface TasbeehPreset {
  id: string;
  textAr: string;
  targetCount: number;
  defaultTarget: number;
}

export interface TasbeehRecord {
  id?: number;
  presetId: string;
  textAr: string;
  count: number;
  date: string;
}

export interface DailyPrayerTracker {
  date: string; // YYYY-MM-DD
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  sunnahFajr: boolean;
  sunnahDhuhr: boolean;
  sunnahMaghrib: boolean;
  sunnahIsha: boolean;
  witr: boolean;
  duha: boolean;
  quranPagesRead: number;
}

export interface UserSettings {
  calculationMethod: string; // 'Egyptian', 'UmmAlQura', 'MWL', 'Karachi', 'ISNA'
  asrJuristic: 'Shafii' | 'Hanafi';
  latitude: number;
  longitude: number;
  cityName: string;
  highLatitudeRule: string;
  preAzanReminderMinutes: number;
  enablePreAzanAlert: boolean;
  enableAzanSound: boolean;
  selectedMuadhin: string;
  enableHaptics: boolean;
  quranFontSize: number;
  mutoonFontSize: number;
  activeTheme: 'light' | 'dark' | 'system';
}
