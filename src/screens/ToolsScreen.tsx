import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { getHijriDate, HIJRI_MONTHS_AR } from '../services/hijriCalendar';
import { calculateZakat, ZakatInputs } from '../services/zakatEngine';
import { getDailyWorship, saveDailyWorship } from '../database/db';
import { DailyPrayerTracker } from '../database/types';

export const ToolsScreen: React.FC = () => {
  const { colors } = useTheme();

  const [activeTool, setActiveTool] = useState<'tracker' | 'zakat' | 'calendar'>('tracker');

  // 1. Worship Tracker State
  const todayStr = new Date().toISOString().split('T')[0];
  const [tracker, setTracker] = useState<DailyPrayerTracker>(() => getDailyWorship(todayStr));

  const toggleTrackerItem = (field: keyof Omit<DailyPrayerTracker, 'date' | 'quranPagesRead'>) => {
    const updated = { ...tracker, [field]: !tracker[field] };
    setTracker(updated);
    saveDailyWorship(updated);
  };

  const updateQuranPages = (delta: number) => {
    const updated = {
      ...tracker,
      quranPagesRead: Math.max(0, tracker.quranPagesRead + delta),
    };
    setTracker(updated);
    saveDailyWorship(updated);
  };

  // Calculate completed prayers count
  const fardDone = [tracker.fajr, tracker.dhuhr, tracker.asr, tracker.maghrib, tracker.isha].filter(
    Boolean
  ).length;
  const sunnahDone = [
    tracker.sunnahFajr,
    tracker.sunnahDhuhr,
    tracker.sunnahMaghrib,
    tracker.sunnahIsha,
    tracker.witr,
    tracker.duha,
  ].filter(Boolean).length;

  // 2. Zakat Calculator State
  const [zakatInputs, setZakatInputs] = useState<ZakatInputs>({
    cashOnHand: 0,
    bankBalance: 0,
    gold24kGrams: 0,
    gold21kGrams: 0,
    gold18kGrams: 0,
    silverGrams: 0,
    tradeGoodsValue: 0,
    debtsOwedToYou: 0,
    immediateDebtsYouOwe: 0,
    pricePerGram24kGold: 3850, // Egyptian Pound typical benchmark
    pricePerGramSilver: 45,
    currencySymbol: 'ج.م',
  });

  const zakatResult = calculateZakat(zakatInputs);

  // 3. Hijri Calendar State
  const [calendarOffset, setCalendarOffset] = useState(0);
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + calendarOffset);
  const hijri = getHijriDate(targetDate);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.topHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.screenTitle, { color: colors.primary }]}>الأدوات والعبادات</Text>

        {/* 3 Tool Tabs */}
        <View style={[styles.segmentedRow, { backgroundColor: colors.surfaceElevated }]}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTool === 'tracker' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveTool('tracker')}
          >
            <Text style={[styles.segmentText, { color: activeTool === 'tracker' ? '#FFFFFF' : colors.textSecondary }]}>
              مُحاسبة النفس
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTool === 'zakat' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveTool('zakat')}
          >
            <Text style={[styles.segmentText, { color: activeTool === 'zakat' ? '#FFFFFF' : colors.textSecondary }]}>
              حاسبة الزكاة
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTool === 'calendar' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveTool('calendar')}
          >
            <Text style={[styles.segmentText, { color: activeTool === 'calendar' ? '#FFFFFF' : colors.textSecondary }]}>
              التقويم الهجري
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* TOOL 1: WORSHIP TRACKER */}
        {activeTool === 'tracker' && (
          <View style={{ padding: 16 }}>
            {/* Summary Progress Card */}
            <View style={[styles.progressCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.progressCardRow}>
                <View style={styles.progressCircle}>
                  <Text style={[styles.progressCircleNum, { color: colors.primary }]}>
                    {fardDone}/5
                  </Text>
                  <Text style={[styles.progressCircleLabel, { color: colors.textSecondary }]}>الفرائض</Text>
                </View>

                <View style={styles.progressTextCol}>
                  <Text style={[styles.progressTitle, { color: colors.primary }]}>سجل صلواتك اليوم</Text>
                  <Text style={[styles.progressSub, { color: colors.textSecondary }]}>
                    {fardDone === 5 ? 'هنيئاً لك إتمام الفرائض الخمس!' : `أتممت ${fardDone} من أصل 5 صلوات مفروضة`}
                  </Text>
                  <Text style={[styles.sunnahCountText, { color: colors.secondary }]}>
                    السنن والرواتب المكتملة: {sunnahDone}
                  </Text>
                </View>
              </View>
            </View>

            {/* 5 Fard Prayers Checklist */}
            <Text style={[styles.checklistSectionTitle, { color: colors.primary }]}>
              الصلوات الخمس المفروضة
            </Text>
            <View style={[styles.checklistCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {[
                { key: 'fajr', label: 'صلاة الفجر' },
                { key: 'dhuhr', label: 'صلاة الظهر' },
                { key: 'asr', label: 'صلاة العصر' },
                { key: 'maghrib', label: 'صلاة المغرب' },
                { key: 'isha', label: 'صلاة العشاء' },
              ].map((item) => {
                const checked = (tracker as any)[item.key];
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[styles.checkRow, { borderBottomColor: colors.borderLight }]}
                    onPress={() => toggleTrackerItem(item.key as any)}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        {
                          backgroundColor: checked ? colors.primary : colors.surfaceElevated,
                          borderColor: checked ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      {checked && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                    </View>
                    <Text
                      style={[
                        styles.checkLabel,
                        {
                          color: checked ? colors.primary : colors.textPrimary,
                          fontWeight: checked ? '700' : '500',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Sunnah & Nawafil Checklist */}
            <Text style={[styles.checklistSectionTitle, { color: colors.primary, marginTop: 18 }]}>
              السنن الرواتب والنوافل
            </Text>
            <View style={[styles.checklistCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {[
                { key: 'sunnahFajr', label: 'سنة الفجر القبلية (ركعتان)' },
                { key: 'sunnahDhuhr', label: 'رواتب الظهر (٤ قبلها واثنتان بعدها)' },
                { key: 'sunnahMaghrib', label: 'سنة المغرب البعدية (ركعتان)' },
                { key: 'sunnahIsha', label: 'سنة العشاء البعدية (ركعتان)' },
                { key: 'duha', label: 'صلاة الضحى (صلاة الأوابين)' },
                { key: 'witr', label: 'صلاة الوتر وختام الليل' },
              ].map((item) => {
                const checked = (tracker as any)[item.key];
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[styles.checkRow, { borderBottomColor: colors.borderLight }]}
                    onPress={() => toggleTrackerItem(item.key as any)}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        {
                          backgroundColor: checked ? colors.secondary : colors.surfaceElevated,
                          borderColor: checked ? colors.secondary : colors.border,
                        },
                      ]}
                    >
                      {checked && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                    </View>
                    <Text
                      style={[
                        styles.checkLabel,
                        {
                          color: checked ? colors.secondary : colors.textPrimary,
                          fontWeight: checked ? '700' : '500',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Quran Reading Tracker */}
            <Text style={[styles.checklistSectionTitle, { color: colors.primary, marginTop: 18 }]}>
              الورد القرآني اليومي
            </Text>
            <View style={[styles.quranTrackerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.quranCounterRow}>
                <TouchableOpacity
                  style={[styles.stepperBtn, { backgroundColor: colors.surfaceElevated }]}
                  onPress={() => updateQuranPages(1)}
                >
                  <Ionicons name="add" size={20} color={colors.primary} />
                </TouchableOpacity>

                <View style={styles.quranPagesDisplay}>
                  <Text style={[styles.pagesCountNum, { color: colors.primary }]}>
                    {tracker.quranPagesRead}
                  </Text>
                  <Text style={[styles.pagesCountLabel, { color: colors.textSecondary }]}>
                    صفحات مقروءة اليوم
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.stepperBtn, { backgroundColor: colors.surfaceElevated }]}
                  onPress={() => updateQuranPages(-1)}
                >
                  <Ionicons name="remove" size={20} color={colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* TOOL 2: ZAKAT CALCULATOR */}
        {activeTool === 'zakat' && (
          <View style={{ padding: 16 }}>
            {/* Result Breakdown Card */}
            <View
              style={[
                styles.zakatSummaryCard,
                {
                  backgroundColor: zakatResult.isNisabReached ? colors.primary : colors.surface,
                  borderColor: colors.accent,
                },
              ]}
            >
              <Text
                style={[
                  styles.zakatSummaryTitle,
                  { color: zakatResult.isNisabReached ? colors.accentLight : colors.primary },
                ]}
              >
                مقدار الزكاة الواجبة (2.5%)
              </Text>
              <Text
                style={[
                  styles.zakatDueBigNumber,
                  { color: zakatResult.isNisabReached ? '#FFFFFF' : colors.textPrimary },
                ]}
              >
                {zakatResult.zakatDueAmount.toLocaleString('ar-EG')} {zakatInputs.currencySymbol}
              </Text>
              <Text
                style={[
                  styles.zakatStatusSub,
                  { color: zakatResult.isNisabReached ? colors.accentLight : colors.textSecondary },
                ]}
              >
                {zakatResult.statusMessageAr}
              </Text>
            </View>

            {/* Inputs Form */}
            <View style={[styles.zakatFormCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.formHeaderTitle, { color: colors.primary }]}>الأموال والمدخرات النقدية</Text>

              <View style={styles.inputFieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>السيولة النقدية والودائع البنكية</Text>
                <TextInput
                  style={[styles.numericInput, { backgroundColor: colors.surfaceElevated, color: colors.textPrimary, borderColor: colors.border }]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  value={zakatInputs.cashOnHand ? String(zakatInputs.cashOnHand) : ''}
                  onChangeText={(val) =>
                    setZakatInputs((p) => ({ ...p, cashOnHand: parseFloat(val) || 0 }))
                  }
                  textAlign="right"
                />
              </View>

              <Text style={[styles.formHeaderTitle, { color: colors.primary, marginTop: 14 }]}>الذهب والفضة</Text>

              <View style={styles.inputFieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>ذهب عيار 24 (بالغرام)</Text>
                <TextInput
                  style={[styles.numericInput, { backgroundColor: colors.surfaceElevated, color: colors.textPrimary, borderColor: colors.border }]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  value={zakatInputs.gold24kGrams ? String(zakatInputs.gold24kGrams) : ''}
                  onChangeText={(val) =>
                    setZakatInputs((p) => ({ ...p, gold24kGrams: parseFloat(val) || 0 }))
                  }
                  textAlign="right"
                />
              </View>

              <View style={styles.inputFieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>ذهب عيار 21 (بالغرام)</Text>
                <TextInput
                  style={[styles.numericInput, { backgroundColor: colors.surfaceElevated, color: colors.textPrimary, borderColor: colors.border }]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  value={zakatInputs.gold21kGrams ? String(zakatInputs.gold21kGrams) : ''}
                  onChangeText={(val) =>
                    setZakatInputs((p) => ({ ...p, gold21kGrams: parseFloat(val) || 0 }))
                  }
                  textAlign="right"
                />
              </View>

              <View style={styles.inputFieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>ذهب عيار 18 (بالغرام)</Text>
                <TextInput
                  style={[styles.numericInput, { backgroundColor: colors.surfaceElevated, color: colors.textPrimary, borderColor: colors.border }]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  value={zakatInputs.gold18kGrams ? String(zakatInputs.gold18kGrams) : ''}
                  onChangeText={(val) =>
                    setZakatInputs((p) => ({ ...p, gold18kGrams: parseFloat(val) || 0 }))
                  }
                  textAlign="right"
                />
              </View>

              <View style={styles.inputFieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>فضة خالصة (بالغرام)</Text>
                <TextInput
                  style={[styles.numericInput, { backgroundColor: colors.surfaceElevated, color: colors.textPrimary, borderColor: colors.border }]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  value={zakatInputs.silverGrams ? String(zakatInputs.silverGrams) : ''}
                  onChangeText={(val) =>
                    setZakatInputs((p) => ({ ...p, silverGrams: parseFloat(val) || 0 }))
                  }
                  textAlign="right"
                />
              </View>

              <Text style={[styles.formHeaderTitle, { color: colors.primary, marginTop: 14 }]}>عروض التجارة والديون</Text>

              <View style={styles.inputFieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>بضائع وعروض التجارة المعدة للبيع</Text>
                <TextInput
                  style={[styles.numericInput, { backgroundColor: colors.surfaceElevated, color: colors.textPrimary, borderColor: colors.border }]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  value={zakatInputs.tradeGoodsValue ? String(zakatInputs.tradeGoodsValue) : ''}
                  onChangeText={(val) =>
                    setZakatInputs((p) => ({ ...p, tradeGoodsValue: parseFloat(val) || 0 }))
                  }
                  textAlign="right"
                />
              </View>

              <View style={styles.inputFieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>ديون مستحقة لك يُرجى قضاؤها</Text>
                <TextInput
                  style={[styles.numericInput, { backgroundColor: colors.surfaceElevated, color: colors.textPrimary, borderColor: colors.border }]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  value={zakatInputs.debtsOwedToYou ? String(zakatInputs.debtsOwedToYou) : ''}
                  onChangeText={(val) =>
                    setZakatInputs((p) => ({ ...p, debtsOwedToYou: parseFloat(val) || 0 }))
                  }
                  textAlign="right"
                />
              </View>

              <View style={styles.inputFieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>ديون واجبة عليك حالّة السداد (تُخصم)</Text>
                <TextInput
                  style={[styles.numericInput, { backgroundColor: colors.surfaceElevated, color: colors.textPrimary, borderColor: colors.border }]}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  value={zakatInputs.immediateDebtsYouOwe ? String(zakatInputs.immediateDebtsYouOwe) : ''}
                  onChangeText={(val) =>
                    setZakatInputs((p) => ({ ...p, immediateDebtsYouOwe: parseFloat(val) || 0 }))
                  }
                  textAlign="right"
                />
              </View>
            </View>
          </View>
        )}

        {/* TOOL 3: HIJRI CALENDAR */}
        {activeTool === 'calendar' && (
          <View style={{ padding: 16 }}>
            {/* Current Month Navigator */}
            <View style={[styles.calendarNavCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.calendarNavBtn, { backgroundColor: colors.surfaceElevated }]}
                onPress={() => setCalendarOffset((o) => o - 1)}
              >
                <Ionicons name="chevron-back" size={20} color={colors.primary} />
              </TouchableOpacity>

              <View style={styles.calendarCenterTitle}>
                <Text style={[styles.calendarHijriMain, { color: colors.primary }]}>
                  {hijri.formattedAr}
                </Text>
                <Text style={[styles.calendarGregorianSub, { color: colors.textSecondary }]}>
                  {targetDate.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.calendarNavBtn, { backgroundColor: colors.surfaceElevated }]}
                onPress={() => setCalendarOffset((o) => o + 1)}
              >
                <Ionicons name="chevron-forward" size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>

            {/* Fasting & Events Alerts */}
            {hijri.isFastingRecommended && (
              <View style={[styles.fastingAlertCard, { backgroundColor: colors.badgeBackground, borderColor: colors.primary }]}>
                <Ionicons name="leaf" size={24} color={colors.primary} />
                <View style={styles.fastingAlertTextCol}>
                  <Text style={[styles.fastingAlertTitle, { color: colors.primary }]}>
                    {hijri.fastingReasonAr}
                  </Text>
                  <Text style={[styles.fastingAlertSub, { color: colors.textSecondary }]}>
                    من صام يوماً في سبيل الله باعد الله وجهه عن النار سبعين خريفاً.
                  </Text>
                </View>
              </View>
            )}

            {hijri.islamicEventAr && (
              <View style={[styles.fastingAlertCard, { backgroundColor: colors.surface, borderColor: colors.accent }]}>
                <Ionicons name="star" size={24} color={colors.accent} />
                <View style={styles.fastingAlertTextCol}>
                  <Text style={[styles.fastingAlertTitle, { color: colors.primary }]}>
                    {hijri.islamicEventAr}
                  </Text>
                  <Text style={[styles.fastingAlertSub, { color: colors.textSecondary }]}>
                    مناسبة إسلامية مباركة.
                  </Text>
                </View>
              </View>
            )}

            {/* Sunnah Fasting Schedule Guide */}
            <View style={[styles.fastingGuideCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.guideTitle, { color: colors.primary }]}>مواعيد صيام التطوع الثابتة</Text>
              <View style={styles.guideRow}>
                <Ionicons name="checkmark-circle-outline" size={16} color={colors.secondary} />
                <Text style={[styles.guideItem, { color: colors.textPrimary }]}>
                  صيام الإثنين والخميس من كل أسبوع (تُعرض فيهما الأعمال على الله).
                </Text>
              </View>
              <View style={styles.guideRow}>
                <Ionicons name="checkmark-circle-outline" size={16} color={colors.secondary} />
                <Text style={[styles.guideItem, { color: colors.textPrimary }]}>
                  صيام الأيام البيض (13، 14، 15 من كل شهر هجري تعدل صيام الدهر).
                </Text>
              </View>
              <View style={styles.guideRow}>
                <Ionicons name="checkmark-circle-outline" size={16} color={colors.secondary} />
                <Text style={[styles.guideItem, { color: colors.textPrimary }]}>
                  صيام يوم عرفة وعاشوراء وتاسوعاء وستة أيام من شوال.
                </Text>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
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
  segmentedRow: {
    flexDirection: 'row-reverse',
    borderRadius: 14,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressCard: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  progressCardRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 16,
  },
  progressCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#234E38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCircleNum: {
    fontSize: 18,
    fontWeight: '800',
  },
  progressCircleLabel: {
    fontSize: 10,
  },
  progressTextCol: {
    flex: 1,
    alignItems: 'flex-end',
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  progressSub: {
    fontSize: 12,
    marginTop: 2,
  },
  sunnahCountText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  checklistSectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 8,
  },
  checklistCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  checkRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 14,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkLabel: {
    fontSize: 14,
    flex: 1,
    textAlign: 'right',
  },
  quranTrackerCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  quranCounterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quranPagesDisplay: {
    alignItems: 'center',
  },
  pagesCountNum: {
    fontSize: 32,
    fontWeight: '800',
  },
  pagesCountLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  zakatSummaryCard: {
    padding: 20,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    marginBottom: 16,
  },
  zakatSummaryTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  zakatDueBigNumber: {
    fontSize: 32,
    fontWeight: '800',
    marginVertical: 8,
  },
  zakatStatusSub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  zakatFormCard: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
  },
  formHeaderTitle: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 10,
  },
  inputFieldGroup: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 12,
    textAlign: 'right',
    marginBottom: 6,
  },
  numericInput: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
  },
  calendarNavCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 14,
  },
  calendarNavBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarCenterTitle: {
    alignItems: 'center',
  },
  calendarHijriMain: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
  },
  calendarGregorianSub: {
    fontSize: 11,
    marginTop: 3,
  },
  fastingAlertCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    marginBottom: 12,
  },
  fastingAlertTextCol: {
    flex: 1,
    alignItems: 'flex-end',
  },
  fastingAlertTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  fastingAlertSub: {
    fontSize: 11,
    marginTop: 2,
    textAlign: 'right',
  },
  fastingGuideCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
  },
  guideTitle: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 4,
  },
  guideRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  guideItem: {
    fontSize: 12,
    flex: 1,
    textAlign: 'right',
    lineHeight: 18,
  },
});
