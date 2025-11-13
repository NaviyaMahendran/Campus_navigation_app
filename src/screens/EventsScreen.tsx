import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { eventService, Event } from '../services/eventService';
import { getAllLocations } from '../services/mockData';
import { Location } from '../types';

const EventsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [mapLocations, setMapLocations] = useState<Location[]>([]);

  useEffect(() => {
    loadEvents();
    // Load map locations for navigation
    const locations = getAllLocations();
    setMapLocations(locations);
  }, []);

  useEffect(() => {
    filterEvents();
  }, [searchQuery, events]);

  const loadEvents = async () => {
    const data = await eventService.getAllEvents();
    setEvents(data);
  };

  const filterEvents = () => {
    if (!searchQuery.trim()) {
      setFilteredEvents(events);
    } else {
      const filtered = events.filter(event =>
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredEvents(filtered);
    }
  };

  const handleNavigate = (event: Event) => {
    // Find matching location in mockData.ts by name matching
    const location = mapLocations.find(loc => 
      loc.name === event.location || 
      loc.name.includes(event.location) ||
      event.location.includes(loc.name) ||
      // Try partial matching for common terms
      (event.location.toLowerCase().includes('main') && loc.name.toLowerCase().includes('main')) ||
      (event.location.toLowerCase().includes('auditorium') && loc.name.toLowerCase().includes('auditorium')) ||
      (event.location.toLowerCase().includes('cafeteria') && loc.name.toLowerCase().includes('cafeteria')) ||
      (event.location.toLowerCase().includes('building') && loc.name.toLowerCase().includes('building')) ||
      (event.location.toLowerCase().includes('block') && loc.name.toLowerCase().includes('block'))
    );
    
    if (location) {
      // Open Google Maps with walking directions using coordinates from mockData.ts
      const url = Platform.select({
        ios: `comgooglemaps://?daddr=${location.latitude},${location.longitude}&directionsmode=walking`,
        android: `google.navigation:q=${location.latitude},${location.longitude}&mode=w`,
        default: `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}&travelmode=walking`
      });
      
      if (url) {
        Linking.openURL(url).catch(() => {
          // Fallback to web Google Maps if app is not installed
          const fallbackUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}&travelmode=walking`;
          Linking.openURL(fallbackUrl).catch(() => {
            Alert.alert('Error', 'Could not open maps. Please make sure you have a maps application installed.');
          });
        });
      }
    } else {
      // If no matching location found, show a message
      Alert.alert('Navigation Not Available', `Could not find navigation data for "${event.location}". Please contact the event organizer for directions.`);
    }
  };

  const EventItem = ({ event }: { event: Event }) => {
    // Check if there's a matching location in mockData.ts
    const location = mapLocations.find(loc => 
      loc.name === event.location || 
      loc.name.includes(event.location) ||
      event.location.includes(loc.name) ||
      // Try partial matching for common terms
      (event.location.toLowerCase().includes('main') && loc.name.toLowerCase().includes('main')) ||
      (event.location.toLowerCase().includes('auditorium') && loc.name.toLowerCase().includes('auditorium')) ||
      (event.location.toLowerCase().includes('cafeteria') && loc.name.toLowerCase().includes('cafeteria')) ||
      (event.location.toLowerCase().includes('building') && loc.name.toLowerCase().includes('building')) ||
      (event.location.toLowerCase().includes('block') && loc.name.toLowerCase().includes('block'))
    );
    
    const hasNavigation = !!location;
    console.log('Event:', event.title, 'Location:', event.location, 'Has navigation:', hasNavigation, 'Matched location:', location?.name);
    
    return (
      <View style={styles.eventItem}>
        <Text style={styles.eventTime}>{event.time}</Text>
        <View style={styles.eventContent}>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.eventLocation}>{event.location}</Text>
          {event.description && (
            <Text style={styles.eventDescription}>{event.description}</Text>
          )}
          {event.today && (
            <Text style={styles.todayBadge}>📅 Today's Event</Text>
          )}
          <Text style={styles.eventDate}>{event.date}</Text>
          <TouchableOpacity 
            style={styles.navigateButton}
            onPress={() => handleNavigate(event)}
          >
            <Text style={styles.navigateButtonText}>
              🗺️ {hasNavigation ? 'Navigate' : 'Find Location'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>All Events</Text>
          <View style={styles.headerSpacer} />
        </View>
        
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search events by title, location, or description..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                style={styles.clearButton}
              >
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>
            Campus Events
          </Text>
          <Text style={styles.welcomeSubtitle}>
            Discover all upcoming and ongoing events on campus
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Events ({filteredEvents.length})
          </Text>
          {filteredEvents.length === 0 ? (
            <Text style={styles.noEvents}>
              {searchQuery ? 'No events match your search.' : 'No events available.'}
            </Text>
          ) : (
            filteredEvents.map(event => (
              <EventItem key={event.id} event={event} />
            ))
          )}
        </View>

        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>Events Summary</Text>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>📅 Total Events</Text>
            <Text style={styles.statusValue}>{events.length}</Text>
          </View>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>🎯 Today's Events</Text>
            <Text style={styles.statusValue}>{events.filter(e => e.today).length}</Text>
          </View>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>🔍 Search Results</Text>
            <Text style={styles.statusValue}>{filteredEvents.length}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 15,
    paddingHorizontal: 15,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
    width: 34, // Same width as back button for centering
  },
  searchContainer: {
    marginTop: 5,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  searchIcon: {
    marginRight: 10,
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    marginLeft: 10,
    padding: 2,
  },
  clearIcon: {
    fontSize: 16,
    color: '#666',
  },
  content: { flex: 1 },
  welcomeSection: { paddingHorizontal: 15, paddingTop: 20, paddingBottom: 10 },
  welcomeTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  welcomeSubtitle: { fontSize: 16, color: '#666' },
  card: { 
    backgroundColor: 'white', 
    margin: 15, 
    padding: 20, 
    borderRadius: 16, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 8, 
    elevation: 4 
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  eventItem: { 
    flexDirection: 'row', 
    paddingVertical: 12, 
    borderBottomWidth: StyleSheet.hairlineWidth, 
    borderBottomColor: '#eee' 
  },
  eventTime: { 
    fontSize: 14, 
    color: '#4A90E2', 
    fontWeight: '600', 
    width: 60, 
    marginRight: 15 
  },
  eventContent: { flex: 1 },
  eventTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  eventLocation: { fontSize: 14, color: '#666', marginTop: 2 },
  eventDescription: { 
    fontSize: 13, 
    color: '#888', 
    marginTop: 4,
    fontStyle: 'italic'
  },
  todayBadge: {
    fontSize: 12,
    color: '#28a745',
    fontWeight: '600',
    marginTop: 4,
  },
  eventDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  noEvents: { 
    textAlign: 'center', 
    color: '#666', 
    fontStyle: 'italic',
    paddingVertical: 20 
  },
  statusCard: { 
    backgroundColor: '#f8f9fa', 
    margin: 15, 
    padding: 20, 
    borderRadius: 16, 
    borderWidth: 1, 
    borderColor: '#e9ecef' 
  },
  statusTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  statusItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingVertical: 8 
  },
  statusLabel: { fontSize: 14, color: '#666' },
  statusValue: { fontSize: 14, color: '#28a745', fontWeight: '500' },
  navigateButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  navigateButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default EventsScreen;
