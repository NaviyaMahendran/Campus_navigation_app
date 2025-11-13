# Campus Navigation App

A comprehensive React Native mobile application for campus navigation, featuring interactive maps, building information, event management, and more.

## Features

- 🗺️ **Interactive Campus Map** - Powered by OpenStreetMap with real-time location tracking
- 🏢 **Building Directory** - Complete information about campus buildings and facilities
- 📅 **Event Management** - View and manage campus events
- 🕒 **Timetable System** - Class schedules and room bookings
- 🔍 **Search Functionality** - Find buildings, rooms, and events quickly
- 📱 **Responsive Design** - Optimized for both iOS and Android
- ♿ **Accessibility Features** - Support for accessibility needs

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- React Native development environment

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd campus-navigation-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Map Setup (No configuration required)**
   
   The app uses OpenStreetMap with WebView, which works perfectly in Expo Go:
   
   - No API keys or tokens required
   - Works immediately in Expo Go
   - Free and open-source mapping solution
   - Multiple map styles (streets, satellite, hybrid)

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on device/simulator**
   ```bash
   # For iOS
   npm run ios
   
   # For Android
   npm run android
   
   # For web
   npm run web
   ```

## Map Feature Setup

The map feature is powered by OpenStreetMap with WebView and includes:

- **Interactive Campus Map** with building markers
- **Real-time Location Tracking** (requires location permissions)
- **Multiple Map Styles** (streets, satellite, dark, light)
- **Building Information** with detailed callouts
- **Facility Markers** for points of interest
- **User Location** with custom marker
- **Map Controls** for navigation and style switching

### Map Configuration

All map settings are configurable in `src/config/mapConfig.ts`:

- Map styles and themes (streets, satellite, hybrid)
- Campus center coordinates
- Zoom levels for different views
- Marker colors and animations
- WebView-based implementation for Expo Go compatibility

### Location Permissions

The app requests location permissions to:
- Show user's current location on the map
- Provide navigation features
- Enable location-based services

## Project Structure

```
src/
├── components/          # Reusable UI components
├── config/             # Configuration files
│   ├── mapConfig.ts    # Map settings and tokens
│   ├── departmentConfig.ts
│   └── timetableConfig.ts
├── screens/            # Main app screens
│   ├── HomeScreen.tsx
│   ├── MapScreen.tsx   # Interactive map
│   ├── LoginScreen.tsx
│   └── ...
├── services/           # Data and API services
│   ├── mockData.ts     # Sample campus data
│   └── ...
├── types/              # TypeScript type definitions
└── utils/              # Utility functions
```

## Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser

## Dependencies

### Core Dependencies
- `expo` - React Native development platform
- `@react-navigation/native` - Navigation library
- `react-native-webview` - WebView for map integration
- `expo-location` - Location services
- `expo-linear-gradient` - Gradient backgrounds
- `react-native-safe-area-context` - Safe area handling

### Development Dependencies
- `typescript` - Type safety
- `@types/react` - React type definitions

## OpenStreetMap with WebView

The app uses OpenStreetMap with WebView which includes:
- Completely free and open-source
- Works perfectly in Expo Go
- Multiple map styles (streets, satellite, hybrid)
- No API keys or payment required
- Built-in location services

Perfect for development and production use.

## Troubleshooting

### Map Not Loading
1. Ensure you have an active internet connection
2. Check if OpenStreetMap is accessible in your region
3. Verify WebView permissions are enabled

### Location Not Working
1. Grant location permissions when prompted
2. Check device location settings
3. Ensure location services are enabled

### Build Issues
1. Clear npm cache: `npm cache clean --force`
2. Delete node_modules and reinstall: `rm -rf node_modules && npm install`
3. Reset Expo cache: `expo r -c`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the OpenStreetMap documentation
3. Create an issue in the repository

---

**Note**: This is a demo application with mock data. For production use, replace mock data with real API endpoints and implement proper authentication and data management.
