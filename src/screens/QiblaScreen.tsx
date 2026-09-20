import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Magnetometer } from 'expo-sensors';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { CompassView } from '../components/CompassView';
import {
  calculateQiblaBearing,
  calculateDistanceToKaabaKm,
  smoothAngle,
  normalizeRelativeAngle,
  triggerAlignmentHaptic,
  QiblaData,
} from '../services/qiblaEngine';
import { getUserSettings } from '../database/db';

export const QiblaScreen: React.FC = () => {
  const { colors } = useTheme();
  const settings = getUserSettings();

  const [heading, setHeading] = useState(0);
  const [qiblaBearing, setQiblaBearing] = useState(() =>
    calculateQiblaBearing(settings.latitude, settings.longitude)
  );
  const [distanceKm, setDistanceKm] = useState(() =>
    calculateDistanceToKaabaKm(settings.latitude, settings.longitude)
  );
  const [isSensorAvailable, setIsSensorAvailable] = useState(true);

  const smoothedHeadingRef = useRef(0);
  const lastAlignedRef = useRef(false);

  useEffect(() => {
    let subscription: any = null;

    Magnetometer.isAvailableAsync().then((available) => {
      setIsSensorAvailable(available);
      if (available) {
        Magnetometer.setUpdateInterval(40); // 25 Hz for smooth needle animation
        subscription = Magnetometer.addListener((data) => {
          let angle = 0;
          if (data) {
            let { x, y } = data;
            // Calculate angle in degrees
            angle = Math.atan2(y, x) * (180 / Math.PI);
            angle = (angle + 360) % 360;
          }

          // Apply low-pass filter
          const smooth = smoothAngle(smoothedHeadingRef.current, angle, 0.15);
          smoothedHeadingRef.current = smooth;
          setHeading(smooth);

          // Check Kaaba alignment (+/- 2.5 degrees)
          const rel = normalizeRelativeAngle(qiblaBearing, smooth);
          const isAligned = Math.abs(rel) <= 2.5;

          if (isAligned && !lastAlignedRef.current) {
            triggerAlignmentHaptic();
          }
          lastAlignedRef.current = isAligned;
        });
      }
    });

    return () => {
      if (subscription) subscription.remove();
    };
  }, [qiblaBearing]);

  const relativeAngle = normalizeRelativeAngle(qiblaBearing, heading);
  const isAligned = Math.abs(relativeAngle) <= 2.5;

  const qiblaData: QiblaData = {
    qiblaBearing,
    distanceKm,
    currentHeading: heading,
    relativeAngle,
    isAligned,
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Bar */}
      <View style={[styles.topHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.topTitle, { color: colors.primary }]}>بوصلة القبلة المشرفة</Text>
        <Text style={[styles.topSubtitle, { color: colors.textSecondary }]}>
          معايرة ثلاثية الأبعاد بحساب المثلثات الكروية
        </Text>
      </View>

      {!isSensorAvailable ? (
        <View style={styles.sensorWarningBox}>
          <Ionicons name="warning-outline" size={24} color={colors.accent} />
          <Text style={[styles.sensorWarningText, { color: colors.textPrimary }]}>
            مستشعر البوصلة (Magnetometer) غير متاح على جهازك أو يحتاج إلى إذن الحركة.
          </Text>
        </View>
      ) : null}

      <CompassView qiblaData={qiblaData} cityName={settings.cityName} />

      {/* Calibration Tip */}
      <View style={[styles.tipCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="infinite-outline" size={20} color={colors.primary} />
        <Text style={[styles.tipText, { color: colors.textSecondary }]}>
          للحصول على أعلى دقة، حرّك الهاتف برفق على شكل رقم 8 في الهواء لمعايرة المستشعر المغناطيسي، وابتعد عن الأجهزة الإلكترونية والمعادن.
        </Text>
      </View>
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
  },
  sensorWarningBox: {
    margin: 16,
    padding: 14,
    borderRadius: 14,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
  },
  sensorWarningText: {
    fontSize: 12,
    flex: 1,
    textAlign: 'right',
  },
  tipCard: {
    marginHorizontal: 20,
    marginTop: 'auto',
    marginBottom: 20,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  tipText: {
    fontSize: 11,
    lineHeight: 18,
    flex: 1,
    textAlign: 'right',
  },
});
