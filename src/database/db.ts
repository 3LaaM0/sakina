import * as SQLite from 'expo-sqlite';
import {
  Surah,
  Verse,
  Tafseer,
  Bookmark,
  AthkarCategory,
  AthkarItem,
  TasbeehPreset,
  TasbeehRecord,
  MutoonBook,
  MutoonChapter,
  DailyPrayerTracker,
  UserSettings,
} from './types';
import { surahsSeed, versesSeed, tafseerSeed, normalizeArabicText } from './seedData/quranData';
import { athkarCategoriesSeed, athkarItemsSeed, tasbeehPresetsSeed } from './seedData/athkarData';
import { mutoonBooksSeed, mutoonChaptersSeed } from './seedData/mutoonData';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export const getDb = (): SQLite.SQLiteDatabase => {
  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync('sakina.db');
  }
  return dbInstance;
};

export const initDatabase = async (): Promise<void> => {
  const db = getDb();

  // Create tables using execSync
  db.execSync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS surahs (
      id INTEGER PRIMARY KEY,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      revelation_place TEXT NOT NULL,
      total_verses INTEGER NOT NULL,
      start_page INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS verses (
      id INTEGER PRIMARY KEY,
      surah_id INTEGER NOT NULL,
      verse_number INTEGER NOT NULL,
      text_uthmani TEXT NOT NULL,
      text_simple TEXT NOT NULL,
      page_number INTEGER NOT NULL,
      juz_number INTEGER NOT NULL,
      hizb_quarter INTEGER NOT NULL,
      sajda INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (surah_id) REFERENCES surahs (id)
    );

    CREATE TABLE IF NOT EXISTS tafseer (
      surah_id INTEGER NOT NULL,
      verse_number INTEGER NOT NULL,
      tafseer_muyassar TEXT NOT NULL,
      tafseer_saadi TEXT NOT NULL,
      PRIMARY KEY (surah_id, verse_number)
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      surah_id INTEGER NOT NULL,
      verse_number INTEGER NOT NULL,
      surah_name_ar TEXT NOT NULL,
      page_number INTEGER NOT NULL,
      color_tag TEXT NOT NULL DEFAULT 'olive',
      note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS athkar_categories (
      id TEXT PRIMARY KEY,
      title_ar TEXT NOT NULL,
      description_ar TEXT NOT NULL,
      icon_name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS athkar_items (
      id INTEGER PRIMARY KEY,
      category_id TEXT NOT NULL,
      text_ar TEXT NOT NULL,
      target_count INTEGER NOT NULL,
      fadl_ar TEXT,
      source_ar TEXT,
      FOREIGN KEY (category_id) REFERENCES athkar_categories (id)
    );

    CREATE TABLE IF NOT EXISTS tasbeeh_presets (
      id TEXT PRIMARY KEY,
      text_ar TEXT NOT NULL,
      target_count INTEGER NOT NULL,
      default_target INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS tasbeeh_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      preset_id TEXT NOT NULL,
      text_ar TEXT NOT NULL,
      count INTEGER NOT NULL,
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mutoon_books (
      id TEXT PRIMARY KEY,
      title_ar TEXT NOT NULL,
      author_ar TEXT NOT NULL,
      level INTEGER NOT NULL,
      category_ar TEXT NOT NULL,
      chapters_count INTEGER NOT NULL,
      description_ar TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mutoon_chapters (
      id INTEGER PRIMARY KEY,
      book_id TEXT NOT NULL,
      chapter_title_ar TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      content_vowelled_ar TEXT NOT NULL,
      FOREIGN KEY (book_id) REFERENCES mutoon_books (id)
    );

    CREATE TABLE IF NOT EXISTS worship_tracker (
      date TEXT PRIMARY KEY,
      fajr INTEGER NOT NULL DEFAULT 0,
      dhuhr INTEGER NOT NULL DEFAULT 0,
      asr INTEGER NOT NULL DEFAULT 0,
      maghrib INTEGER NOT NULL DEFAULT 0,
      isha INTEGER NOT NULL DEFAULT 0,
      sunnah_fajr INTEGER NOT NULL DEFAULT 0,
      sunnah_dhuhr INTEGER NOT NULL DEFAULT 0,
      sunnah_maghrib INTEGER NOT NULL DEFAULT 0,
      sunnah_isha INTEGER NOT NULL DEFAULT 0,
      witr INTEGER NOT NULL DEFAULT 0,
      duha INTEGER NOT NULL DEFAULT 0,
      quran_pages_read INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_verses_surah ON verses(surah_id, verse_number);
    CREATE INDEX IF NOT EXISTS idx_verses_page ON verses(page_number);
    CREATE INDEX IF NOT EXISTS idx_verses_simple ON verses(text_simple);
    CREATE INDEX IF NOT EXISTS idx_athkar_cat ON athkar_items(category_id);
    CREATE INDEX IF NOT EXISTS idx_mutoon_book ON mutoon_chapters(book_id);
  `);

  // Check if seeding is required
  const surahCountRow = db.getFirstSync<{ count: number }>('SELECT COUNT(*) as count FROM surahs');
  if (!surahCountRow || surahCountRow.count === 0) {
    seedAllData(db);
  }
};

const seedAllData = (db: SQLite.SQLiteDatabase): void => {
  // Seed Surahs
  const insertSurah = db.prepareSync(
    'INSERT OR REPLACE INTO surahs (id, name_ar, name_en, revelation_place, total_verses, start_page) VALUES ($id, $name_ar, $name_en, $revelation_place, $total_verses, $start_page)'
  );
  try {
    for (const s of surahsSeed) {
      insertSurah.executeSync({
        $id: s.id,
        $name_ar: s.nameAr,
        $name_en: s.nameEn,
        $revelation_place: s.revelationPlace,
        $total_verses: s.totalVerses,
        $start_page: s.startPage,
      });
    }
  } finally {
    insertSurah.finalizeSync();
  }

  // Seed Verses
  const insertVerse = db.prepareSync(
    'INSERT OR REPLACE INTO verses (id, surah_id, verse_number, text_uthmani, text_simple, page_number, juz_number, hizb_quarter, sajda) VALUES ($id, $surah_id, $verse_number, $text_uthmani, $text_simple, $page_number, $juz_number, $hizb_quarter, $sajda)'
  );
  try {
    for (const v of versesSeed) {
      insertVerse.executeSync({
        $id: v.id,
        $surah_id: v.surahId,
        $verse_number: v.verseNumber,
        $text_uthmani: v.textUthmani,
        $text_simple: v.textSimple,
        $page_number: v.pageNumber,
        $juz_number: v.juzNumber,
        $hizb_quarter: v.hizbQuarter,
        $sajda: v.sajda ? 1 : 0,
      });
    }
  } finally {
    insertVerse.finalizeSync();
  }

  // Seed Tafseer
  const insertTafseer = db.prepareSync(
    'INSERT OR REPLACE INTO tafseer (surah_id, verse_number, tafseer_muyassar, tafseer_saadi) VALUES ($surah_id, $verse_number, $tafseer_muyassar, $tafseer_saadi)'
  );
  try {
    for (const t of tafseerSeed) {
      insertTafseer.executeSync({
        $surah_id: t.surahId,
        $verse_number: t.verseNumber,
        $tafseer_muyassar: t.tafseerMuyassar,
        $tafseer_saadi: t.tafseerSaadi,
      });
    }
  } finally {
    insertTafseer.finalizeSync();
  }

  // Seed Athkar Categories
  const insertCat = db.prepareSync(
    'INSERT OR REPLACE INTO athkar_categories (id, title_ar, description_ar, icon_name) VALUES ($id, $title_ar, $description_ar, $icon_name)'
  );
  try {
    for (const c of athkarCategoriesSeed) {
      insertCat.executeSync({
        $id: c.id,
        $title_ar: c.titleAr,
        $description_ar: c.descriptionAr,
        $icon_name: c.iconName,
      });
    }
  } finally {
    insertCat.finalizeSync();
  }

  // Seed Athkar Items
  const insertAthkar = db.prepareSync(
    'INSERT OR REPLACE INTO athkar_items (id, category_id, text_ar, target_count, fadl_ar, source_ar) VALUES ($id, $category_id, $text_ar, $target_count, $fadl_ar, $source_ar)'
  );
  try {
    for (const item of athkarItemsSeed) {
      insertAthkar.executeSync({
        $id: item.id,
        $category_id: item.categoryId,
        $text_ar: item.textAr,
        $target_count: item.targetCount,
        $fadl_ar: item.fadlAr || null,
        $source_ar: item.sourceAr || null,
      });
    }
  } finally {
    insertAthkar.finalizeSync();
  }

  // Seed Tasbeeh Presets
  const insertPreset = db.prepareSync(
    'INSERT OR REPLACE INTO tasbeeh_presets (id, text_ar, target_count, default_target) VALUES ($id, $text_ar, $target_count, $default_target)'
  );
  try {
    for (const p of tasbeehPresetsSeed) {
      insertPreset.executeSync({
        $id: p.id,
        $text_ar: p.textAr,
        $target_count: p.targetCount,
        $default_target: p.defaultTarget,
      });
    }
  } finally {
    insertPreset.finalizeSync();
  }

  // Seed Mutoon Books
  const insertBook = db.prepareSync(
    'INSERT OR REPLACE INTO mutoon_books (id, title_ar, author_ar, level, category_ar, chapters_count, description_ar) VALUES ($id, $title_ar, $author_ar, $level, $category_ar, $chapters_count, $description_ar)'
  );
  try {
    for (const b of mutoonBooksSeed) {
      insertBook.executeSync({
        $id: b.id,
        $title_ar: b.titleAr,
        $author_ar: b.authorAr,
        $level: b.level,
        $category_ar: b.categoryAr,
        $chapters_count: b.chaptersCount,
        $description_ar: b.descriptionAr,
      });
    }
  } finally {
    insertBook.finalizeSync();
  }

  // Seed Mutoon Chapters
  const insertChapter = db.prepareSync(
    'INSERT OR REPLACE INTO mutoon_chapters (id, book_id, chapter_title_ar, order_index, content_vowelled_ar) VALUES ($id, $book_id, $chapter_title_ar, $order_index, $content_vowelled_ar)'
  );
  try {
    for (const ch of mutoonChaptersSeed) {
      insertChapter.executeSync({
        $id: ch.id,
        $book_id: ch.bookId,
        $chapter_title_ar: ch.chapterTitleAr,
        $order_index: ch.orderIndex,
        $content_vowelled_ar: ch.contentVowelledAr,
      });
    }
  } finally {
    insertChapter.finalizeSync();
  }

  // Default User Settings
  const defaultSettings: Record<string, string> = {
    calculationMethod: 'Egyptian', // الهيئة المصرية العامة للمساحة
    asrJuristic: 'Shafii',
    latitude: '30.0444', // القاهرة
    longitude: '31.2357',
    cityName: 'القاهرة، مصر',
    highLatitudeRule: 'MiddleOfTheNight',
    preAzanReminderMinutes: '15',
    enablePreAzanAlert: '1',
    enableAzanSound: '1',
    selectedMuadhin: 'abdul_basit',
    enableHaptics: '1',
    quranFontSize: '24',
    mutoonFontSize: '22',
    activeTheme: 'light',
  };

  const insertSetting = db.prepareSync(
    'INSERT OR REPLACE INTO user_settings (key, value) VALUES ($key, $value)'
  );
  try {
    for (const [k, v] of Object.entries(defaultSettings)) {
      insertSetting.executeSync({ $key: k, $value: v });
    }
  } finally {
    insertSetting.finalizeSync();
  }
};

// Data access queries
export const getSurahs = (): Surah[] => {
  const db = getDb();
  const rows = db.getAllSync<{
    id: number;
    name_ar: string;
    name_en: string;
    revelation_place: 'مكية' | 'مدنية';
    total_verses: number;
    start_page: number;
  }>('SELECT * FROM surahs ORDER BY id ASC');

  return rows.map((r) => ({
    id: r.id,
    nameAr: r.name_ar,
    nameEn: r.name_en,
    revelationPlace: r.revelation_place,
    totalVerses: r.total_verses,
    startPage: r.start_page,
  }));
};

export const getVersesBySurah = (surahId: number): Verse[] => {
  const db = getDb();
  const rows = db.getAllSync<{
    id: number;
    surah_id: number;
    verse_number: number;
    text_uthmani: string;
    text_simple: string;
    page_number: number;
    juz_number: number;
    hizb_quarter: number;
    sajda: number;
  }>('SELECT * FROM verses WHERE surah_id = ? ORDER BY verse_number ASC', [surahId]);

  return rows.map((r) => ({
    id: r.id,
    surahId: r.surah_id,
    verseNumber: r.verse_number,
    textUthmani: r.text_uthmani,
    textSimple: r.text_simple,
    pageNumber: r.page_number,
    juzNumber: r.juz_number,
    hizbQuarter: r.hizb_quarter,
    sajda: r.sajda === 1,
  }));
};

export const getVersesByPage = (pageNumber: number): Verse[] => {
  const db = getDb();
  const rows = db.getAllSync<{
    id: number;
    surah_id: number;
    verse_number: number;
    text_uthmani: string;
    text_simple: string;
    page_number: number;
    juz_number: number;
    hizb_quarter: number;
    sajda: number;
  }>('SELECT * FROM verses WHERE page_number = ? ORDER BY surah_id ASC, verse_number ASC', [pageNumber]);

  return rows.map((r) => ({
    id: r.id,
    surahId: r.surah_id,
    verseNumber: r.verse_number,
    textUthmani: r.text_uthmani,
    textSimple: r.text_simple,
    pageNumber: r.page_number,
    juzNumber: r.juz_number,
    hizbQuarter: r.hizb_quarter,
    sajda: r.sajda === 1,
  }));
};

export const searchQuran = (query: string): (Verse & { surahNameAr: string })[] => {
  const db = getDb();
  const normalized = normalizeArabicText(query);
  const rows = db.getAllSync<{
    id: number;
    surah_id: number;
    verse_number: number;
    text_uthmani: string;
    text_simple: string;
    page_number: number;
    juz_number: number;
    hizb_quarter: number;
    sajda: number;
    surah_name_ar: string;
  }>(
    `SELECT v.*, s.name_ar as surah_name_ar 
     FROM verses v 
     JOIN surahs s ON v.surah_id = s.id 
     WHERE v.text_simple LIKE ? 
     LIMIT 50`,
    [`%${normalized}%`]
  );

  return rows.map((r) => ({
    id: r.id,
    surahId: r.surah_id,
    verseNumber: r.verse_number,
    textUthmani: r.text_uthmani,
    textSimple: r.text_simple,
    pageNumber: r.page_number,
    juzNumber: r.juz_number,
    hizbQuarter: r.hizb_quarter,
    sajda: r.sajda === 1,
    surahNameAr: r.surah_name_ar,
  }));
};

export const getTafseer = (surahId: number, verseNumber: number): Tafseer | null => {
  const db = getDb();
  const row = db.getFirstSync<{
    surah_id: number;
    verse_number: number;
    tafseer_muyassar: string;
    tafseer_saadi: string;
  }>('SELECT * FROM tafseer WHERE surah_id = ? AND verse_number = ?', [surahId, verseNumber]);

  if (!row) return null;
  return {
    surahId: row.surah_id,
    verseNumber: row.verse_number,
    tafseerMuyassar: row.tafseer_muyassar,
    tafseerSaadi: row.tafseer_saadi,
  };
};

export const getBookmarks = (): Bookmark[] => {
  const db = getDb();
  const rows = db.getAllSync<{
    id: number;
    surah_id: number;
    verse_number: number;
    surah_name_ar: string;
    page_number: number;
    color_tag: 'olive' | 'gold' | 'palm';
    note: string | null;
    created_at: string;
  }>('SELECT * FROM bookmarks ORDER BY id DESC');

  return rows.map((r) => ({
    id: r.id,
    surahId: r.surah_id,
    verseNumber: r.verse_number,
    surahNameAr: r.surah_name_ar,
    pageNumber: r.page_number,
    colorTag: r.color_tag,
    note: r.note || undefined,
    createdAt: r.created_at,
  }));
};

export const addBookmark = (b: Omit<Bookmark, 'id'>): void => {
  const db = getDb();
  db.runSync(
    'INSERT INTO bookmarks (surah_id, verse_number, surah_name_ar, page_number, color_tag, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [b.surahId, b.verseNumber, b.surahNameAr, b.pageNumber, b.colorTag, b.note || null, b.createdAt]
  );
};

export const deleteBookmark = (id: number): void => {
  const db = getDb();
  db.runSync('DELETE FROM bookmarks WHERE id = ?', [id]);
};

export const getAthkarCategories = (): AthkarCategory[] => {
  const db = getDb();
  const rows = db.getAllSync<{
    id: string;
    title_ar: string;
    description_ar: string;
    icon_name: string;
  }>('SELECT * FROM athkar_categories');

  return rows.map((r) => ({
    id: r.id,
    titleAr: r.title_ar,
    descriptionAr: r.description_ar,
    iconName: r.icon_name,
  }));
};

export const getAthkarByCategory = (categoryId: string): AthkarItem[] => {
  const db = getDb();
  const rows = db.getAllSync<{
    id: number;
    category_id: string;
    text_ar: string;
    target_count: number;
    fadl_ar: string | null;
    source_ar: string | null;
  }>('SELECT * FROM athkar_items WHERE category_id = ? ORDER BY id ASC', [categoryId]);

  return rows.map((r) => ({
    id: r.id,
    categoryId: r.category_id,
    textAr: r.text_ar,
    targetCount: r.target_count,
    fadlAr: r.fadl_ar || undefined,
    sourceAr: r.source_ar || undefined,
  }));
};

export const getTasbeehPresets = (): TasbeehPreset[] => {
  const db = getDb();
  const rows = db.getAllSync<{
    id: string;
    text_ar: string;
    target_count: number;
    default_target: number;
  }>('SELECT * FROM tasbeeh_presets');

  return rows.map((r) => ({
    id: r.id,
    textAr: r.text_ar,
    targetCount: r.target_count,
    defaultTarget: r.default_target,
  }));
};

export const logTasbeeh = (record: Omit<TasbeehRecord, 'id'>): void => {
  const db = getDb();
  db.runSync(
    'INSERT INTO tasbeeh_records (preset_id, text_ar, count, date) VALUES (?, ?, ?, ?)',
    [record.presetId, record.textAr, record.count, record.date]
  );
};

export const getTasbeehTotalCount = (): number => {
  const db = getDb();
  const row = db.getFirstSync<{ total: number }>('SELECT SUM(count) as total FROM tasbeeh_records');
  return row?.total || 0;
};

export const getMutoonBooks = (level?: 1 | 2): MutoonBook[] => {
  const db = getDb();
  const sql = level
    ? 'SELECT * FROM mutoon_books WHERE level = ? ORDER BY level ASC'
    : 'SELECT * FROM mutoon_books ORDER BY level ASC';
  const rows = db.getAllSync<{
    id: string;
    title_ar: string;
    author_ar: string;
    level: 1 | 2;
    category_ar: string;
    chapters_count: number;
    description_ar: string;
  }>(sql, level ? [level] : []);

  return rows.map((r) => ({
    id: r.id,
    titleAr: r.title_ar,
    authorAr: r.author_ar,
    level: r.level,
    categoryAr: r.category_ar,
    chaptersCount: r.chapters_count,
    descriptionAr: r.description_ar,
  }));
};

export const getMutoonChapters = (bookId: string): MutoonChapter[] => {
  const db = getDb();
  const rows = db.getAllSync<{
    id: number;
    book_id: string;
    chapter_title_ar: string;
    order_index: number;
    content_vowelled_ar: string;
  }>('SELECT * FROM mutoon_chapters WHERE book_id = ? ORDER BY order_index ASC', [bookId]);

  return rows.map((r) => ({
    id: r.id,
    bookId: r.book_id,
    chapterTitleAr: r.chapter_title_ar,
    orderIndex: r.order_index,
    contentVowelledAr: r.content_vowelled_ar,
  }));
};

export const getDailyWorship = (date: string): DailyPrayerTracker => {
  const db = getDb();
  const row = db.getFirstSync<{
    date: string;
    fajr: number;
    dhuhr: number;
    asr: number;
    maghrib: number;
    isha: number;
    sunnah_fajr: number;
    sunnah_dhuhr: number;
    sunnah_maghrib: number;
    sunnah_isha: number;
    witr: number;
    duha: number;
    quran_pages_read: number;
  }>('SELECT * FROM worship_tracker WHERE date = ?', [date]);

  if (!row) {
    return {
      date,
      fajr: false,
      dhuhr: false,
      asr: false,
      maghrib: false,
      isha: false,
      sunnahFajr: false,
      sunnahDhuhr: false,
      sunnahMaghrib: false,
      sunnahIsha: false,
      witr: false,
      duha: false,
      quranPagesRead: 0,
    };
  }

  return {
    date: row.date,
    fajr: row.fajr === 1,
    dhuhr: row.dhuhr === 1,
    asr: row.asr === 1,
    maghrib: row.maghrib === 1,
    isha: row.isha === 1,
    sunnahFajr: row.sunnah_fajr === 1,
    sunnahDhuhr: row.sunnah_dhuhr === 1,
    sunnahMaghrib: row.sunnah_maghrib === 1,
    sunnahIsha: row.sunnah_isha === 1,
    witr: row.witr === 1,
    duha: row.duha === 1,
    quranPagesRead: row.quran_pages_read,
  };
};

export const saveDailyWorship = (tracker: DailyPrayerTracker): void => {
  const db = getDb();
  db.runSync(
    `INSERT OR REPLACE INTO worship_tracker (
      date, fajr, dhuhr, asr, maghrib, isha,
      sunnah_fajr, sunnah_dhuhr, sunnah_maghrib, sunnah_isha,
      witr, duha, quran_pages_read
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      tracker.date,
      tracker.fajr ? 1 : 0,
      tracker.dhuhr ? 1 : 0,
      tracker.asr ? 1 : 0,
      tracker.maghrib ? 1 : 0,
      tracker.isha ? 1 : 0,
      tracker.sunnahFajr ? 1 : 0,
      tracker.sunnahDhuhr ? 1 : 0,
      tracker.sunnahMaghrib ? 1 : 0,
      tracker.sunnahIsha ? 1 : 0,
      tracker.witr ? 1 : 0,
      tracker.duha ? 1 : 0,
      tracker.quranPagesRead,
    ]
  );
};

export const getUserSettings = (): UserSettings => {
  const db = getDb();
  const rows = db.getAllSync<{ key: string; value: string }>('SELECT key, value FROM user_settings');
  const dict: Record<string, string> = {};
  for (const r of rows) {
    dict[r.key] = r.value;
  }

  return {
    calculationMethod: dict.calculationMethod || 'Egyptian',
    asrJuristic: (dict.asrJuristic as 'Shafii' | 'Hanafi') || 'Shafii',
    latitude: parseFloat(dict.latitude || '30.0444'),
    longitude: parseFloat(dict.longitude || '31.2357'),
    cityName: dict.cityName || 'القاهرة، مصر',
    highLatitudeRule: dict.highLatitudeRule || 'MiddleOfTheNight',
    preAzanReminderMinutes: parseInt(dict.preAzanReminderMinutes || '15', 10),
    enablePreAzanAlert: dict.enablePreAzanAlert === '1',
    enableAzanSound: dict.enableAzanSound === '1',
    selectedMuadhin: dict.selectedMuadhin || 'abdul_basit',
    enableHaptics: dict.enableHaptics === '1',
    quranFontSize: parseInt(dict.quranFontSize || '24', 10),
    mutoonFontSize: parseInt(dict.mutoonFontSize || '22', 10),
    activeTheme: (dict.activeTheme as 'light' | 'dark' | 'system') || 'light',
  };
};

export const updateUserSettings = (partial: Partial<UserSettings>): void => {
  const db = getDb();
  for (const [key, val] of Object.entries(partial)) {
    let strVal = String(val);
    if (typeof val === 'boolean') {
      strVal = val ? '1' : '0';
    }
    db.runSync('INSERT OR REPLACE INTO user_settings (key, value) VALUES (?, ?)', [key, strVal]);
  }
};
