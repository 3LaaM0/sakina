import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { AyatViewer } from '../components/AyatViewer';
import { TafseerSheet } from '../components/TafseerSheet';
import {
  getSurahs,
  getVersesBySurah,
  getVersesByPage,
  searchQuran,
  getTafseer,
  getBookmarks,
  addBookmark,
  deleteBookmark,
  getUserSettings,
} from '../database/db';
import { Surah, Verse, Tafseer, Bookmark } from '../database/types';
import { audioPlayer, RECITERS_LIST } from '../services/audioPlayer';

export const QuranScreen: React.FC = () => {
  const { colors } = useTheme();

  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [readingMode, setReadingMode] = useState<'surah' | 'page'>('surah');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<(Verse & { surahNameAr: string })[]>([]);
  const [activeTab, setActiveTab] = useState<'index' | 'search' | 'bookmarks'>('index');

  // Tafseer Sheet
  const [tafseerModalVisible, setTafseerModalVisible] = useState(false);
  const [selectedVerseForTafseer, setSelectedVerseForTafseer] = useState<Verse | null>(null);
  const [currentTafseer, setCurrentTafseer] = useState<Tafseer | null>(null);

  // Audio & Reciter
  const [selectedReciter, setSelectedReciter] = useState(RECITERS_LIST[0].id);
  const [playingVerseKey, setPlayingVerseKey] = useState<string | null>(null);

  // Bookmarks
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  // Font Size
  const [fontSize, setFontSize] = useState(() => getUserSettings().quranFontSize || 24);

  useEffect(() => {
    const list = getSurahs();
    setSurahs(list);
    setBookmarks(getBookmarks());
  }, []);

  useEffect(() => {
    if (selectedSurah) {
      const vList = getVersesBySurah(selectedSurah.id);
      setVerses(vList);
    }
  }, [selectedSurah]);

  useEffect(() => {
    if (readingMode === 'page') {
      const vList = getVersesByPage(currentPage);
      setVerses(vList);
    }
  }, [currentPage, readingMode]);

  const handleSelectSurah = (surah: Surah) => {
    setSelectedSurah(surah);
    setCurrentPage(surah.startPage);
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim().length > 1) {
      const results = searchQuran(text);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleOpenTafseer = (verse: Verse) => {
    setSelectedVerseForTafseer(verse);
    const t = getTafseer(verse.surahId, verse.verseNumber);
    setCurrentTafseer(t);
    setTafseerModalVisible(true);
  };

  const handlePlayVerseAudio = async (verse: Verse) => {
    const key = `${verse.surahId}:${verse.verseNumber}`;
    if (playingVerseKey === key) {
      await audioPlayer.stop();
      setPlayingVerseKey(null);
    } else {
      setPlayingVerseKey(key);
      await audioPlayer.playVerse(selectedReciter, verse.surahId, verse.verseNumber, () => {
        setPlayingVerseKey(null);
      });
    }
  };

  const handleToggleBookmark = (verse: Verse) => {
    const existing = bookmarks.find(
      (b) => b.surahId === verse.surahId && b.verseNumber === verse.verseNumber
    );
    if (existing && existing.id) {
      deleteBookmark(existing.id);
      setBookmarks(getBookmarks());
    } else {
      const surahName =
        surahs.find((s) => s.id === verse.surahId)?.nameAr || `سورة ${verse.surahId}`;
      addBookmark({
        surahId: verse.surahId,
        verseNumber: verse.verseNumber,
        surahNameAr: surahName,
        pageNumber: verse.pageNumber,
        colorTag: 'olive',
        createdAt: new Date().toISOString(),
      });
      setBookmarks(getBookmarks());
    }
  };

  const isVerseBookmarked = (verse: Verse): boolean => {
    return bookmarks.some(
      (b) => b.surahId === verse.surahId && b.verseNumber === verse.verseNumber
    );
  };

  // If a Surah is opened in continuous reader mode
  if (selectedSurah && activeTab === 'index') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Top Header of the Surah Reader */}
        <View style={[styles.readerHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: colors.surfaceElevated }]}
            onPress={() => {
              audioPlayer.stop();
              setSelectedSurah(null);
            }}
            accessibilityLabel="رجوع لفهرس السور"
          >
            <Ionicons name="arrow-back" size={20} color={colors.primary} />
          </TouchableOpacity>

          <View style={styles.headerSurahInfo}>
            <Text style={[styles.headerSurahName, { color: colors.primary }]}>
              سورة {selectedSurah.nameAr}
            </Text>
            <Text style={[styles.headerSurahMeta, { color: colors.textSecondary }]}>
              {selectedSurah.revelationPlace} • {selectedSurah.totalVerses} آية • صفحة {selectedSurah.startPage}
            </Text>
          </View>

          {/* Font Size Adjusters */}
          <View style={styles.fontSizeControls}>
            <TouchableOpacity
              style={[styles.smallFontBtn, { backgroundColor: colors.surfaceElevated }]}
              onPress={() => setFontSize((f) => Math.min(40, f + 2))}
            >
              <Text style={[styles.fontBtnText, { color: colors.primary }]}>A+</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.smallFontBtn, { backgroundColor: colors.surfaceElevated }]}
              onPress={() => setFontSize((f) => Math.max(18, f - 2))}
            >
              <Text style={[styles.fontBtnText, { color: colors.primary }]}>A-</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Reciter Picker Bar */}
        <View style={[styles.reciterBar, { backgroundColor: colors.surfaceElevated, borderBottomColor: colors.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
            {RECITERS_LIST.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={[
                  styles.reciterChip,
                  selectedReciter === r.id && { backgroundColor: colors.primary },
                ]}
                onPress={() => setSelectedReciter(r.id)}
              >
                <Text
                  style={[
                    styles.reciterChipText,
                    { color: selectedReciter === r.id ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {r.nameAr}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Verses Scroll View */}
        <FlatList
          data={verses}
          keyExtractor={(v) => `${v.surahId}_${v.verseNumber}`}
          renderItem={({ item }) => (
            <AyatViewer
              verse={item}
              fontSize={fontSize}
              isPlaying={playingVerseKey === `${item.surahId}:${item.verseNumber}`}
              isBookmarked={isVerseBookmarked(item)}
              onPlayAudio={handlePlayVerseAudio}
              onOpenTafseer={handleOpenTafseer}
              onToggleBookmark={handleToggleBookmark}
            />
          )}
          contentContainerStyle={styles.versesContainer}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            selectedSurah.id !== 1 && selectedSurah.id !== 9 ? (
              <View style={styles.basmalahWrapper}>
                <Text style={[styles.basmalahText, { color: colors.primary }]}>
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </Text>
              </View>
            ) : null
          }
        />

        {/* Tafseer Bottom Sheet */}
        <TafseerSheet
          visible={tafseerModalVisible}
          verse={selectedVerseForTafseer}
          tafseer={currentTafseer}
          surahNameAr={selectedSurah.nameAr}
          onClose={() => setTafseerModalVisible(false)}
        />
      </View>
    );
  }

  // Main Quran Hub: Index, Search, Bookmarks
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.hubTopHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.hubTitle, { color: colors.primary }]}>المصحف الشريف</Text>

        {/* Navigation Tabs (Index, Search, Bookmarks) */}
        <View style={[styles.segmentedRow, { backgroundColor: colors.surfaceElevated }]}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'index' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveTab('index')}
          >
            <Text style={[styles.segmentText, { color: activeTab === 'index' ? '#FFFFFF' : colors.textSecondary }]}>
              السور
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'search' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveTab('search')}
          >
            <Text style={[styles.segmentText, { color: activeTab === 'search' ? '#FFFFFF' : colors.textSecondary }]}>
              البحث
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'bookmarks' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveTab('bookmarks')}
          >
            <Text style={[styles.segmentText, { color: activeTab === 'bookmarks' ? '#FFFFFF' : colors.textSecondary }]}>
              العلامات
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* TAB 1: Surah Index */}
      {activeTab === 'index' && (
        <FlatList
          data={surahs}
          keyExtractor={(s) => s.id.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.surahItemCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => handleSelectSurah(item)}
              activeOpacity={0.7}
            >
              <View style={styles.surahLeftCol}>
                <View style={[styles.placeBadge, { backgroundColor: colors.badgeBackground }]}>
                  <Text style={[styles.placeText, { color: colors.primary }]}>{item.revelationPlace}</Text>
                </View>
                <Text style={[styles.versesCountText, { color: colors.textSecondary }]}>
                  {item.totalVerses} آية
                </Text>
              </View>

              <View style={styles.surahRightCol}>
                <View style={styles.surahNameWrapper}>
                  <Text style={[styles.surahNameAr, { color: colors.textPrimary }]}>
                    سورة {item.nameAr}
                  </Text>
                  <Text style={[styles.surahNameEn, { color: colors.textMuted }]}>{item.nameEn}</Text>
                </View>

                <View style={[styles.surahIndexCircle, { backgroundColor: colors.surfaceElevated, borderColor: colors.accent }]}>
                  <Text style={[styles.surahIndexNum, { color: colors.primary }]}>{item.id}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ padding: 16 }}
        />
      )}

      {/* TAB 2: Instant Search */}
      {activeTab === 'search' && (
        <View style={{ flex: 1, padding: 16 }}>
          <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="search" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder="ابحث في آيات القرآن الكريم..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={handleSearch}
              textAlign="right"
            />
          </View>

          {searchResults.length > 0 ? (
            <FlatList
              data={searchResults}
              keyExtractor={(item) => `${item.surahId}_${item.verseNumber}`}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.searchResultCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => {
                    const foundSurah = surahs.find((s) => s.id === item.surahId);
                    if (foundSurah) {
                      handleSelectSurah(foundSurah);
                    }
                  }}
                >
                  <View style={styles.searchCardHeader}>
                    <Text style={[styles.searchCardSurah, { color: colors.primary }]}>
                      سورة {item.surahNameAr} • آية {item.verseNumber}
                    </Text>
                    <Text style={[styles.searchCardPage, { color: colors.textSecondary }]}>
                      صفحة {item.pageNumber}
                    </Text>
                  </View>
                  <Text style={[styles.searchCardText, { color: colors.textPrimary }]}>
                    {item.textUthmani}
                  </Text>
                </TouchableOpacity>
              )}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="book-outline" size={48} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {searchQuery.trim().length > 0
                  ? 'لا توجد نتائج مطابقة للبحث'
                  : 'اكتب كلمة أو جملة من الآية للبحث الفوري دون اتصال'}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* TAB 3: Bookmarks */}
      {activeTab === 'bookmarks' && (
        <View style={{ flex: 1, padding: 16 }}>
          {bookmarks.length > 0 ? (
            <FlatList
              data={bookmarks}
              keyExtractor={(b) => b.id?.toString() || b.createdAt}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <View style={[styles.bookmarkCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <TouchableOpacity
                    style={styles.deleteBookmarkBtn}
                    onPress={() => {
                      if (item.id) {
                        deleteBookmark(item.id);
                        setBookmarks(getBookmarks());
                      }
                    }}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.bookmarkInfo}
                    onPress={() => {
                      const foundSurah = surahs.find((s) => s.id === item.surahId);
                      if (foundSurah) handleSelectSurah(foundSurah);
                    }}
                  >
                    <Text style={[styles.bookmarkSurahName, { color: colors.primary }]}>
                      {item.surahNameAr} - الآية {item.verseNumber}
                    </Text>
                    <Text style={[styles.bookmarkPage, { color: colors.textSecondary }]}>
                      صفحة {item.pageNumber}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="bookmark-outline" size={48} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                لم تقم بحفظ أي علامات مرجعية بعد. يمكنك حفظ الآية بالضغط على أيقونة العلامة.
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hubTopHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  hubTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 12,
  },
  segmentedRow: {
    flexDirection: 'row-reverse',
    borderRadius: 14,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 11,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
  },
  surahItemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  surahLeftCol: {
    alignItems: 'flex-start',
    gap: 4,
  },
  placeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  placeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  versesCountText: {
    fontSize: 11,
  },
  surahRightCol: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  surahNameWrapper: {
    alignItems: 'flex-end',
  },
  surahNameAr: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
  },
  surahNameEn: {
    fontSize: 11,
  },
  surahIndexCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surahIndexNum: {
    fontSize: 13,
    fontWeight: '700',
  },
  readerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSurahInfo: {
    alignItems: 'center',
  },
  headerSurahName: {
    fontSize: 19,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
  },
  headerSurahMeta: {
    fontSize: 11,
    marginTop: 2,
  },
  fontSizeControls: {
    flexDirection: 'row',
    gap: 6,
  },
  smallFontBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  reciterBar: {
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  reciterChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  reciterChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  versesContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  basmalahWrapper: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 8,
  },
  basmalahText: {
    fontSize: 22,
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
  },
  searchBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  searchResultCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  searchCardHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  searchCardSurah: {
    fontSize: 13,
    fontWeight: '700',
  },
  searchCardPage: {
    fontSize: 11,
  },
  searchCardText: {
    fontSize: 16,
    lineHeight: 30,
    textAlign: 'right',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    gap: 12,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 22,
  },
  bookmarkCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  deleteBookmarkBtn: {
    padding: 6,
  },
  bookmarkInfo: {
    alignItems: 'flex-end',
  },
  bookmarkSurahName: {
    fontSize: 15,
    fontWeight: '700',
  },
  bookmarkPage: {
    fontSize: 12,
    marginTop: 2,
  },
});
