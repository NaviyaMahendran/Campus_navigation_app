import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { authService } from '../services/authService';
import { getSupabaseClient } from '../services/supabaseClient';
import { eventService, Event } from '../services/eventService';
import { locationService, Location as LocationInterface } from '../services/locationService';
import { postService, Post } from '../services/postService';
import { timetableService, Room, Course, TimeSlot } from '../services/timetableService';
import { useAuth } from '../context/AuthContext'; // Import useAuth
import { getAllLocations } from '../services/mockData';
import { Location } from '../types';

type TabType = 'events' | 'locations' | 'posts' | 'timetable';
type EditType = 'events' | 'locations' | 'room' | 'course' | 'slot';

const AdminScreen: React.FC = () => {
  const navigation = useNavigation();
  const { session, userRole, loading } = useAuth(); // Use useAuth to get session, userRole, loading
  const [activeTab, setActiveTab] = useState<TabType>('events');
  const [events, setEvents] = useState<Event[]>([]);
  const [locations, setLocations] = useState<LocationInterface[]>([]);
  const [mapLocations, setMapLocations] = useState<Location[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEventLocation, setSelectedEventLocation] = useState<string>('');
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [editingLocation, setEditingLocation] = useState<LocationInterface | null>(null);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    time: '',
    location: '',
    description: '',
    date: '',
    subtitle: '',
    today: false
  });
  const [roomForm, setRoomForm] = useState<{ name: string; building: string; floor: string; capacity: string; type: Room['type']; equipment: string; isAvailable: boolean }>({
    name: '', building: '', floor: '', capacity: '', type: 'classroom', equipment: '', isAvailable: true
  });
  const [courseForm, setCourseForm] = useState<{ name: string; instructor: string; department: string; credits: string; description: string; maxStudents: string; currentStudents: string }>({
    name: '', instructor: '', department: '', credits: '', description: '', maxStudents: '', currentStudents: ''
  });
  const [slotForm, setSlotForm] = useState<{ day: TimeSlot['day'] | ''; startTime: string; endTime: string; roomId: string; courseId: string; type: TimeSlot['type'] | '' }>({
    day: '', startTime: '', endTime: '', roomId: '', courseId: '', type: ''
  });

  useEffect(() => {
    if (loading) return; // Don't proceed if auth is still loading

    if (!session || userRole !== 'admin') {
      // Not logged in or not an admin, force re-auth on admin route
      // @ts-ignore
      navigation.replace('AdminAuth');
      return;
    }

    (async () => {
      await loadEvents();
      await loadLocations();
      await loadPosts();
      await loadTimetable();
      // Load map locations for event location picker
      const mapLocationData = getAllLocations();
      setMapLocations(mapLocationData);
    })();

    // Listen for auth state changes to react to logout instantly
    const client = getSupabaseClient();
    let unsub: (() => void) | undefined;
    if (client && client.auth && client.auth.onAuthStateChange) {
      const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
        // @ts-ignore
        if (!session) navigation.replace('AdminAuth');
      });
      unsub = () => listener.subscription.unsubscribe();
    }

    return () => {
      if (unsub) unsub();
    };
  }, [loading, session, userRole]); // Add loading, session, userRole to dependencies

  const handleSignOut = async () => {
    await authService.signOut();
    // App.tsx will now handle the navigation after signOut due to global auth listener
    // Hard reset the stack to ensure no back navigation to Admin
    // @ts-ignore
    // navigation.reset({ index: 0, routes: [{ name: 'AdminAuth' }] });
  };

  const loadEvents = async () => {
    const data = await eventService.getAllEvents();
    setEvents(data);
  };

  const loadLocations = async () => {
    const data = await locationService.getAllLocations();
    setLocations(data);
  };

  const loadPosts = async () => {
    const data = await postService.getAllPosts();
    setPosts(data);
  };

  const loadTimetable = async () => {
    const [roomsData, coursesData, timeSlotsData] = await Promise.all([
      timetableService.getAllRooms(),
      timetableService.getAllCourses(),
      timetableService.getAllTimeSlots(),
    ]);
    setRooms(roomsData);
    setCourses(coursesData);
    setTimeSlots(timeSlotsData);
  };

  const resetForm = () => {
    // Auto-populate with current date and time
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0]; // Format: YYYY-MM-DD
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    
    setFormData({
      title: '',
      time: timeStr,
      location: '',
      description: '',
      date: dateStr,
      subtitle: '',
      today: false // Will be auto-calculated
    });
    setSelectedEventLocation('');
    setEditingEvent(null);
    setEditingLocation(null);
    setEditingRoom(null);
    setEditingCourse(null);
    setEditingSlot(null);
  };

  const handleAddEvent = async () => {
    if (!formData.title || !formData.time || !formData.location || !formData.date) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Auto-calculate if event is today
    const today = new Date().toISOString().split('T')[0];
    const isToday = formData.date === today;
    console.log('Adding event - Date:', formData.date, 'Today:', today, 'IsToday:', isToday);

    try {
      await eventService.addEvent({
        title: formData.title,
        time: formData.time,
        location: formData.location, // Use the custom location as the primary location
        description: formData.description,
        date: formData.date,
        today: isToday
      });
      await loadEvents();
      setShowAddModal(false);
      resetForm();
      Alert.alert('Success', 'Event added successfully!');
    } catch (e: any) {
      Alert.alert('Add Event Failed', e?.message || 'Could not add event. Ensure you are logged in and have permission.');
    }
  };

  const handleAddLocation = async () => {
    if (!formData.title || !formData.subtitle) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      await locationService.addLocation({
        title: formData.title,
        subtitle: formData.subtitle,
        description: formData.description
      });
      await loadLocations();
      setShowAddModal(false);
      resetForm();
      Alert.alert('Success', 'Location added successfully!');
    } catch (e: any) {
      Alert.alert('Add Location Failed', e?.message || 'Could not add location. Ensure you are logged in and have permission.');
    }
  };

  const handleEditEvent = async () => {
    if (!editingEvent || !formData.title || !formData.time || !formData.location || !formData.date) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Auto-calculate if event is today
    const today = new Date().toISOString().split('T')[0];
    const isToday = formData.date === today;
    console.log('Editing event - Date:', formData.date, 'Today:', today, 'IsToday:', isToday);

    try {
      await eventService.updateEvent(editingEvent.id, {
        title: formData.title,
        time: formData.time,
        location: formData.location, // Use the custom location as the primary location
        description: formData.description,
        date: formData.date,
        today: isToday
      });
      await loadEvents();
      setShowAddModal(false);
      resetForm();
      Alert.alert('Success', 'Event updated successfully!');
    } catch (e: any) {
      Alert.alert('Update Event Failed', e?.message || 'Could not update event. Ensure you are logged in and have permission.');
    }
  };

  const handleEditLocation = async () => {
    if (!editingLocation || !formData.title || !formData.subtitle) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      await locationService.updateLocation(editingLocation.id, {
        title: formData.title,
        subtitle: formData.subtitle,
        description: formData.description
      });
      await loadLocations();
      setShowAddModal(false);
      resetForm();
      Alert.alert('Success', 'Location updated successfully!');
    } catch (e: any) {
      Alert.alert('Update Location Failed', e?.message || 'Could not update location. Ensure you are logged in and have permission.');
    }
  };

  const handleDeleteEvent = async (event: Event) => {
    try {
      await eventService.removeEvent(event.id);
      await loadEvents();
    } catch (e: any) {
      Alert.alert('Delete Failed', e?.message || 'Could not delete event. Please try again.');
    }
  };

  const handleDeleteLocation = async (location: LocationInterface) => {
    try {
      await locationService.removeLocation(location.id);
      await loadLocations();
    } catch (e: any) {
      Alert.alert('Delete Failed', e?.message || 'Could not delete location. Please try again.');
    }
  };

  const handleDeletePost = async (post: Post) => {
    try {
      await postService.removePost(post.id);
      await loadPosts();
    } catch (e: any) {
      Alert.alert('Delete Failed', e?.message || 'Could not delete post. Please try again.');
    }
  };

  const handleDeleteRoom = async (room: Room) => {
    try {
      await timetableService.removeRoomDb(room.id);
      await loadTimetable();
    } catch (e: any) {
      Alert.alert('Delete Failed', e?.message || 'Could not delete room. Please try again.');
    }
  };

  const handleDeleteCourse = async (course: Course) => {
    try {
      await timetableService.removeCourseDb(course.id);
      await loadTimetable();
    } catch (e: any) {
      Alert.alert('Delete Failed', e?.message || 'Could not delete course. Please try again.');
    }
  };

  const handleDeleteTimeSlot = async (timeSlot: TimeSlot) => {
    try {
      await timetableService.removeTimeSlotDb(timeSlot.id);
      await loadTimetable();
    } catch (e: any) {
      Alert.alert('Delete Failed', e?.message || 'Could not delete time slot. Please try again.');
    }
  };

  const openEditModal = (item: Event | LocationInterface | Room | Course | TimeSlot, type: EditType) => {
    if (type === 'events') {
      const event = item as Event;
      setEditingEvent(event);
      setSelectedEventLocation(event.location);
      setFormData({
        title: event.title,
        time: event.time,
        location: event.location,
        description: event.description || '',
        date: event.date,
        subtitle: '',
        today: event.today
      });
    } else if (type === 'locations') {
      const location = item as LocationInterface;
      setEditingLocation(location);
      setFormData({
        title: location.title,
        subtitle: location.subtitle,
        description: location.description || '',
        time: '',
        location: '',
        date: '',
        today: false
      });
    } else if (type === 'room') {
      const room = item as Room;
      setEditingRoom(room);
      setRoomForm({
        name: room.name,
        building: room.building,
        floor: room.floor,
        capacity: String(room.capacity),
        type: room.type,
        equipment: room.equipment ? room.equipment.join(', ') : '',
        isAvailable: room.isAvailable,
      });
    } else if (type === 'course') {
      const course = item as Course;
      setEditingCourse(course);
      setCourseForm({
        name: course.name,
        instructor: course.instructor,
        department: course.department,
        credits: String(course.credits),
        description: course.description,
        maxStudents: String(course.maxStudents),
        currentStudents: String(course.currentStudents),
      });
    } else if (type === 'slot') {
      const slot = item as TimeSlot;
      setEditingSlot(slot);
      setSlotForm({
        day: slot.day,
        startTime: slot.startTime,
        endTime: slot.endTime,
        roomId: slot.roomId,
        courseId: slot.courseId,
        type: slot.type,
      });
    }
    setShowAddModal(true);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const EventItem = ({ event }: { event: Event }) => {
    console.log('EventItem rendered for:', event.title);
    return (
      <View style={styles.itemContainer}>
        <View style={styles.itemContent}>
          <Text style={styles.itemTitle}>{event.title}</Text>
          <Text style={styles.itemTime}>{event.time}</Text>
          <Text style={styles.itemLocation}>{event.location}</Text>
          {event.description && (
            <Text style={styles.itemDescription}>{event.description}</Text>
          )}
          {event.today && (
            <Text style={styles.todayBadge}>📅 Today's Event</Text>
          )}
        </View>
        <View style={styles.itemActions}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.editButton]} 
            onPress={() => {
              console.log('Edit button pressed for event:', event.id);
              openEditModal(event, 'events');
            }}
          >
            <Text style={styles.actionButtonText}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]} 
            onPress={async () => {
              await handleDeleteEvent(event);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.actionButtonText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const LocationItem = ({ location }: { location: LocationInterface }) => (
    <View style={styles.itemContainer}>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{location.title}</Text>
        <Text style={styles.itemSubtitle}>{location.subtitle}</Text>
        {location.description && (
          <Text style={styles.itemDescription}>{location.description}</Text>
        )}
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]} 
          onPress={() => openEditModal(location, 'locations')}
        >
          <Text style={styles.actionButtonText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]} 
          onPress={async () => {
            await handleDeleteLocation(location);
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.actionButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const PostItem = ({ post }: { post: Post }) => (
    <View style={styles.itemContainer}>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{post.title}</Text>
        <Text style={styles.itemTime}>{formatDate(post.createdAt)}</Text>
        <Text style={styles.itemDescription}>{post.description}</Text>
        <Text style={styles.itemLocation}>📍 Last seen near: {post.lastSeenNear}</Text>
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]} 
          onPress={async () => {
            await handleDeletePost(post);
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.actionButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const RoomItem = ({ room }: { room: Room }) => (
    <View style={styles.itemContainer}>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{room.name}</Text>
        <Text style={styles.itemSubtitle}>{room.building} • {room.floor}</Text>
        <Text style={styles.itemDescription}>Capacity: {room.capacity} • Type: {room.type}</Text>
        {room.equipment && room.equipment.length > 0 && (
          <Text style={styles.itemEquipment}>Equipment: {room.equipment.join(', ')}</Text>
        )}
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]} 
          onPress={() => openEditModal(room, 'room')}
        >
          <Text style={styles.actionButtonText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]} 
          onPress={async () => {
            await handleDeleteRoom(room);
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.actionButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const CourseItem = ({ course }: { course: Course }) => (
    <View style={styles.itemContainer}>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{course.name}</Text>
        <Text style={styles.itemSubtitle}>Instructor: {course.instructor}</Text>
        <Text style={styles.itemDescription}>{course.description}</Text>
        <Text style={styles.itemLocation}>Department: {course.department} • Credits: {course.credits}</Text>
        <Text style={styles.itemCapacity}>Students: {course.currentStudents}/{course.maxStudents}</Text>
      </View>
      <View style={styles.itemActions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]} 
          onPress={() => openEditModal(course, 'course')}
        >
          <Text style={styles.actionButtonText}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]} 
          onPress={async () => {
            await handleDeleteCourse(course);
          }}
          activeOpacity={0.7}
        >
          <Text style={styles.actionButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const TimeSlotItem = ({ timeSlot }: { timeSlot: TimeSlot }) => {
    const room = rooms.find(r => r.id === timeSlot.roomId);
    const course = courses.find(c => c.id === timeSlot.courseId);
    
    return (
      <View style={styles.itemContainer}>
        <View style={styles.itemContent}>
          <Text style={styles.itemTitle}>{timeSlot.day} • {timeSlot.startTime} - {timeSlot.endTime}</Text>
          <Text style={styles.itemSubtitle}>Type: {timeSlot.type}</Text>
          <Text style={styles.itemDescription}>
            Room: {room?.name || `ID: ${timeSlot.roomId}`} • Course: {course?.name || `ID: ${timeSlot.courseId}`}
          </Text>
          <Text style={styles.itemLocation}>Instructor: {course?.instructor || timeSlot.instructorId || 'Not assigned'}</Text>
          {timeSlot.isBooked && (
            <Text style={styles.todayBadge}>📅 Booked</Text>
          )}
        </View>
        <View style={styles.itemActions}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.editButton]} 
            onPress={() => openEditModal(timeSlot, 'slot')}
          >
            <Text style={styles.actionButtonText}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]} 
            onPress={async () => {
              await handleDeleteTimeSlot(timeSlot);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.actionButtonText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const TabButton = ({ title, isActive, onPress }: { title: string; isActive: boolean; onPress: () => void }) => (
    <TouchableOpacity 
      style={[styles.tabButton, isActive && styles.activeTabButton]} 
      onPress={onPress}
    >
      <Text style={[styles.tabButtonText, isActive && styles.activeTabButtonText]}>{title}</Text>
    </TouchableOpacity>
  );

  const getTabTitle = () => {
    switch (activeTab) {
      case 'events': return 'Event Management';
      case 'locations': return 'Location Management';
      case 'posts': return 'Student Posts Management';
      case 'timetable': return 'Timetable Management';
      default: return 'Management';
    }
  };

  const getTabSubtitle = () => {
    switch (activeTab) {
      case 'events': return 'Add, edit, or remove campus events';
      case 'locations': return 'Add, edit, or remove popular locations';
      case 'posts': return 'Review and manage student lost & found posts';
      case 'timetable': return 'Manage rooms, courses, and time slots';
      default: return '';
    }
  };

  const getItemCount = () => {
    switch (activeTab) {
      case 'events': return events.length;
      case 'locations': return locations.length;
      case 'posts': return posts.length;
      case 'timetable': return rooms.length + courses.length + timeSlots.length;
      default: return 0;
    }
  };

  const renderItems = () => {
    switch (activeTab) {
      case 'events':
        return events.length === 0 ? (
          <Text style={styles.noItems}>No events found. Add your first event!</Text>
        ) : (
          events.map(event => <EventItem key={event.id} event={event} />)
        );
      case 'locations':
        return locations.length === 0 ? (
          <Text style={styles.noItems}>No locations found. Add your first location!</Text>
        ) : (
          locations.map(location => <LocationItem key={location.id} location={location} />)
        );
      case 'posts':
        return posts.length === 0 ? (
          <Text style={styles.noItems}>No posts found.</Text>
        ) : (
          posts.map(post => <PostItem key={post.id} post={post} />)
        );
      case 'timetable':
        return (
          <View>
            <Text style={styles.sectionTitle}>Rooms ({rooms.length})</Text>
            <View style={styles.itemContainer}>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>Add Room</Text>
                <TextInput style={styles.input} placeholder="Name" value={roomForm.name} onChangeText={(t) => setRoomForm({ ...roomForm, name: t })} />
                <TextInput style={styles.input} placeholder="Building" value={roomForm.building} onChangeText={(t) => setRoomForm({ ...roomForm, building: t })} />
                <TextInput style={styles.input} placeholder="Floor" value={roomForm.floor} onChangeText={(t) => setRoomForm({ ...roomForm, floor: t })} />
                <TextInput style={styles.input} placeholder="Capacity" keyboardType="numeric" value={roomForm.capacity} onChangeText={(t) => setRoomForm({ ...roomForm, capacity: t })} />
                <TextInput style={styles.input} placeholder="Type (classroom/lab/lecture-hall/meeting-room/computer-lab)" value={roomForm.type} onChangeText={(t) => setRoomForm({ ...roomForm, type: t as Room['type'] })} />
                <TextInput style={styles.input} placeholder="Equipment (comma separated)" value={roomForm.equipment} onChangeText={(t) => setRoomForm({ ...roomForm, equipment: t })} />
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                  <TouchableOpacity style={[styles.checkbox, roomForm.isAvailable && styles.checkedCheckbox]} onPress={() => setRoomForm({ ...roomForm, isAvailable: !roomForm.isAvailable })}>
                    {roomForm.isAvailable && <Text style={styles.checkmark}>✓</Text>}
                  </TouchableOpacity>
                  <Text>Available</Text>
                </View>
                <TouchableOpacity style={styles.saveButton} onPress={async () => {
                  if (!roomForm.name || !roomForm.building || !roomForm.floor || !roomForm.capacity) { Alert.alert('Error', 'Fill all required fields'); return; }
                  try {
                    await timetableService.addRoomDb({
                      name: roomForm.name,
                      building: roomForm.building,
                      floor: roomForm.floor,
                      capacity: parseInt(roomForm.capacity, 10) || 0,
                      type: roomForm.type,
                      equipment: roomForm.equipment ? roomForm.equipment.split(',').map(s => s.trim()).filter(Boolean) : [],
                      isAvailable: roomForm.isAvailable,
                    });
                    await loadTimetable();
                    setRoomForm({ name: '', building: '', floor: '', capacity: '', type: 'classroom', equipment: '', isAvailable: true });
                  } catch (e: any) {
                    Alert.alert('Add Room Failed', e?.message || 'Could not add room. Ensure you are logged in and have permission.');
                  }
                }}>
                  <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.saveButtonGradient}>
                    <Text style={styles.saveButtonText}>Save Room</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
            {rooms.length === 0 ? (
              <Text style={styles.noItems}>No rooms found.</Text>
            ) : (
              rooms.map(room => <RoomItem key={room.id} room={room} />)
            )}
            
            <Text style={styles.sectionTitle}>Courses ({courses.length})</Text>
            <View style={styles.itemContainer}>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>Add Course</Text>
                <TextInput style={styles.input} placeholder="Course Name" value={courseForm.name || ''} onChangeText={(t) => setCourseForm({ ...courseForm, name: t })} />
                <TextInput style={styles.input} placeholder="Instructor Name" value={courseForm.instructor || ''} onChangeText={(t) => setCourseForm({ ...courseForm, instructor: t })} />
                <TextInput style={styles.input} placeholder="Department" value={courseForm.department || ''} onChangeText={(t) => setCourseForm({ ...courseForm, department: t })} />
                <TextInput style={styles.input} placeholder="Credits (e.g., 3)" keyboardType="numeric" value={courseForm.credits || ''} onChangeText={(t) => setCourseForm({ ...courseForm, credits: t })} />
                <TextInput style={styles.input} placeholder="Course Description" value={courseForm.description || ''} onChangeText={(t) => setCourseForm({ ...courseForm, description: t })} />
                <TextInput style={styles.input} placeholder="Max Students (e.g., 30)" keyboardType="numeric" value={courseForm.maxStudents || ''} onChangeText={(t) => setCourseForm({ ...courseForm, maxStudents: t })} />
                <TextInput style={styles.input} placeholder="Current Students (e.g., 0)" keyboardType="numeric" value={courseForm.currentStudents || ''} onChangeText={(t) => setCourseForm({ ...courseForm, currentStudents: t })} />
                <TouchableOpacity style={styles.saveButton} onPress={async () => {
                  if (!courseForm.name || !courseForm.instructor || !courseForm.department) { Alert.alert('Error', 'Fill required fields'); return; }
                  try {
                    await timetableService.addCourseDb({
                      name: courseForm.name,
                      instructor: courseForm.instructor,
                      department: courseForm.department,
                      credits: parseInt(courseForm.credits, 10) || 0,
                      description: courseForm.description,
                      maxStudents: parseInt(courseForm.maxStudents, 10) || 0,
                      currentStudents: parseInt(courseForm.currentStudents, 10) || 0,
                    });
                    await loadTimetable();
                    setCourseForm({ name: '', instructor: '', department: '', credits: '', description: '', maxStudents: '', currentStudents: '' });
                  } catch (e: any) {
                    Alert.alert('Add Course Failed', e?.message || 'Could not add course. Ensure you are logged in and have permission.');
                  }
                }}>
                  <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.saveButtonGradient}>
                    <Text style={styles.saveButtonText}>Save Course</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
            {courses.length === 0 ? (
              <Text style={styles.noItems}>No courses found.</Text>
            ) : (
              courses.map(course => <CourseItem key={course.id} course={course} />)
            )}
            
            <Text style={styles.sectionTitle}>Time Slots ({timeSlots.length})</Text>
            <View style={styles.itemContainer}>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>Add Time Slot</Text>
                <TextInput style={styles.input} placeholder="Day (Monday..Friday)" value={slotForm.day || ''} onChangeText={(t) => setSlotForm({ ...slotForm, day: t as TimeSlot['day'] })} />
                <TextInput style={styles.input} placeholder="Start Time (HH:MM)" value={slotForm.startTime || ''} onChangeText={(t) => setSlotForm({ ...slotForm, startTime: t })} />
                <TextInput style={styles.input} placeholder="End Time (HH:MM)" value={slotForm.endTime || ''} onChangeText={(t) => setSlotForm({ ...slotForm, endTime: t })} />
                <Text style={styles.inputLabel}>Select Room *</Text>
                <View style={styles.pickerContainer}>
                  {rooms.length > 0 ? (
                    <ScrollView style={styles.pickerScroll} horizontal showsHorizontalScrollIndicator={false}>
                      {rooms.map(room => (
                        <TouchableOpacity
                          key={room.id}
                          style={[styles.pickerOption, slotForm.roomId === room.id && styles.pickerOptionSelected]}
                          onPress={() => setSlotForm({ ...slotForm, roomId: room.id })}
                        >
                          <Text style={[styles.pickerOptionText, slotForm.roomId === room.id && styles.pickerOptionTextSelected]}>
                            {room.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  ) : (
                    <Text style={styles.noItems}>No rooms available. Add rooms first.</Text>
                  )}
                </View>
                <Text style={styles.inputLabel}>Select Course *</Text>
                <View style={styles.pickerContainer}>
                  {courses.length > 0 ? (
                    <ScrollView style={styles.pickerScroll} horizontal showsHorizontalScrollIndicator={false}>
                      {courses.map(course => (
                        <TouchableOpacity
                          key={course.id}
                          style={[styles.pickerOption, slotForm.courseId === course.id && styles.pickerOptionSelected]}
                          onPress={() => setSlotForm({ ...slotForm, courseId: course.id })}
                        >
                          <Text style={[styles.pickerOptionText, slotForm.courseId === course.id && styles.pickerOptionTextSelected]}>
                            {course.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  ) : (
                    <Text style={styles.noItems}>No courses available. Add courses first.</Text>
                  )}
                </View>
                <TextInput style={styles.input} placeholder="Type (lecture/lab/tutorial/exam/meeting)" value={slotForm.type || ''} onChangeText={(t) => setSlotForm({ ...slotForm, type: t as TimeSlot['type'] })} />
                <TouchableOpacity style={styles.saveButton} onPress={async () => {
                  if (!slotForm.day || !slotForm.startTime || !slotForm.endTime || !slotForm.roomId || !slotForm.courseId) { 
                    Alert.alert('Error', 'Please select a room and course, and fill all required fields'); 
                    return; 
                  }
                  try {
                    // Get the instructor from the selected course
                    const selectedCourse = courses.find(c => c.id === slotForm.courseId);
                    const instructorId = selectedCourse?.instructor || 'Unknown Instructor';
                    
                    await timetableService.addTimeSlotDb({
                      day: slotForm.day as TimeSlot['day'],
                      startTime: slotForm.startTime,
                      endTime: slotForm.endTime,
                      roomId: slotForm.roomId,
                      courseId: slotForm.courseId,
                      instructorId: instructorId,
                      type: slotForm.type as TimeSlot['type'],
                      isBooked: true,
                      bookingDate: new Date().toISOString().split('T')[0],
                      bookedBy: 'admin',
                    });
                    await loadTimetable();
                    setSlotForm({ day: '', startTime: '', endTime: '', roomId: '', courseId: '', type: '' });
                    Alert.alert('Success', 'Time slot added successfully!');
                  } catch (e: any) {
                    Alert.alert('Add Time Slot Failed', e?.message || 'Could not add time slot. Ensure you are logged in and have permission.');
                  }
                }}>
                  <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.saveButtonGradient}>
                    <Text style={styles.saveButtonText}>Save Time Slot</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
            {timeSlots.length === 0 ? (
              <Text style={styles.noItems}>No time slots found.</Text>
            ) : (
              timeSlots.map(timeSlot => <TimeSlotItem key={timeSlot.id} timeSlot={timeSlot} />)
            )}
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Custom Header */}
      <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={handleSignOut}>
            <Text style={styles.backIcon}>🚪</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <TouchableOpacity 
            style={styles.addButton} 
            onPress={() => {
              if (activeTab !== 'posts') {
                resetForm();
                setShowAddModal(true);
              }
            }}
          >
            <Text style={styles.addIcon}>{activeTab !== 'posts' ? '+' : ''}</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TabButton 
          title="Events" 
          isActive={activeTab === 'events'} 
          onPress={() => setActiveTab('events')} 
        />
        <TabButton 
          title="Locations" 
          isActive={activeTab === 'locations'} 
          onPress={() => setActiveTab('locations')} 
        />
        <TabButton 
          title="Posts" 
          isActive={activeTab === 'posts'} 
          onPress={() => setActiveTab('posts')} 
        />
        <TabButton 
          title="Timetable" 
          isActive={activeTab === 'timetable'} 
          onPress={() => setActiveTab('timetable')} 
        />
      </View>

      <View style={Platform.OS === 'web' ? styles.webScrollContainer : undefined}>
        <ScrollView 
          style={styles.content}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 80 }}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={true}
        >
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>{getTabTitle()}</Text>
          <Text style={styles.welcomeSubtitle}>{getTabSubtitle()}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {activeTab === 'events' ? `All Events (${getItemCount()})` : 
             activeTab === 'locations' ? `All Locations (${getItemCount()})` :
             activeTab === 'posts' ? `All Posts (${getItemCount()})` :
             `Timetable Overview (${getItemCount()})`}
          </Text>
          {renderItems()}
        </View>
        </ScrollView>
      </View>

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingEvent ? 'Edit Event' : editingLocation ? 'Edit Location' : editingRoom ? 'Edit Room' : editingCourse ? 'Edit Course' : editingSlot ? 'Edit Time Slot' : (activeTab === 'events' ? 'Add New Event' : 'Add New Location')}
              </Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView style={styles.modalBody}>
              {editingRoom ? (
                <>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Name *</Text>
                    <TextInput style={styles.input} value={roomForm.name} onChangeText={(t) => setRoomForm({ ...roomForm, name: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Building *</Text>
                    <TextInput style={styles.input} value={roomForm.building} onChangeText={(t) => setRoomForm({ ...roomForm, building: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Floor *</Text>
                    <TextInput style={styles.input} value={roomForm.floor} onChangeText={(t) => setRoomForm({ ...roomForm, floor: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Capacity *</Text>
                    <TextInput style={styles.input} keyboardType="numeric" value={roomForm.capacity} onChangeText={(t) => setRoomForm({ ...roomForm, capacity: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Type *</Text>
                    <TextInput style={styles.input} value={roomForm.type} onChangeText={(t) => setRoomForm({ ...roomForm, type: t as Room['type'] })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Equipment</Text>
                    <TextInput style={styles.input} value={roomForm.equipment} onChangeText={(t) => setRoomForm({ ...roomForm, equipment: t })} />
                  </View>
                  <View style={styles.checkboxContainer}>
                    <TouchableOpacity style={[styles.checkbox, roomForm.isAvailable && styles.checkedCheckbox]} onPress={() => setRoomForm({ ...roomForm, isAvailable: !roomForm.isAvailable })}>
                      {roomForm.isAvailable && <Text style={styles.checkmark}>✓</Text>}
                    </TouchableOpacity>
                    <Text style={styles.checkboxLabel}>Available</Text>
                  </View>
                </>
              ) : editingCourse ? (
                <>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Course Name *</Text>
                    <TextInput style={styles.input} placeholder="Course Name" value={courseForm.name || ''} onChangeText={(t) => setCourseForm({ ...courseForm, name: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Instructor Name *</Text>
                    <TextInput style={styles.input} placeholder="Instructor Name" value={courseForm.instructor || ''} onChangeText={(t) => setCourseForm({ ...courseForm, instructor: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Department *</Text>
                    <TextInput style={styles.input} placeholder="Department" value={courseForm.department || ''} onChangeText={(t) => setCourseForm({ ...courseForm, department: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Credits *</Text>
                    <TextInput style={styles.input} placeholder="Credits (e.g., 3)" keyboardType="numeric" value={courseForm.credits || ''} onChangeText={(t) => setCourseForm({ ...courseForm, credits: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Description</Text>
                    <TextInput style={styles.input} placeholder="Course Description" value={courseForm.description || ''} onChangeText={(t) => setCourseForm({ ...courseForm, description: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Max Students *</Text>
                    <TextInput style={styles.input} placeholder="Max Students (e.g., 30)" keyboardType="numeric" value={courseForm.maxStudents || ''} onChangeText={(t) => setCourseForm({ ...courseForm, maxStudents: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Current Students *</Text>
                    <TextInput style={styles.input} placeholder="Current Students (e.g., 0)" keyboardType="numeric" value={courseForm.currentStudents || ''} onChangeText={(t) => setCourseForm({ ...courseForm, currentStudents: t })} />
                  </View>
                </>
              ) : editingSlot ? (
                <>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Day *</Text>
                    <TextInput style={styles.input} placeholder="Day (Monday..Friday)" value={slotForm.day || ''} onChangeText={(t) => setSlotForm({ ...slotForm, day: t as TimeSlot['day'] })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Start Time *</Text>
                    <TextInput style={styles.input} placeholder="Start Time (HH:MM)" value={slotForm.startTime || ''} onChangeText={(t) => setSlotForm({ ...slotForm, startTime: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>End Time *</Text>
                    <TextInput style={styles.input} placeholder="End Time (HH:MM)" value={slotForm.endTime || ''} onChangeText={(t) => setSlotForm({ ...slotForm, endTime: t })} />
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Select Room *</Text>
                    <View style={styles.pickerContainer}>
                      {rooms.length > 0 ? (
                        <ScrollView style={styles.pickerScroll} horizontal showsHorizontalScrollIndicator={false}>
                          {rooms.map(room => (
                            <TouchableOpacity
                              key={room.id}
                              style={[styles.pickerOption, slotForm.roomId === room.id && styles.pickerOptionSelected]}
                              onPress={() => setSlotForm({ ...slotForm, roomId: room.id })}
                            >
                              <Text style={[styles.pickerOptionText, slotForm.roomId === room.id && styles.pickerOptionTextSelected]}>
                                {room.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      ) : (
                        <Text style={styles.noItems}>No rooms available</Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Select Course *</Text>
                    <View style={styles.pickerContainer}>
                      {courses.length > 0 ? (
                        <ScrollView style={styles.pickerScroll} horizontal showsHorizontalScrollIndicator={false}>
                          {courses.map(course => (
                            <TouchableOpacity
                              key={course.id}
                              style={[styles.pickerOption, slotForm.courseId === course.id && styles.pickerOptionSelected]}
                              onPress={() => setSlotForm({ ...slotForm, courseId: course.id })}
                            >
                              <Text style={[styles.pickerOptionText, slotForm.courseId === course.id && styles.pickerOptionTextSelected]}>
                                {course.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      ) : (
                        <Text style={styles.noItems}>No courses available</Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Type *</Text>
                    <TextInput style={styles.input} placeholder="Type (lecture/lab/tutorial/exam/meeting)" value={slotForm.type || ''} onChangeText={(t) => setSlotForm({ ...slotForm, type: t as TimeSlot['type'] })} />
                  </View>
                </>
              ) : activeTab === 'events' ? (
                // Event Form Fields
                <>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Event Title *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter event title"
                      value={formData.title}
                      onChangeText={(text) => setFormData({...formData, title: text})}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Time *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g., 10:00 AM"
                      value={formData.time}
                      onChangeText={(text) => setFormData({...formData, time: text})}
                    />
                    <Text style={styles.inputHelper}>Format: HH:MM AM/PM (current time is pre-filled)</Text>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Date *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="YYYY-MM-DD (e.g., 2024-01-15)"
                      value={formData.date}
                      onChangeText={(text) => setFormData({...formData, date: text})}
                      keyboardType="numeric"
                    />
                    <Text style={styles.inputHelper}>Format: YYYY-MM-DD (today's date is pre-filled)</Text>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Location *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g., Main Building Amphitheatre"
                      value={formData.location}
                      onChangeText={(text) => setFormData({...formData, location: text})}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Set Navigation Location (for directions):</Text>
                    <View style={styles.pickerContainer}>
                      {mapLocations.length > 0 ? (
                        <ScrollView 
                          style={styles.pickerScroll} 
                          horizontal 
                          showsHorizontalScrollIndicator={true}
                          contentContainerStyle={{ paddingRight: 20 }}
                        >
                          {mapLocations.map(loc => (
                            <TouchableOpacity
                              key={loc.id}
                              style={[styles.pickerOption, selectedEventLocation === loc.name && styles.pickerOptionSelected]}
                              onPress={() => setSelectedEventLocation(loc.name)}
                            >
                              <Text style={[styles.pickerOptionText, selectedEventLocation === loc.name && styles.pickerOptionTextSelected]}>
                                {loc.name}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      ) : (
                        <Text style={styles.noItems}>No locations available</Text>
                      )}
                    </View>
                    <Text style={styles.inputLabel}>Select a predefined location above to enable navigation button</Text>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Description</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      placeholder="Enter event description (optional)"
                      value={formData.description}
                      onChangeText={(text) => setFormData({...formData, description: text})}
                      multiline
                      numberOfLines={3}
                    />
                  </View>
                </>
              ) : (
                // Location Form Fields
                <>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Location Title *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter location title"
                      value={formData.title}
                      onChangeText={(text) => setFormData({...formData, title: text})}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Subtitle *</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g., Classrooms, offices, lecture halls"
                      value={formData.subtitle}
                      onChangeText={(text) => setFormData({...formData, subtitle: text})}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Description</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      placeholder="Enter location description (optional)"
                      value={formData.description}
                      onChangeText={(text) => setFormData({...formData, description: text})}
                      multiline
                      numberOfLines={3}
                    />
                  </View>
                </>
              )}

              <TouchableOpacity 
                style={styles.saveButton}
                onPress={async () => {
                  if (editingRoom) {
                    try {
                      await timetableService.updateRoomDb(editingRoom.id, {
                        name: roomForm.name,
                        building: roomForm.building,
                        floor: roomForm.floor,
                        capacity: parseInt(roomForm.capacity, 10) || 0,
                        type: roomForm.type,
                        equipment: roomForm.equipment ? roomForm.equipment.split(',').map(s => s.trim()).filter(Boolean) : [],
                        isAvailable: roomForm.isAvailable,
                      });
                      await loadTimetable();
                      setShowAddModal(false);
                      resetForm();
                      Alert.alert('Success', 'Room updated');
                    } catch (e: any) {
                      Alert.alert('Update Room Failed', e?.message || 'Could not update room. Ensure you are logged in and have permission.');
                    }
                  } else if (editingCourse) {
                    try {
                      await timetableService.updateCourseDb(editingCourse.id, {
                        name: courseForm.name,
                        instructor: courseForm.instructor,
                        department: courseForm.department,
                        credits: parseInt(courseForm.credits, 10) || 0,
                        description: courseForm.description,
                        maxStudents: parseInt(courseForm.maxStudents, 10) || 0,
                        currentStudents: parseInt(courseForm.currentStudents, 10) || 0,
                      });
                      await loadTimetable();
                      setShowAddModal(false);
                      resetForm();
                      Alert.alert('Success', 'Course updated');
                    } catch (e: any) {
                      Alert.alert('Update Course Failed', e?.message || 'Could not update course. Ensure you are logged in and have permission.');
                    }
                  } else if (editingSlot) {
                    try {
                      // Get the instructor from the selected course
                      const selectedCourse = courses.find(c => c.id === slotForm.courseId);
                      const instructorId = selectedCourse?.instructor || 'Unknown Instructor';
                      
                      await timetableService.updateTimeSlotDb(editingSlot.id, {
                        day: slotForm.day as TimeSlot['day'],
                        startTime: slotForm.startTime,
                        endTime: slotForm.endTime,
                        roomId: slotForm.roomId,
                        courseId: slotForm.courseId,
                        instructorId: instructorId,
                        type: slotForm.type as TimeSlot['type'],
                      });
                      await loadTimetable();
                      setShowAddModal(false);
                      resetForm();
                      Alert.alert('Success', 'Time slot updated');
                    } catch (e: any) {
                      Alert.alert('Update Time Slot Failed', e?.message || 'Could not update time slot. Ensure you are logged in and have permission.');
                    }
                  } else if (activeTab === 'events') {
                    editingEvent ? handleEditEvent() : handleAddEvent();
                  } else {
                    editingLocation ? handleEditLocation() : handleAddLocation();
                  }
                }}
              >
                <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.saveButtonGradient}>
                  <Text style={styles.saveButtonText}>{editingRoom || editingCourse || editingSlot ? 'Save Changes' : (activeTab === 'events' ? (editingEvent ? 'Update Event' : 'Add Event') : (editingLocation ? 'Update Location' : 'Add Location'))}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  },
  backButton: {
    padding: 5,
  },
  backIcon: {
    fontSize: 24,
    color: 'white',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  addButton: {
    padding: 5,
  },
  addIcon: {
    fontSize: 24,
    color: 'white',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginHorizontal: 3,
    alignItems: 'center',
  },
  activeTabButton: {
    backgroundColor: '#4A90E2',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabButtonText: {
    color: 'white',
  },
  content: { flex: 1 },
  webScrollContainer: {
    // Force a right-side scrollbar on web
    // @ts-ignore RN web allows CSS overflow
    overflowY: 'auto',
    // @ts-ignore RN web allows CSS calc strings
    maxHeight: 'calc(100vh - 120px)',
  },
  // Ensure the main container grows and scrolls on web
  // @ts-ignore - RN web supports overflow style via CSS bridge
  contentWeb: { overflowY: 'auto' },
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
  noItems: { 
    textAlign: 'center', 
    color: '#666', 
    fontStyle: 'italic',
    paddingVertical: 20 
  },
  itemContainer: {
    flexDirection: 'row',
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemTime: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '500',
    marginBottom: 2,
  },
  itemLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  todayBadge: {
    fontSize: 12,
    color: '#28a745',
    fontWeight: '600',
  },
  itemEquipment: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 4,
  },
  itemCapacity: {
    fontSize: 12,
    color: '#4A90E2',
    fontWeight: '500',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    minWidth: 50,
    minHeight: 50,
  },
  editButton: {
    backgroundColor: '#F5A623',
  },
  deleteButton: {
    backgroundColor: '#D0021B',
  },
  actionButtonText: {
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  closeButton: {
    padding: 5,
  },
  closeIcon: {
    fontSize: 20,
    color: 'white',
  },
  modalBody: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inputHelper: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#4A90E2',
    borderRadius: 4,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkedCheckbox: {
    backgroundColor: '#4A90E2',
  },
  checkmark: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333',
  },
  saveButton: {
    marginTop: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  pickerContainer: {
    marginBottom: 15,
  },
  pickerScroll: {
    maxHeight: 60,
    paddingVertical: 5,
  },
  pickerOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 10,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
    minWidth: 80,
    alignItems: 'center',
  },
  pickerOptionSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#357ABD',
  },
  pickerOptionText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  pickerOptionTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
});

export default AdminScreen;
