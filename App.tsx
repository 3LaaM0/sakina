import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Modal, I18nManager } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { initDatabase } from './src/database/db';
import { BottomNav, TabKey } from './src/components/BottomNav';
import { HomeScreen } from './src/screens/HomeScreen';
import { QuranScreen } from './src/screens/QuranScreen';
import { QiblaScreen } from './src/screens/QiblaScreen';
import { AthkarScreen } from './src/screens/AthkarScreen';
import { MutoonScreen } from './src/screens/MutoonScreen';
import { ToolsScreen } from './src/screens/ToolsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { requestNotificationPermissions } from './src/services/notifications';

// Ensure RTL layout if supported
try {
  if (!I18nManager.isRTL) {
    // I18nManager.allowRTL(true);
  }
} catch {}

const MainAppContent: React.FC = () => {
  const { colors, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await initDatabase();
        await requestNotificationPermissions();
      } catch (e) {
        console.warn('App initialization error:', e);
      } finally {
        setIsReady(true);
      }
    }

    prepare();
  }, []);

  if (!isReady) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={colors.background} />

      <View style={styles.screenContainer}>
        {activeTab === 'home' && (
          <HomeScreen
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}
        {activeTab === 'quran' && <QuranScreen />}
        {activeTab === 'qibla' && <QiblaScreen />}
        {activeTab === 'athkar' && <AthkarScreen />}
        {activeTab === 'mutoon' && <MutoonScreen />}
        {activeTab === 'tools' && <ToolsScreen />}
      </View>

      <BottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />

      {/* Settings Modal */}
      <Modal visible={settingsOpen} animationType="slide" onRequestClose={() => setSettingsOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <SettingsScreen onClose={() => setSettingsOpen(false)} />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <MainAppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  screenContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
