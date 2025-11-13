import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import * as ExpoLocation from 'expo-location';
import { getAllLocations, mockBuildings, mockLocations, mockHospitals } from '../services/mockData';
import { Location, Building } from '../types';
import { MAP_CONFIG } from '../config/mapConfig';
import { openInMaps } from '../utils/locationUtils';

const MapScreen: React.FC = () => {
  const navigation = useNavigation();
  const webViewRef = useRef<WebView>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | Building | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [mapType, setMapType] = useState<'streets' | 'satellite' | 'hybrid'>('streets');

  const allLocations = getAllLocations();
  const screenWidth = Dimensions.get('window').width;

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await ExpoLocation.getCurrentPositionAsync({
          accuracy: ExpoLocation.Accuracy.High,
        });
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } else {
        console.log('Location permission denied');
      }
    } catch (error) {
      console.log('Location permission denied or error:', error);
    }
  };

  const centerOnUserLocation = () => {
    if (userLocation && webViewRef.current) {
      const script = `
        map.setView([${userLocation.latitude}, ${userLocation.longitude}], 16);
        true;
      `;
      webViewRef.current.injectJavaScript(script);
    } else {
      Alert.alert('Location', 'Unable to get your current location. Please enable location services.');
    }
  };

  const centerOnCampus = () => {
    if (webViewRef.current) {
      const script = `
        map.setView([${MAP_CONFIG.CAMPUS_CENTER.latitude}, ${MAP_CONFIG.CAMPUS_CENTER.longitude}], 15);
        true;
      `;
      webViewRef.current.injectJavaScript(script);
    }
  };

  const toggleMapStyle = () => {
    const mapTypes: Array<'streets' | 'satellite' | 'hybrid'> = ['streets', 'satellite', 'hybrid'];
    const currentIndex = mapTypes.indexOf(mapType);
    const nextIndex = (currentIndex + 1) % mapTypes.length;
    setMapType(mapTypes[nextIndex]);
    
    if (webViewRef.current) {
      const newMapType = mapTypes[nextIndex];
      let tileLayer;
      
      switch (newMapType) {
        case 'satellite':
          tileLayer = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
          break;
        case 'hybrid':
          tileLayer = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
          break;
        default:
          tileLayer = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      }
      
      const script = `
        map.removeLayer(tileLayer);
        tileLayer = L.tileLayer('${tileLayer}', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(map);
        true;
      `;
      webViewRef.current.injectJavaScript(script);
    }
  };

  const getMarkerColor = (type: string) => {
    switch (type) {
      case 'building':
        return '#4A90E2';
      case 'facility':
        return '#7ED321';
      case 'event':
        return '#F5A623';
      case 'hospital':
        return '#E74C3C';
      default:
        return '#BD10E0';
    }
  };

  // Create HTML content for the map
  const createMapHTML = () => {
    const campusLat = MAP_CONFIG.CAMPUS_CENTER.latitude;
    const campusLng = MAP_CONFIG.CAMPUS_CENTER.longitude;
    
    // Create markers data
    const buildingMarkers = mockBuildings.map(building => ({
      lat: building.latitude,
      lng: building.longitude,
      name: building.name,
      code: building.code,
      description: building.description,
      type: 'building',
      color: getMarkerColor('building')
    }));

    const facilityMarkers = mockLocations.map(location => ({
      lat: location.latitude,
      lng: location.longitude,
      name: location.name,
      description: location.description,
      tags: location.tags,
      type: 'facility',
      color: getMarkerColor('facility')
    }));

    const hospitalMarkers = mockHospitals.map(hospital => ({
      lat: hospital.latitude,
      lng: hospital.longitude,
      name: hospital.name,
      description: hospital.description,
      tags: hospital.tags,
      type: 'hospital',
      color: getMarkerColor('hospital')
    }));

    const allMarkers = [...buildingMarkers, ...facilityMarkers, ...hospitalMarkers];

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          body { margin: 0; padding: 0; }
          #map { width: 100%; height: 100vh; touch-action: pan-x pan-y; }
          .custom-popup {
            font-family: Arial, sans-serif;
            max-width: 200px;
          }
          .custom-popup h3 {
            margin: 0 0 5px 0;
            color: #333;
            font-size: 14px;
          }
          .custom-popup p {
            margin: 5px 0;
            color: #666;
            font-size: 12px;
          }
          .custom-popup .tags {
            font-style: italic;
            color: #999;
            font-size: 11px;
          }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const map = L.map('map').setView([${campusLat}, ${campusLng}], 15);
          
          const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
          }).addTo(map);

          const markers = ${JSON.stringify(allMarkers)};
          
          markers.forEach(marker => {
            const icon = L.divIcon({
              className: 'custom-marker',
              html:
      '<div style="background-color: ' +
      marker.color +
      '; width: 30px; height: 30px; border-radius: 50%; border: 2px solid white; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">' +
      (marker.type === 'building'
        ? '🏢'
        : marker.type === 'hospital'
        ? '🏥'
        : '📍') +
      '</div>',
              iconSize: [30, 30],
              iconAnchor: [15, 15]
            });

            const popupContent = '<div class="custom-popup">' +
              '<h3>' + marker.name + '</h3>' +
              (marker.code ? '<p><strong>' + marker.code + '</strong></p>' : '') +
              '<p>' + marker.description + '</p>' +
              (marker.tags ? '<p class="tags">' + marker.tags.join(', ') + '</p>' : '') +
              '<button id="navbtn_" style="margin-top:8px;padding:8px 10px;background:#4A90E2;color:#fff;border:none;border-radius:6px;cursor:pointer;">Navigate</button>' +
              '</div>';

            const leafletMarker = L.marker([marker.lat, marker.lng], { icon: icon })
              .addTo(map)
              .bindPopup(popupContent);

            leafletMarker.on('popupopen', function(e) {
              const btn = document.querySelector('.leaflet-popup-content button');
              if (btn) {
                btn.addEventListener('click', function() {
                  const payload = { type: 'navigate', lat: marker.lat, lng: marker.lng, name: marker.name };
                  if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                    window.ReactNativeWebView.postMessage(JSON.stringify(payload));
                  }
                });
              }
            });
          });

          // Add user location if available
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(function(position) {
              const userIcon = L.divIcon({
                className: 'user-marker',
                html: '<div style="background-color: #4A90E2; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
                iconSize: [20, 20],
                iconAnchor: [10, 10]
              });
              
              L.marker([position.coords.latitude, position.coords.longitude], { icon: userIcon })
                .addTo(map)
                .bindPopup('Your Location');
            });
          }
        </script>
      </body>
      </html>
    `;
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Campus Map</Text>
          <View style={styles.headerSpacer} />
        </View>
      </LinearGradient>

      {/* Map Container */}
      <View style={styles.mapContainer}>
        <WebView
          ref={webViewRef}
          source={{ html: createMapHTML() }}
          style={styles.map}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          scalesPageToFit={true}
          scrollEnabled={true}
          overScrollMode="always"
          nestedScrollEnabled={true}
          onMessage={(event) => {
            try {
              const data = JSON.parse(event.nativeEvent.data);
              if (data && data.type === 'navigate' && typeof data.lat === 'number' && typeof data.lng === 'number') {
                openInMaps(data.lat, data.lng, data.name);
              }
            } catch (e) {
              // noop
            }
          }}
        />

        {/* Map Controls */}
        <View style={styles.mapControls}>
          <TouchableOpacity style={styles.controlButton} onPress={centerOnUserLocation}>
            <Text style={styles.controlButtonText}>📍</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={centerOnCampus}>
            <Text style={styles.controlButtonText}>🏫</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={toggleMapStyle}>
            <Text style={styles.controlButtonText}>🗺️</Text>
          </TouchableOpacity>
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <Text style={styles.legendTitle}>Legend</Text>
          <View style={styles.legendItem}>
            <View style={[styles.legendMarker, { backgroundColor: '#4A90E2' }]}>
              <Text style={styles.legendIcon}>🏢</Text>
            </View>
            <Text style={styles.legendText}>Buildings</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendMarker, { backgroundColor: '#7ED321' }]}>
              <Text style={styles.legendIcon}>📍</Text>
            </View>
            <Text style={styles.legendText}>Facilities</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendMarker, { backgroundColor: '#E74C3C' }]}>
              <Text style={styles.legendIcon}>🏥</Text>
            </View>
             <Text style={styles.legendText}>Hospital</Text>
            </View>

        </View>
      </View>

      {/* Selected Location Info */}
      {selectedLocation && (
        <View style={styles.locationInfo}>
          <View style={styles.locationInfoHeader}>
            <Text style={styles.locationInfoTitle}>{selectedLocation.name}</Text>
            <TouchableOpacity onPress={() => setSelectedLocation(null)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.locationInfoDescription}>
            {selectedLocation.description || 'No description available'}
          </Text>
          {'departments' in selectedLocation && (
            <Text style={styles.locationInfoDetails}>
              Departments: {selectedLocation.departments.join(', ')}
            </Text>
          )}
          {'facilities' in selectedLocation && (
            <Text style={styles.locationInfoDetails}>
              Facilities: {selectedLocation.facilities.join(', ')}
            </Text>
          )}
          {'tags' in selectedLocation && (
            <Text style={styles.locationInfoDetails}>
              Tags: {selectedLocation.tags.join(', ')}
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 15,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 5,
  },
  backIcon: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 34,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapControls: {
    position: 'absolute',
    right: 15,
    top: 15,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  controlButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 2,
    borderRadius: 6,
    backgroundColor: '#f8f9fa',
  },
  controlButtonText: {
    fontSize: 18,
  },
  legend: {
    position: 'absolute',
    left: 15,
    bottom: 15,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 120,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  legendMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  legendIcon: {
    fontSize: 10,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  locationInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    maxHeight: 200,
  },
  locationInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  locationInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  closeButton: {
    fontSize: 20,
    color: '#999',
    padding: 5,
  },
  locationInfoDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  locationInfoDetails: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
});

export default MapScreen;
