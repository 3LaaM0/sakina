import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useTheme } from '../theme/ThemeContext';
import { getUserSettings, updateUserSettings } from '../database/db';
import { UserSettings } from '../database/types';
import { OFFLINE_CITIES, OfflineCity } from '../services/prayerCalculator';
import { MUADHIN_LIST } from '../services/audioPlayer';

interface SettingsScreenProps {
  onClose: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onClose }) => {
  const { colors, isDark, toggleTheme } = useTheme();
  const [settings, setSettings] = useState<UserSettings>(() => getUserSettings());
  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [muadhinModalVisible, setMuadhinModalVisible] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const saveSetting = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    updateUserSettings({ [key]: value });
  };

  const handleDetectGPS = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        saveSetting('latitude', loc.coords.latitude);
        saveSetting('longitude', loc.coords.longitude);
        saveSetting('cityName', 'الموقع الحالي (GPS)');
      }
    } catch {
      // fallback
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSelectCity = (city: OfflineCity) => {
    saveSetting('latitude', city.latitude);
    saveSetting('longitude', city.longitude);
    saveSetting('cityName', `${city.nameAr}، ${city.countryAr}`);
    setCityModalVisible(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.topHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.closeBtn, { backgroundColor: colors.surfaceElevated }]}
          onPress={onClose}
          accessibilityLabel="إغلاق الإعدادات"
        >
          <Ionicons name="close" size={22} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: colors.primary }]}>إعدادات التطبيق</Text>
      </View>

      <ScrollView style={{ flex: 1, padding: 16 }} showsVerticalScrollIndicator={false}>
        {/* SECTION 1: CALCULATION METHOD & LOCATION */}
        <Text style={[styles.sectionHeading, { color: colors.primary }]}>طريقة الحساب والموقع</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {/* City Selection */}
          <TouchableOpacity
            style={[styles.rowItem, { borderBottomColor: colors.borderLight }]}
            onPress={() => setCityModalVisible(true)}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            <View style={styles.rowRightCol}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>المدينة المحددة</Text>
              <Text style={[styles.rowSub, { color: colors.primary }]}>{settings.cityName}</Text>
            </View>
          </TouchableOpacity>

          {/* GPS Button */}
          <TouchableOpacity
            style={[styles.rowItem, { borderBottomColor: colors.borderLight }]}
            onPress={handleDetectGPS}
          >
            <Ionicons name="locate-outline" size={20} color={colors.primary} />
            <View style={styles.rowRightCol}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                {locationLoading ? 'جارٍ تحديد موقعك...' : 'تحديد الموقع تلقائياً بالـ GPS'}
              </Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                {settings.latitude.toFixed(4)}, {settings.longitude.toFixed(4)}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Calculation Authority */}
          <View style={styles.multiChoiceBlock}>
            <Text style={[styles.blockTitle, { color: colors.textPrimary }]}>طريقة حساب المواقيت</Text>
            {[
              { id: 'Egyptian', label: 'الهيئة المصرية العامة للمساحة (افتراضي)' },
              { id: 'UmmAlQura', label: 'جامعة أم القرى (مكة المكرمة)' },
              { id: 'MWL', label: 'رابطة العالم الإسلامي' },
              { id: 'Karachi', label: 'جامعة العلوم الإسلامية بكراتشي' },
              { id: 'ISNA', label: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)' },
            ].map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.choiceRow,
                  settings.calculationMethod === method.id && {
                    backgroundColor: colors.badgeBackground,
                  },
                ]}
                onPress={() => saveSetting('calculationMethod', method.id)}
              >
                <View
                  style={[
                    styles.radioCircle,
                    {
                      borderColor:
                        settings.calculationMethod === method.id ? colors.primary : colors.border,
                    },
                  ]}
                >
                  {settings.calculationMethod === method.id && (
                    <View style={[styles.radioFill, { backgroundColor: colors.primary }]} />
                  )}
                </View>
                <Text
                  style={[
                    styles.choiceText,
                    {
                      color:
                        settings.calculationMethod === method.id
                          ? colors.primary
                          : colors.textPrimary,
                      fontWeight: settings.calculationMethod === method.id ? '700' : '500',
                    },
                  ]}
                >
                  {method.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Asr Madhab Toggle */}
          <View style={[styles.multiChoiceBlock, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderLight }]}>
            <Text style={[styles.blockTitle, { color: colors.textPrimary }]}>مذهب حساب صلاة العصر</Text>
            <View style={styles.asrToggleRow}>
              <TouchableOpacity
                style={[
                  styles.asrOption,
                  settings.asrJuristic === 'Shafii' && { backgroundColor: colors.primary },
                ]}
                onPress={() => saveSetting('asrJuristic', 'Shafii')}
              >
                <Text
                  style={[
                    styles.asrText,
                    { color: settings.asrJuristic === 'Shafii' ? '#FFFFFF' : colors.textPrimary },
                  ]}
                >
                  الجمهور (الشافعي والمالكي والحنبلي)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.asrOption,
                  settings.asrJuristic === 'Hanafi' && { backgroundColor: colors.primary },
                ]}
                onPress={() => saveSetting('asrJuristic', 'Hanafi')}
              >
                <Text
                  style={[
                    styles.asrText,
                    { color: settings.asrJuristic === 'Hanafi' ? '#FFFFFF' : colors.textPrimary },
                  ]}
                >
                  الحنفي (ظل الشيء مثليه)
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* SECTION 2: AZAN & NOTIFICATIONS */}
        <Text style={[styles.sectionHeading, { color: colors.primary, marginTop: 20 }]}>
          صوت الأذان والتنبيهات
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {/* Muadhin Selector */}
          <TouchableOpacity
            style={[styles.rowItem, { borderBottomColor: colors.borderLight }]}
            onPress={() => setMuadhinModalVisible(true)}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            <View style={styles.rowRightCol}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>صوت الأذان المفضل</Text>
              <Text style={[styles.rowSub, { color: colors.primary }]}>
                {MUADHIN_LIST.find((m) => m.id === settings.selectedMuadhin)?.nameAr ||
                  'الشيخ عبد الباسط'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Pre-Azan Reminder Toggle */}
          <View style={[styles.switchRow, { borderBottomColor: colors.borderLight }]}>
            <Switch
              value={settings.enablePreAzanAlert}
              onValueChange={(val) => saveSetting('enablePreAzanAlert', val)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.accent}
            />
            <View style={styles.rowRightCol}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>تنبيه هادئ قبل الأذان</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                قبل الموعد بـ {settings.preAzanReminderMinutes} دقيقة للاستعداد
              </Text>
            </View>
          </View>

          {/* Azan Notification Toggle */}
          <View style={styles.switchRow}>
            <Switch
              value={settings.enableAzanSound}
              onValueChange={(val) => saveSetting('enableAzanSound', val)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.accent}
            />
            <View style={styles.rowRightCol}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>إشعارات الأذان المجدولة</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                تنبيهات محلية منتظمة دون استهلاك للبطارية
              </Text>
            </View>
          </View>
        </View>

        {/* SECTION 3: APPEARANCE & HAPTICS */}
        <Text style={[styles.sectionHeading, { color: colors.primary, marginTop: 20 }]}>
          المظهر والاهتزازات
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.switchRow, { borderBottomColor: colors.borderLight }]}>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.accent}
            />
            <View style={styles.rowRightCol}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>الوضع الليلي (Desert Slate)</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                {isDark ? 'مفعل: مريح للعين في صلاة الفجر والليل' : 'معطل: رمل الصحراء الناعم'}
              </Text>
            </View>
          </View>

          <View style={styles.switchRow}>
            <Switch
              value={settings.enableHaptics}
              onValueChange={(val) => saveSetting('enableHaptics', val)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.accent}
            />
            <View style={styles.rowRightCol}>
              <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>النبض اللمسي (Haptics)</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                اهتزاز دقيق عند محاذاة القبلة والتسبيح
              </Text>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* City Selector Modal */}
      <Modal visible={cityModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setCityModalVisible(false)}>
                <Ionicons name="close" size={22} color={colors.primary} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.primary }]}>اختر مدينتك (دون إنترنت)</Text>
            </View>

            <FlatList
              data={OFFLINE_CITIES}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.cityItem, { borderBottomColor: colors.borderLight }]}
                  onPress={() => handleSelectCity(item)}
                >
                  <Text style={[styles.cityCountry, { color: colors.textSecondary }]}>{item.countryAr}</Text>
                  <Text style={[styles.cityName, { color: colors.textPrimary }]}>{item.nameAr}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Muadhin Selector Modal */}
      <Modal visible={muadhinModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setMuadhinModalVisible(false)}>
                <Ionicons name="close" size={22} color={colors.primary} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.primary }]}>اختر صوت المؤذن</Text>
            </View>

            <FlatList
              data={MUADHIN_LIST}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.muadhinItem,
                    settings.selectedMuadhin === item.id && { backgroundColor: colors.badgeBackground },
                  ]}
                  onPress={() => {
                    saveSetting('selectedMuadhin', item.id);
                    setMuadhinModalVisible(false);
                  }}
                >
                  <Text style={[styles.muadhinLoc, { color: colors.textSecondary }]}>{item.locationAr}</Text>
                  <Text style={[styles.muadhinName, { color: colors.primary }]}>{item.nameAr}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 8,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowRightCol: {
    alignItems: 'flex-end',
    flex: 1,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 11,
    marginTop: 2,
  },
  multiChoiceBlock: {
    padding: 16,
  },
  blockTitle: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 10,
  },
  choiceRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 12,
    marginBottom: 4,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioFill: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  choiceText: {
    fontSize: 13,
    flex: 1,
    textAlign: 'right',
  },
  asrToggleRow: {
    gap: 8,
    marginTop: 6,
  },
  asrOption: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  asrText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 29, 26, 0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '75%',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  cityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cityCountry: {
    fontSize: 12,
  },
  cityName: {
    fontSize: 15,
    fontWeight: '600',
  },
  muadhinItem: {
    padding: 14,
    borderRadius: 14,
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  muadhinName: {
    fontSize: 15,
    fontWeight: '700',
  },
  muadhinLoc: {
    fontSize: 11,
    marginTop: 2,
  },
});
