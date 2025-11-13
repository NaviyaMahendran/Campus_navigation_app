import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { eventService } from '../services/eventService';
import { locationService, Location } from '../services/locationService';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext'; // Import useAuth

type RootStackParamList = {
  Home: undefined;
  Events: undefined;
  Map: undefined;
  DepartmentSearch: undefined;
  Timetable: undefined;
  Admin: undefined; // Add Admin to RootStackParamList
  Posts: undefined; // Add Posts to RootStackParamList
};

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { userRole, session } = useAuth(); // Use useAuth to get userRole and session
  const [searchQuery, setSearchQuery] = useState('');
  const [locations, setLocations] = useState<Location[]>([]);

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    const data = await locationService.getAllLocations();
    setLocations(data);
  };

  const QuickAction = ({ title, color, onPress }: { title: string; color: string; onPress?: () => void }) => (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <LinearGradient colors={[color, color + 'DD']} style={styles.quickActionGradient}>
        <Text style={styles.quickActionIcon}>📱</Text>
      </LinearGradient>
      <Text style={styles.quickActionLabel}>{title}</Text>
    </TouchableOpacity>
  );

  const LocationItem = ({ location }: { location: Location }) => (
    <TouchableOpacity style={styles.locationItem}>
      <View style={styles.locationContent}>
        <Text style={styles.locationTitle}>{location.title}</Text>
        <Text style={styles.locationSubtitle}>{location.subtitle}</Text>
      </View>
    </TouchableOpacity>
  );

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: () => authService.signOut(), style: 'destructive' }
      ]
    );
  };

  const handleQuickAction = (action: string) => {
    if (userRole === 'admin') {
      if (action === 'Manage') {
        navigation.navigate('Admin'); // Directly navigate to Admin screen
      } else {
        Alert.alert('Coming Soon', `${action} feature will be available soon for Admin!`);
      }
    } else if (userRole === 'student') {
      if (action === 'Events') {
        navigation.navigate('Events');
      } else if (action === 'Map') {
        navigation.navigate('Map');
      } else if (action === 'Departments') {
        navigation.navigate('DepartmentSearch');
      } else if (action === 'Timetable') {
        navigation.navigate('Timetable');
      } else if (action === 'Lost & Found') {
        navigation.navigate('Posts'); // Directly navigate to Posts screen
      } else {
        Alert.alert('Coming Soon', `${action} feature will be available soon for Student!`);
      }
    } else {
      Alert.alert('Access Denied', 'Please log in to access this feature.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Campus Navigation</Text>
          <TouchableOpacity style={styles.profileButton} onPress={handleLogout}>
            <Text style={styles.profileIcon}>🚪</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search buildings, rooms, events..."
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
            Welcome, {userRole === 'admin' ? 'Administrator' : (userRole === 'student' && session?.user?.email) ? session.user.email.split('@')[0] : 'Guest'}!
          </Text>
          <Text style={styles.welcomeSubtitle}>
            {userRole === 'admin' 
              ? 'Manage campus navigation and user access' 
              : 'Find your way around campus with ease'
            }
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Actions</Text>
          <View style={styles.quickActionsRow}>
            {userRole === 'student' ? (
              <>
                <QuickAction 
                  title="Events" 
                  color="#4A90E2" 
                  onPress={() => handleQuickAction('Events')}
                />
                <QuickAction 
                  title="Map" 
                  color="#7ED321" 
                  onPress={() => handleQuickAction('Map')}
                />
                <QuickAction 
                  title="Departments" 
                  color="#F5A623" 
                  onPress={() => handleQuickAction('Departments')}
                />
                <QuickAction 
                  title="Timetable" 
                  color="#BD10E0" 
                  onPress={() => handleQuickAction('Timetable')}
                />
                <QuickAction 
                  title="Lost & Found" 
                  color="#D0021B" 
                  onPress={() => handleQuickAction('Lost & Found')}
                />
              </>
            ) : userRole === 'admin' ? (
              <>
                <QuickAction 
                  title="Manage" 
                  color="#4A90E2" 
                  onPress={() => handleQuickAction('Manage')}
                />
                <QuickAction 
                  title="Settings" 
                  color="#F5A623" 
                  onPress={() => handleQuickAction('Settings')}
                />
              </>
            ) : (
              <Text style={styles.noActions}>Log in to see quick actions.</Text>
            )}
          </View>
        </View>



        <View style={styles.card}>
          <Text style={styles.cardTitle}>Popular Locations ({locations.length})</Text>
          {locations.length === 0 ? (
            <Text style={styles.noLocations}>No locations available.</Text>
          ) : (
            locations.map(location => (
              <LocationItem key={location.id} location={location} />
            ))
          )}
        </View>

        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>App Status</Text>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>📍 Location Services</Text>
            <Text style={styles.statusValue}>Available</Text>
          </View>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>🗺️ Map Integration</Text>
            <Text style={styles.statusValue}>Available</Text>
          </View>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>🔔 Notifications</Text>
            <Text style={styles.statusValue}>Enabled</Text>
          </View>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>🗃️ Supabase Integration</Text>
            <Text style={styles.statusValue}>Enabled</Text>
          </View>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>👤 User Type</Text>
            <Text style={styles.statusValue}>{userRole === 'admin' ? 'Administrator' : userRole === 'student' ? 'Student' : 'Guest'}</Text>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  profileButton: {
    padding: 5,
  },
  profileIcon: {
    fontSize: 24,
    color: 'white',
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
  quickActionsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  quickAction: { alignItems: 'center', flex: 1 },
  quickActionGradient: { 
    width: 60, 
    height: 60, 
    borderRadius: 30, 
    justifyContent: 'center', 
    alignItems: 'center',
    marginBottom: 8 
  },
  quickActionIcon: { fontSize: 24 },
  quickActionLabel: { fontSize: 12, color: '#333', fontWeight: '500' },
  locationItem: { 
    paddingVertical: 12, 
    borderBottomWidth: StyleSheet.hairlineWidth, 
    borderBottomColor: '#eee' 
  },
  locationContent: { flex: 1 },
  locationTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  locationSubtitle: { fontSize: 14, color: '#666', marginTop: 2 },
  noLocations: { 
    textAlign: 'center', 
    color: '#666', 
    fontStyle: 'italic',
    paddingVertical: 20 
  },
  noActions: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    paddingVertical: 20,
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
  statusValue: { fontSize: 14, color: '#28a745', fontWeight: '500' }
});

export default HomeScreen;
