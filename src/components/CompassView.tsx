import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { QiblaData } from '../services/qiblaEngine';

interface CompassViewProps {
  qiblaData: QiblaData;
  cityName?: string;
}

export const CompassView: React.FC<CompassViewProps> = ({ qiblaData, cityName }) => {
  const { colors } = useTheme();

  const { qiblaBearing, distanceKm, currentHeading, relativeAngle, isAligned } = qiblaData;

  // The dial rotates opposite to device heading (-currentHeading)
  // The Kaaba indicator points to the relative angle
  const dialRotation = `${-Math.round(currentHeading)}deg`;
  const kaabaNeedleRotation = `${Math.round(relativeAngle)}deg`;

  return (
    <View style={styles.container}>
      {/* Alignment Status Banner */}
      <View
        style={[
          styles.alignmentBanner,
          {
            backgroundColor: isAligned ? colors.primary : colors.surface,
            borderColor: isAligned ? colors.accent : colors.border,
          },
        ]}
      >
        <Ionicons
          name={isAligned ? 'checkmark-circle' : 'compass-outline'}
          size={20}
          color={isAligned ? colors.accentLight : colors.textSecondary}
        />
        <Text
          style={[
            styles.alignmentText,
            { color: isAligned ? '#FFFFFF' : colors.textPrimary, fontWeight: isAligned ? '700' : '500' },
          ]}
        >
          {isAligned
            ? 'أنت باتجاه القبلة الشريفة تماماً'
            : `وجّه الهاتف نحو الزاوية ${Math.round(qiblaBearing)}°`}
        </Text>
      </View>

      {/* Main 3D Compass Housing */}
      <View
        style={[
          styles.compassHousing,
          {
            backgroundColor: colors.surfaceElevated,
            borderColor: isAligned ? colors.primary : colors.border,
            shadowColor: isAligned ? colors.primary : colors.cardShadow,
          },
        ]}
      >
        {/* Rotating Dial */}
        <View
          style={[
            styles.rotatingDial,
            {
              borderColor: colors.border,
              transform: [{ rotate: dialRotation }],
            },
          ]}
        >
          {/* Cardinal Directions */}
          <Text style={[styles.cardinalNorth, { color: colors.primary }]}>N</Text>
          <Text style={[styles.cardinalEast, { color: colors.textSecondary }]}>E</Text>
          <Text style={[styles.cardinalSouth, { color: colors.textSecondary }]}>S</Text>
          <Text style={[styles.cardinalWest, { color: colors.textSecondary }]}>W</Text>

          {/* Compass Ticks */}
          <View style={[styles.tickNorth, { backgroundColor: colors.primary }]} />
          <View style={[styles.tickEast, { backgroundColor: colors.border }]} />
          <View style={[styles.tickSouth, { backgroundColor: colors.border }]} />
          <View style={[styles.tickWest, { backgroundColor: colors.border }]} />
        </View>

        {/* Central Kaaba Needle Pointing in Relative Angle */}
        <View
          style={[
            styles.needleContainer,
            {
              transform: [{ rotate: kaabaNeedleRotation }],
            },
          ]}
        >
          {/* Holy Kaaba Icon Emblem */}
          <View style={[styles.kaabaEmblem, { backgroundColor: colors.primary, borderColor: colors.accent }]}>
            <Ionicons name="cube-outline" size={18} color={colors.accentLight} />
          </View>
          <View
            style={[
              styles.needlePointer,
              {
                borderBottomColor: isAligned ? colors.primary : colors.accent,
              },
            ]}
          />
          <View style={[styles.needleTail, { backgroundColor: colors.border }]} />
        </View>

        {/* Fixed Center Pivot Ring */}
        <View
          style={[
            styles.centerPivot,
            {
              backgroundColor: colors.surface,
              borderColor: isAligned ? colors.accent : colors.border,
            },
          ]}
        >
          <Text style={[styles.angleCenterText, { color: colors.primary }]}>
            {Math.round(currentHeading)}°
          </Text>
        </View>
      </View>

      {/* Metrics Row */}
      <View style={styles.metricsRow}>
        <View style={[styles.metricCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>زاوية القبلة</Text>
          <Text style={[styles.metricValue, { color: colors.primary }]}>{Math.round(qiblaBearing)}°</Text>
        </View>

        <View style={[styles.metricCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>المسافة إلى مكة</Text>
          <Text style={[styles.metricValue, { color: colors.primary }]}>
            {distanceKm.toLocaleString('ar-EG')} كم
          </Text>
        </View>
      </View>

      {cityName && (
        <Text style={[styles.cityFooter, { color: colors.textSecondary }]}>
          الحسابات مبنية على إحداثيات: {cityName}
        </Text>
      )}
    </View>
  );
};

const COMPASS_SIZE = 280;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  alignmentBanner: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
    marginBottom: 20,
  },
  alignmentText: {
    fontSize: 14,
  },
  compassHousing: {
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
    borderRadius: COMPASS_SIZE / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  rotatingDial: {
    width: COMPASS_SIZE - 20,
    height: COMPASS_SIZE - 20,
    borderRadius: (COMPASS_SIZE - 20) / 2,
    borderWidth: 1,
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardinalNorth: {
    position: 'absolute',
    top: 8,
    fontWeight: '800',
    fontSize: 16,
  },
  cardinalEast: {
    position: 'absolute',
    right: 10,
    fontWeight: '600',
    fontSize: 14,
  },
  cardinalSouth: {
    position: 'absolute',
    bottom: 8,
    fontWeight: '600',
    fontSize: 14,
  },
  cardinalWest: {
    position: 'absolute',
    left: 10,
    fontWeight: '600',
    fontSize: 14,
  },
  tickNorth: {
    position: 'absolute',
    top: 0,
    width: 3,
    height: 10,
    borderRadius: 1.5,
  },
  tickEast: {
    position: 'absolute',
    right: 0,
    width: 10,
    height: 2,
  },
  tickSouth: {
    position: 'absolute',
    bottom: 0,
    width: 2,
    height: 10,
  },
  tickWest: {
    position: 'absolute',
    left: 0,
    width: 10,
    height: 2,
  },
  needleContainer: {
    width: 60,
    height: COMPASS_SIZE - 40,
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kaabaEmblem: {
    position: 'absolute',
    top: -10,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 4,
  },
  needlePointer: {
    position: 'absolute',
    top: 22,
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 80,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  needleTail: {
    position: 'absolute',
    bottom: 30,
    width: 4,
    height: 60,
    borderRadius: 2,
  },
  centerPivot: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    elevation: 3,
  },
  angleCenterText: {
    fontSize: 15,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginTop: 24,
    width: '90%',
  },
  metricCard: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  cityFooter: {
    fontSize: 12,
    marginTop: 14,
  },
});
