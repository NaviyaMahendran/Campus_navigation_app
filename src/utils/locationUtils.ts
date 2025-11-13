import { Location, MapRegion } from '../types';
import { Linking, Platform } from 'react-native';

// Calculate distance between two points using Haversine formula
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Calculate bearing between two points
export const calculateBearing = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const lat1Rad = lat1 * (Math.PI / 180);
  const lat2Rad = lat2 * (Math.PI / 180);
  const y = Math.sin(dLon) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);
  return Math.atan2(y, x) * (180 / Math.PI);
};

// Get direction string from bearing
export const getDirectionString = (bearing: number): string => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(bearing / 45) % 8;
  return directions[index];
};

// Format distance for display
export const formatDistance = (distance: number): string => {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m`;
  }
  return `${distance.toFixed(1)}km`;
};

// Format duration for display
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${Math.round(minutes)}min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);
  return `${hours}h ${remainingMinutes}min`;
};

// Calculate estimated walking time (assuming 5 km/h walking speed)
export const calculateWalkingTime = (distance: number): number => {
  const walkingSpeed = 5; // km/h
  return (distance / walkingSpeed) * 60; // minutes
};

// Check if location is within a certain radius
export const isWithinRadius = (
  centerLat: number,
  centerLon: number,
  targetLat: number,
  targetLon: number,
  radiusKm: number
): boolean => {
  const distance = calculateDistance(centerLat, centerLon, targetLat, targetLon);
  return distance <= radiusKm;
};

// Get region for map display
export const getMapRegion = (
  locations: Location[],
  padding: number = 0.01
): MapRegion => {
  if (locations.length === 0) {
    return {
      latitude: 0,
      longitude: 0,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }

  const lats = locations.map(loc => loc.latitude);
  const lons = locations.map(loc => loc.longitude);

  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLon + maxLon) / 2,
    latitudeDelta: (maxLat - minLat) + padding,
    longitudeDelta: (maxLon - minLon) + padding,
  };
};

// Convert degrees to radians
export const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

// Convert radians to degrees
export const toDegrees = (radians: number): number => {
  return radians * (180 / Math.PI);
};

// Calculate midpoint between two locations
export const getMidpoint = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): { latitude: number; longitude: number } => {
  const lat1Rad = toRadians(lat1);
  const lon1Rad = toRadians(lon1);
  const lat2Rad = toRadians(lat2);
  const lon2Rad = toRadians(lon2);

  const Bx = Math.cos(lat2Rad) * Math.cos(lon2Rad - lon1Rad);
  const By = Math.cos(lat2Rad) * Math.sin(lon2Rad - lon1Rad);

  const midLat = Math.atan2(
    Math.sin(lat1Rad) + Math.sin(lat2Rad),
    Math.sqrt(
      (Math.cos(lat1Rad) + Bx) * (Math.cos(lat1Rad) + Bx) + By * By
    )
  );
  const midLon = lon1Rad + Math.atan2(By, Math.cos(lat1Rad) + Bx);

  return {
    latitude: toDegrees(midLat),
    longitude: toDegrees(midLon),
  };
};

// Open external maps app with navigation to given coordinates
export const openInMaps = async (
  latitude: number,
  longitude: number,
  label?: string
): Promise<void> => {
  try {
    const encodedLabel = label ? encodeURIComponent(label) : undefined;

    if (Platform.OS === 'android') {
      // Prefer route preview (not immediate navigation) with walking mode
      const webDirUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=walking`;
      await Linking.openURL(webDirUrl);
      return;
    }

    // iOS: prefer Google Maps if installed, else Apple Maps with daddr, else web
    const googleMapsUrl = `comgooglemaps://?daddr=${latitude},${longitude}&directionsmode=walking`;
    const canOpenGoogle = await Linking.canOpenURL('comgooglemaps://');
    if (canOpenGoogle) {
      await Linking.openURL(googleMapsUrl);
      return;
    }

    // Apple Maps: use daddr to open directions in walking mode (w)
    const appleMapsUrl = `http://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=w`;
    const canOpenApple = await Linking.canOpenURL('maps://');
    if (canOpenApple) {
      await Linking.openURL(appleMapsUrl);
      return;
    }

    const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    await Linking.openURL(webUrl);
  } catch (error) {
    // Silent fail to avoid crashing UI; callers can choose to Alert if needed
    console.warn('Failed to open maps:', error);
  }
};
