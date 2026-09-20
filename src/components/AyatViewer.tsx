import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { Verse } from '../database/types';

interface AyatViewerProps {
  verse: Verse;
  fontSize: number;
  isPlaying?: boolean;
  isBookmarked?: boolean;
  onPlayAudio?: (verse: Verse) => void;
  onOpenTafseer?: (verse: Verse) => void;
  onToggleBookmark?: (verse: Verse) => void;
}

export const AyatViewer: React.FC<AyatViewerProps> = ({
  verse,
  fontSize,
  isPlaying = false,
  isBookmarked = false,
  onPlayAudio,
  onOpenTafseer,
  onToggleBookmark,
}) => {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isPlaying ? colors.badgeBackground : colors.surface,
          borderColor: isPlaying ? colors.accent : colors.border,
        },
      ]}
    >
      {/* Top Action Bar for Verse */}
      <View style={styles.actionHeader}>
        <View style={styles.actionButtonsRow}>
          {onPlayAudio && (
            <TouchableOpacity
              style={[styles.smallBtn, { backgroundColor: colors.surfaceElevated }]}
              onPress={() => onPlayAudio(verse)}
              accessibilityLabel="استماع للآية"
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play-outline'}
                size={16}
                color={colors.primary}
              />
            </TouchableOpacity>
          )}

          {onOpenTafseer && (
            <TouchableOpacity
              style={[styles.smallBtn, { backgroundColor: colors.surfaceElevated }]}
              onPress={() => onOpenTafseer(verse)}
              accessibilityLabel="تفسير الآية"
            >
              <Ionicons name="reader-outline" size={16} color={colors.primary} />
            </TouchableOpacity>
          )}

          {onToggleBookmark && (
            <TouchableOpacity
              style={[styles.smallBtn, { backgroundColor: colors.surfaceElevated }]}
              onPress={() => onToggleBookmark(verse)}
              accessibilityLabel="حفظ علامة"
            >
              <Ionicons
                name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={16}
                color={isBookmarked ? colors.accent : colors.primary}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Verse Number Emblem */}
        <View style={[styles.emblemBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.emblemText}>{verse.verseNumber}</Text>
        </View>
      </View>

      {/* Uthmani Text Body */}
      <Text
        style={[
          styles.uthmaniText,
          {
            color: colors.textPrimary,
            fontSize,
            lineHeight: fontSize * 2.1,
          },
        ]}
      >
        {verse.textUthmani}
      </Text>

      {verse.sajda && (
        <View style={[styles.sajdaBadge, { backgroundColor: colors.badgeBackground }]}>
          <Text style={[styles.sajdaText, { color: colors.primary }]}>سجدة تلاوة</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginVertical: 6,
    elevation: 1,
  },
  actionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  smallBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  uthmaniText: {
    textAlign: 'right',
    writingDirection: 'rtl',
    fontFamily: Platform.OS === 'ios' ? 'Amiri' : 'serif',
    marginTop: 4,
  },
  sajdaBadge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  sajdaText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
