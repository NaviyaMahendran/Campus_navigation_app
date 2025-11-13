// Map configuration file for MapMyIndia (Mappls)
// Get your free MapMyIndia access token from: https://www.mapmyindia.com/api/dashboard

export const MAP_CONFIG = {
  // Replace this with your actual MapMyIndia access token
  // You can get a free token from: https://www.mapmyindia.com/api/dashboard
  MAPMYINDIA_ACCESS_TOKEN: 'your_mapmyindia_token_here',
  
  // MapMyIndia license key (also free)
  MAPMYINDIA_LICENSE_KEY: 'your_license_key_here',
  
  // Default map style
  DEFAULT_MAP_STYLE: 'standard',
  
  // Alternative map styles
  MAP_STYLES: {
    STANDARD: 'standard',
    SATELLITE: 'satellite',
    HYBRID: 'hybrid',
    TERRAIN: 'terrain',
  },
  
  // Campus center coordinates 
  CAMPUS_CENTER: {
    latitude: 11.0779,
    longitude: 76.9890,
  },
  
  // Default zoom levels
  ZOOM_LEVELS: {
    CAMPUS_OVERVIEW: 15,
    BUILDING_DETAIL: 17,
    ROOM_DETAIL: 19,
    USER_LOCATION: 16,
  },
  
  // Marker colors for different location types
  MARKER_COLORS: {
    BUILDING: '#4A90E2',
    FACILITY: '#7ED321',
    EVENT: '#F5A623',
    ROOM: '#BD10E0',
    USER_LOCATION: '#4A90E2',
  },
  
  // Animation durations (in milliseconds)
  ANIMATION_DURATION: 1000,
};

// Supabase configuration (fill in your project details)
export const SUPABASE_CONFIG = {
  URL: 'https://rzosposbwiomihrnclss.supabase.co',
  ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ6b3Nwb3Nid2lvbWlocm5jbHNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY4ODIzNjksImV4cCI6MjA3MjQ1ODM2OX0.OrLxFAbmIblHieGVkX4LMC0WQEWgVivrRk9hAA1j3ns',
};

// Instructions for setting up MapMyIndia:
// 1. Go to https://www.mapmyindia.com/api/dashboard
// 2. Create a free account (no payment required)
// 3. Create a new project
// 4. Get your access token and license key
// 5. Replace the placeholders above with your actual tokens
// 6. The free tier includes generous limits for development and small-scale use
