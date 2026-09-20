import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

export type TabKey = 'home' | 'quran' | 'qibla' | 'athkar' | 'mutoon' | 'tools';

interface BottomNavProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

interface NavItem {
  key: TabKey;
  titleAr: string;
  iconActive: keyof typeof Ionicons.glyphMap;
  iconInactive: keyof typeof Ionicons.glyphMap;
}

const NAV_ITEMS: NavItem[] = [
  { key: 'home', titleAr: 'الرئيسية', iconActive: 'home', iconInactive: 'home-outline' },
  { key: 'quran', titleAr: 'المصحف', iconActive: 'book', iconInactive: 'book-outline' },
  { key: 'qibla', titleAr: 'القبلة', iconActive: 'compass', iconInactive: 'compass-outline' },
  { key: 'athkar', titleAr: 'الأذكار', iconActive: 'hand-left', iconInactive: 'hand-left-outline' },
  { key: 'mutoon', titleAr: 'المتون', iconActive: 'library', iconInactive: 'library-outline' },
  { key: 'tools', titleAr: 'الأدوات', iconActive: 'grid', iconInactive: 'grid-outline' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      ]}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.key;
        const iconName = isActive ? item.iconActive : item.iconInactive;
        const tintColor = isActive ? colors.primary : colors.textMuted;

        return (
          <TouchableOpacity
            key={item.key}
            style={styles.navButton}
            onPress={() => onSelectTab(item.key)}
            activeOpacity={0.7}
            accessibilityLabel={item.titleAr}
          >
            <View style={[styles.iconWrapper, isActive && { backgroundColor: colors.badgeBackground }]}>
              <Ionicons name={iconName} size={22} color={tintColor} />
            </View>
            <Text
              style={[
                styles.navLabel,
                {
                  color: tintColor,
                  fontWeight: isActive ? '700' : '500',
                },
              ]}
            >
              {item.titleAr}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 8,
    shadowColor: '#1C261F',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  navButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  iconWrapper: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  navLabel: {
    fontSize: 11,
    marginTop: 2,
  },
});
