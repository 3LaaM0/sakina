import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { Tafseer, Verse } from '../database/types';

interface TafseerSheetProps {
  visible: boolean;
  verse: Verse | null;
  tafseer: Tafseer | null;
  surahNameAr?: string;
  onClose: () => void;
}

export const TafseerSheet: React.FC<TafseerSheetProps> = ({
  visible,
  verse,
  tafseer,
  surahNameAr,
  onClose,
}) => {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<'muyassar' | 'saadi'>('muyassar');

  if (!verse) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={[styles.sheetContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {/* Header Bar */}
          <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.closeBtn, { backgroundColor: colors.badgeBackground }]}
              onPress={onClose}
              accessibilityLabel="إغلاق التفسير"
            >
              <Ionicons name="close" size={20} color={colors.primary} />
            </TouchableOpacity>

            <View style={styles.headerTitleGroup}>
              <Text style={[styles.sheetTitle, { color: colors.primary }]}>
                تفسير الآية {verse.verseNumber}
              </Text>
              {surahNameAr && (
                <Text style={[styles.surahSubtitle, { color: colors.textSecondary }]}>
                  سورة {surahNameAr}
                </Text>
              )}
            </View>
          </View>

          {/* Tafseer Selector Tabs */}
          <View style={[styles.tabsRow, { backgroundColor: colors.surfaceElevated }]}>
            <TouchableOpacity
              style={[
                styles.tabBtn,
                activeTab === 'muyassar' && {
                  backgroundColor: colors.primary,
                },
              ]}
              onPress={() => setActiveTab('muyassar')}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: activeTab === 'muyassar' ? '#FFFFFF' : colors.textSecondary,
                    fontWeight: activeTab === 'muyassar' ? '700' : '500',
                  },
                ]}
              >
                التفسير الميسر
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tabBtn,
                activeTab === 'saadi' && {
                  backgroundColor: colors.primary,
                },
              ]}
              onPress={() => setActiveTab('saadi')}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: activeTab === 'saadi' ? '#FFFFFF' : colors.textSecondary,
                    fontWeight: activeTab === 'saadi' ? '700' : '500',
                  },
                ]}
              >
                تفسير السعدي
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
            {/* The Verse Quotation */}
            <View style={[styles.verseQuoteBox, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
              <Text style={[styles.verseQuoteText, { color: colors.textPrimary }]}>
                {verse.textUthmani}
              </Text>
            </View>

            {/* Tafseer Body Text */}
            <View style={styles.explanationBox}>
              <Text style={[styles.explanationText, { color: colors.textPrimary }]}>
                {tafseer
                  ? activeTab === 'muyassar'
                    ? tafseer.tafseerMuyassar
                    : tafseer.tafseerSaadi
                  : 'جارٍ جلب التفسير المعتمد لهذه الآية الكريمة...'}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 29, 26, 0.65)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    maxHeight: '80%',
    minHeight: 400,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  headerTitleGroup: {
    alignItems: 'flex-end',
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  surahSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  tabsRow: {
    flexDirection: 'row-reverse',
    borderRadius: 14,
    padding: 4,
    marginVertical: 14,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 13,
  },
  contentScroll: {
    flex: 1,
  },
  verseQuoteBox: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  verseQuoteText: {
    fontSize: 18,
    lineHeight: 34,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
  },
  explanationBox: {
    paddingBottom: 24,
  },
  explanationText: {
    fontSize: 15,
    lineHeight: 28,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
