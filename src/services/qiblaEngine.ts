import * as Haptics from 'expo-haptics';

export const KAABA_COORDINATES = {
  latitude: 21.422487,
  longitude: 39.826206,
};

export interface QiblaData {
  qiblaBearing: number;       // Angle in degrees from True North (0-360)
  distanceKm: number;         // Distance to Kaaba in Kilometers
  currentHeading: number;     // Device magnetic heading (0-360)
  relativeAngle: number;      // Difference: (qiblaBearing - currentHeading) normalized (-180 to 180)
  isAligned: boolean;         // True if within +/- 2.5 degrees of Kaaba
}

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;
const toDegrees = (radians: number): number => (radians * 180) / Math.PI;

/**
 * Calculates Great-Circle Qibla Bearing from user location to Holy Kaaba
 */
export const calculateQiblaBearing = (userLat: number, userLng: number): number => {
  const phi1 = toRadians(userLat);
  const phi2 = toRadians(KAABA_COORDINATES.latitude);
  const deltaLambda = toRadians(KAABA_COORDINATES.longitude - userLng);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  let bearing = toDegrees(Math.atan2(y, x));
  return (bearing + 360) % 360;
};

/**
 * Calculates Great-Circle distance to Kaaba using Haversine formula
 */
export const calculateDistanceToKaabaKm = (userLat: number, userLng: number): number => {
  const R = 6371; // Earth's radius in km
  const phi1 = toRadians(userLat);
  const phi2 = toRadians(KAABA_COORDINATES.latitude);
  const deltaPhi = toRadians(KAABA_COORDINATES.latitude - userLat);
  const deltaLambda = toRadians(KAABA_COORDINATES.longitude - userLng);

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
};

/**
 * Low-pass angular smoothing filter to eliminate sensor jitter
 * handles 0/360 wrap-around gracefully
 */
export const smoothAngle = (currentSmooth: number, newRaw: number, alpha = 0.15): number => {
  let diff = ((newRaw - currentSmooth + 540) % 360) - 180;
  return (currentSmooth + alpha * diff + 360) % 360;
};

/**
 * Normalizes relative angle to range [-180, 180]
 */
export const normalizeRelativeAngle = (qiblaBearing: number, deviceHeading: number): number => {
  let diff = qiblaBearing - deviceHeading;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return diff;
};

/**
 * Triggers haptic pulse when perfectly aligned with Kaaba
 */
export const triggerAlignmentHaptic = async (): Promise<void> => {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch {
    // Graceful fallback if haptics unavailable on device
  }
};
