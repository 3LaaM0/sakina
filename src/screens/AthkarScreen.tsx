import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';
import { TasbeehCounter } from '../components/TasbeehCounter';
import {
  getAthkarCategories,
  getAthkarByCategory,
  getTasbeehPresets,
  logTasbeeh,
  getTasbeehTotalCount,
} from '../database/db';
import { AthkarCategory, AthkarItem, TasbeehPreset } from '../database/types';

export const AthkarScreen: React.FC = () => {
  const { colors } = useTheme();

  const [mode, setMode] = useState<'athkar' | 'tasbeeh'>('athkar');
  const [categories, setCategories] = useState<AthkarCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<AthkarCategory | null>(null);
  const [athkarList, setAthkarList] = useState<AthkarItem[]>([]);
  const [itemCounts, setItemCounts] = useState<Record<number, number>>({});

  // Tasbeeh State
  const [presets, setPresets] = useState<TasbeehPreset[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<TasbeehPreset | null>(null);
  const [lifetimeTotal, setLifetimeTotal] = useState<number>(0);

  useEffect(() => {
    const cats = getAthkarCategories();
    setCategories(cats);
    if (cats.length > 0) {
      setSelectedCategory(cats[0]);
    }

    const prs = getTasbeehPresets();
    setPresets(prs);
    if (prs.length > 0) {
      setSelectedPreset(prs[0]);
    }

    setLifetimeTotal(getTasbeehTotalCount());
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      const items = getAthkarByCategory(selectedCategory.id);
      setAthkarList(items);
      // Reset counters for the selected category
      const initialCounts: Record<number, number> = {};
      items.forEach((item) => {
        initialCounts[item.id] = 0;
      });
      setItemCounts(initialCounts);
    }
  }, [selectedCategory]);

  const handleAthkarTap = async (item: AthkarItem) => {
    const current = itemCounts[item.id] || 0;
    if (current < item.targetCount) {
      const next = current + 1;
      setItemCounts((prev) => ({ ...prev, [item.id]: next }));

      try {
        if (next === item.targetCount) {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      } catch {}
    }
  };

  const handleTasbeehCountChange = (newCount: number) => {
    if (selectedPreset && newCount > 0 && newCount % 33 === 0) {
      logTasbeeh({
        presetId: selectedPreset.id,
        textAr: selectedPreset.textAr,
        count: 33,
        date: new Date().toISOString().split('T')[0],
      });
      setLifetimeTotal((prev) => prev + 33);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.topHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.screenTitle, { color: colors.primary }]}>الأذكار والتسبيح</Text>

        {/* Mode Switcher: Hisn Al-Muslim vs Smart Misbaha */}
        <View style={[styles.segmentedPill, { backgroundColor: colors.surfaceElevated }]}>
          <TouchableOpacity
            style={[styles.segmentOption, mode === 'athkar' && { backgroundColor: colors.primary }]}
            onPress={() => setMode('athkar')}
          >
            <Text style={[styles.segmentLabel, { color: mode === 'athkar' ? '#FFFFFF' : colors.textSecondary }]}>
              حصن المسلم
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentOption, mode === 'tasbeeh' && { backgroundColor: colors.primary }]}
            onPress={() => setMode('tasbeeh')}
          >
            <Text style={[styles.segmentLabel, { color: mode === 'tasbeeh' ? '#FFFFFF' : colors.textSecondary }]}>
              المسبحة الإلكترونية
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* MODE 1: HISN AL-MUSLIM */}
      {mode === 'athkar' && (
        <View style={{ flex: 1 }}>
          {/* Horizontal Category Chips */}
          <View style={[styles.categoryBar, { backgroundColor: colors.surfaceElevated, borderBottomColor: colors.border }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: selectedCategory?.id === cat.id ? colors.primary : colors.surface,
                      borderColor: selectedCategory?.id === cat.id ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      { color: selectedCategory?.id === cat.id ? '#FFFFFF' : colors.textPrimary },
                    ]}
                  >
                    {cat.titleAr}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Athkar Items List */}
          <FlatList
            data={athkarList}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
            renderItem={({ item }) => {
              const count = itemCounts[item.id] || 0;
              const isCompleted = count >= item.targetCount;

              return (
                <TouchableOpacity
                  style={[
                    styles.athkarCard,
                    {
                      backgroundColor: isCompleted ? colors.badgeBackground : colors.surface,
                      borderColor: isCompleted ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => handleAthkarTap(item)}
                  activeOpacity={0.8}
                >
                  {/* Top Counter Bar */}
                  <View style={styles.cardHeader}>
                    <View style={[styles.remainingBadge, { backgroundColor: colors.surfaceElevated }]}>
                      <Text style={[styles.remainingText, { color: colors.primary }]}>
                        {count} / {item.targetCount}
                      </Text>
                    </View>

                    {isCompleted ? (
                      <View style={[styles.statusPill, { backgroundColor: colors.primary }]}>
                        <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                        <Text style={styles.statusPillText}>تم بحمد الله</Text>
                      </View>
                    ) : (
                      <Text style={[styles.tapHint, { color: colors.textSecondary }]}>
                        المس البطاقة للعد
                      </Text>
                    )}
                  </View>

                  {/* Main Zikr Arabic Text */}
                  <Text
                    style={[
                      styles.zikrText,
                      {
                        color: colors.textPrimary,
                        fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
                      },
                    ]}
                  >
                    {item.textAr}
                  </Text>

                  {/* Fadl / Source */}
                  {(item.fadlAr || item.sourceAr) && (
                    <View style={[styles.fadlBox, { backgroundColor: colors.surfaceElevated, borderColor: colors.borderLight }]}>
                      {item.fadlAr && (
                        <Text style={[styles.fadlText, { color: colors.primary }]}>
                          الفضل: {item.fadlAr}
                        </Text>
                      )}
                      {item.sourceAr && (
                        <Text style={[styles.sourceText, { color: colors.textSecondary }]}>
                          المصدر: {item.sourceAr}
                        </Text>
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      )}

      {/* MODE 2: SMART ELECTRONIC TASBEEH */}
      {mode === 'tasbeeh' && selectedPreset && (
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {/* Preset Selector Chips */}
          <View style={{ paddingHorizontal: 16, marginTop: 14 }}>
            <Text style={[styles.presetSectionTitle, { color: colors.textSecondary }]}>
              اختر صيغة الذكر أو التسبيح
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingVertical: 8 }}
            >
              {presets.map((preset) => (
                <TouchableOpacity
                  key={preset.id}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: selectedPreset.id === preset.id ? colors.primary : colors.surface,
                      borderColor: selectedPreset.id === preset.id ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedPreset(preset)}
                >
                  <Text
                    style={[
                      styles.presetChipText,
                      { color: selectedPreset.id === preset.id ? '#FFFFFF' : colors.textPrimary },
                    ]}
                  >
                    {preset.textAr}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Interactive Tasbeeh Counter Surface */}
          <TasbeehCounter
            phraseAr={selectedPreset.textAr}
            targetCount={selectedPreset.targetCount}
            onCountChange={handleTasbeehCountChange}
          />

          {/* Lifetime Counter Card */}
          <View style={[styles.statsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="stats-chart-outline" size={24} color={colors.primary} />
            <View style={styles.statsInfo}>
              <Text style={[styles.statsTitle, { color: colors.textSecondary }]}>
                إجمالي التسبيحات المسجلة
              </Text>
              <Text style={[styles.statsNumber, { color: colors.primary }]}>
                {lifetimeTotal.toLocaleString('ar-EG')} تسبيحة
              </Text>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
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
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 12,
  },
  segmentedPill: {
    flexDirection: 'row-reverse',
    borderRadius: 14,
    padding: 3,
  },
  segmentOption: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    alignItems: 'center',
  },
  segmentLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  categoryBar: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  athkarCard: {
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
  cardHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  remainingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  remainingText: {
    fontSize: 13,
    fontWeight: '700',
  },
  statusPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  tapHint: {
    fontSize: 12,
  },
  zikrText: {
    fontSize: 17,
    lineHeight: 32,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: 10,
  },
  fadlBox: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
    gap: 4,
  },
  fadlText: {
    fontSize: 12,
    textAlign: 'right',
    lineHeight: 18,
    fontWeight: '600',
  },
  sourceText: {
    fontSize: 11,
    textAlign: 'right',
  },
  presetSectionTitle: {
    fontSize: 13,
    textAlign: 'right',
    marginBottom: 4,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statsCard: {
    marginHorizontal: 16,
    marginTop: 10,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 14,
  },
  statsInfo: {
    alignItems: 'flex-end',
  },
  statsTitle: {
    fontSize: 12,
  },
  statsNumber: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
});
