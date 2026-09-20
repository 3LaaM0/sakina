import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { getMutoonBooks, getMutoonChapters, getUserSettings } from '../database/db';
import { MutoonBook, MutoonChapter } from '../database/types';

export const MutoonScreen: React.FC = () => {
  const { colors } = useTheme();

  const [activeLevel, setActiveLevel] = useState<1 | 2>(1);
  const [books, setBooks] = useState<MutoonBook[]>([]);
  const [selectedBook, setSelectedBook] = useState<MutoonBook | null>(null);
  const [chapters, setChapters] = useState<MutoonChapter[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<MutoonChapter | null>(null);

  // Search & Font
  const [searchQuery, setSearchQuery] = useState('');
  const [fontSize, setFontSize] = useState(() => getUserSettings().mutoonFontSize || 22);

  useEffect(() => {
    const bks = getMutoonBooks(activeLevel);
    setBooks(bks);
  }, [activeLevel]);

  useEffect(() => {
    if (selectedBook) {
      const chs = getMutoonChapters(selectedBook.id);
      setChapters(chs);
      if (chs.length > 0) {
        setSelectedChapter(chs[0]);
      }
    }
  }, [selectedBook]);

  // If Reading View is active
  if (selectedBook && selectedChapter) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Reader Top Header */}
        <View style={[styles.readerHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: colors.surfaceElevated }]}
            onPress={() => {
              setSelectedBook(null);
              setSelectedChapter(null);
            }}
            accessibilityLabel="رجوع لقائمة المتون"
          >
            <Ionicons name="arrow-back" size={20} color={colors.primary} />
          </TouchableOpacity>

          <View style={styles.headerBookInfo}>
            <Text style={[styles.headerBookTitle, { color: colors.primary }]}>
              {selectedBook.titleAr}
            </Text>
            <Text style={[styles.headerBookAuthor, { color: colors.textSecondary }]}>
              {selectedChapter.chapterTitleAr}
            </Text>
          </View>

          {/* Font Resizing */}
          <View style={styles.fontBtnsGroup}>
            <TouchableOpacity
              style={[styles.smallFontBtn, { backgroundColor: colors.surfaceElevated }]}
              onPress={() => setFontSize((f) => Math.min(38, f + 2))}
            >
              <Text style={[styles.fontBtnText, { color: colors.primary }]}>A+</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.smallFontBtn, { backgroundColor: colors.surfaceElevated }]}
              onPress={() => setFontSize((f) => Math.max(16, f - 2))}
            >
              <Text style={[styles.fontBtnText, { color: colors.primary }]}>A-</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Chapters Navigation Bar */}
        {chapters.length > 1 && (
          <View style={[styles.chapterBar, { backgroundColor: colors.surfaceElevated, borderBottomColor: colors.border }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
              {chapters.map((ch) => (
                <TouchableOpacity
                  key={ch.id}
                  style={[
                    styles.chapterChip,
                    {
                      backgroundColor: selectedChapter.id === ch.id ? colors.primary : colors.surface,
                      borderColor: selectedChapter.id === ch.id ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedChapter(ch)}
                >
                  <Text
                    style={[
                      styles.chapterChipText,
                      { color: selectedChapter.id === ch.id ? '#FFFFFF' : colors.textPrimary },
                    ]}
                  >
                    {ch.chapterTitleAr}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Text Body */}
        <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
          <View style={[styles.textCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text
              style={[
                styles.vowelledContent,
                {
                  color: colors.textPrimary,
                  fontSize,
                  lineHeight: fontSize * 2.1,
                  fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
                },
              ]}
            >
              {selectedChapter.contentVowelledAr}
            </Text>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    );
  }

  // Mutoon Library Hub
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.topHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.topTitle, { color: colors.primary }]}>متون طالب العلم</Text>
        <Text style={[styles.topSubtitle, { color: colors.textSecondary }]}>
          متون علمية مؤصلة ومشكولة بالكامل للحفظ والمدارسة
        </Text>

        {/* Level Switcher (المستوى الأول vs المستوى الثاني) */}
        <View style={[styles.levelSelector, { backgroundColor: colors.surfaceElevated }]}>
          <TouchableOpacity
            style={[styles.levelOption, activeLevel === 1 && { backgroundColor: colors.primary }]}
            onPress={() => setActiveLevel(1)}
          >
            <Text style={[styles.levelText, { color: activeLevel === 1 ? '#FFFFFF' : colors.textSecondary }]}>
              المستوى الأول (التأسيس)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.levelOption, activeLevel === 2 && { backgroundColor: colors.primary }]}
            onPress={() => setActiveLevel(2)}
          >
            <Text style={[styles.levelText, { color: activeLevel === 2 ? '#FFFFFF' : colors.textSecondary }]}>
              المستوى الثاني (التأصيل)
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Books List */}
      <FlatList
        data={books}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.bookCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setSelectedBook(item)}
            activeOpacity={0.7}
          >
            <View style={styles.bookLeftCol}>
              <View style={[styles.categoryBadge, { backgroundColor: colors.badgeBackground }]}>
                <Text style={[styles.categoryBadgeText, { color: colors.primary }]}>
                  {item.categoryAr}
                </Text>
              </View>
              <Text style={[styles.chaptersCountText, { color: colors.textSecondary }]}>
                {item.chaptersCount} فصول / أبواب
              </Text>
            </View>

            <View style={styles.bookRightCol}>
              <Text style={[styles.bookTitle, { color: colors.primary }]}>{item.titleAr}</Text>
              <Text style={[styles.bookAuthor, { color: colors.textSecondary }]}>{item.authorAr}</Text>
              <Text style={[styles.bookDesc, { color: colors.textMuted }]}>{item.descriptionAr}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-end',
  },
  topTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  topSubtitle: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 12,
  },
  levelSelector: {
    flexDirection: 'row-reverse',
    borderRadius: 14,
    padding: 3,
    width: '100%',
  },
  levelOption: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    alignItems: 'center',
  },
  levelText: {
    fontSize: 13,
    fontWeight: '600',
  },
  bookCard: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#1C261F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  bookRightCol: {
    flex: 1,
    alignItems: 'flex-end',
  },
  bookTitle: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 12,
    marginBottom: 6,
  },
  bookDesc: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'right',
  },
  bookLeftCol: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginLeft: 10,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  chaptersCountText: {
    fontSize: 11,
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
  headerBookInfo: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 10,
  },
  headerBookTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
  },
  headerBookAuthor: {
    fontSize: 11,
    marginTop: 2,
  },
  fontBtnsGroup: {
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
  chapterBar: {
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  chapterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  chapterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  contentScroll: {
    flex: 1,
    padding: 16,
  },
  textCard: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
  },
  vowelledContent: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
