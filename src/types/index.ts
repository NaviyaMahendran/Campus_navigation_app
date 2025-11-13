export interface Location {
  id: string;
  name: string;
  type: 'building' | 'room' | 'facility' | 'event' | 'hospital';
  latitude: number;
  longitude: number;
  floor?: number;
  building?: string;
  description?: string;
  image?: string;
  accessibility?: boolean;
  tags: string[];
}

export interface Building {
  id: string;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  floors: number;
  description: string;
  image: string;
  departments: string[];
  facilities: string[];
  accessibility: boolean;
}

export interface Hospital {
  id: string;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  floors: number;
  description: string;
  image?: string;
  tags: string[];
  departments: string[];
  facilities: string[];
  accessibility: boolean;
}

export interface Room {
  id: string;
  name: string;
  number: string;
  buildingId: string;
  floor: number;
  type: 'classroom' | 'lab' | 'office' | 'library' | 'cafeteria' | 'bathroom';
  capacity?: number;
  equipment?: string[];
  schedule?: Schedule[];
}

export interface Schedule {
  day: string;
  startTime: string;
  endTime: string;
  subject: string;
  instructor: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'faculty' | 'staff' | 'visitor';
  department?: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  accessibilityMode: boolean;
  preferredRouteType: 'fastest' | 'shortest' | 'accessible';
  notifications: boolean;
  darkMode: boolean;
}

export interface NavigationRoute {
  id: string;
  startLocation: Location;
  endLocation: Location;
  waypoints: Location[];
  distance: number;
  duration: number;
  accessibility: boolean;
  instructions: NavigationInstruction[];
}

export interface NavigationInstruction {
  step: number;
  instruction: string;
  distance: number;
  duration: number;
  maneuver: 'turn-left' | 'turn-right' | 'straight' | 'arrive';
  location?: Location;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  location: Location;
  startTime: Date;
  endTime: Date;
  organizer: string;
  attendees?: string[];
  category: string;
}

export interface SearchResult {
  type: 'location' | 'building' | 'room' | 'event'| 'hospital';
  item: Location | Building | Room | Event ;
  relevance: number;
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export interface QRCodeData {
  type: 'location' | 'building' | 'room';
  id: string;
  floor?: number;
}

export interface BeaconData {
  id: string;
  location: Location;
  signalStrength: number;
  floor: number;
}
