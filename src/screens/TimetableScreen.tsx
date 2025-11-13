import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { timetableService, TimeSlot, Room, Course, WeeklySchedule } from '../services/timetableService';

type TimetableTab = 'schedule' | 'rooms' | 'courses';

const TimetableScreen: React.FC = () => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState<TimetableTab>('schedule');
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklySchedule | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedDay, setSelectedDay] = useState<keyof WeeklySchedule>('monday');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [weekly, roomsData, coursesData] = await Promise.all([
      timetableService.getWeeklySchedule(),
      timetableService.getAllRooms(),
      timetableService.getAllCourses(),
    ]);
    setWeeklySchedule(weekly);
    setRooms(roomsData);
    setCourses(coursesData);
  };

  const handleDayPress = (day: keyof WeeklySchedule) => {
    setSelectedDay(day);
  };

  const TabButton = ({ title, isActive, onPress }: { title: string; isActive: boolean; onPress: () => void }) => (
    <TouchableOpacity 
      style={[styles.tabButton, isActive && styles.activeTabButton]} 
      onPress={onPress}
    >
      <Text style={[styles.tabButtonText, isActive && styles.activeTabButtonText]}>{title}</Text>
    </TouchableOpacity>
  );

  const DayButton = ({ day, isActive, onPress }: { day: string; isActive: boolean; onPress: () => void }) => (
    <TouchableOpacity 
      style={[styles.dayButton, isActive && styles.activeDayButton]} 
      onPress={onPress}
    >
      <Text style={[styles.dayButtonText, isActive && styles.activeDayButtonText]}>{day}</Text>
    </TouchableOpacity>
  );

  const TimeSlotItem = ({ timeSlot }: { timeSlot: TimeSlot }) => {
    const room = rooms.find(r => r.id === timeSlot.roomId);
    const course = courses.find(c => c.id === timeSlot.courseId);

    return (
      <View style={styles.timeSlotItem}>
        <View style={styles.timeSlotHeader}>
          <Text style={styles.timeSlotTime}>
            {timeSlot.startTime} - {timeSlot.endTime}
          </Text>
          <Text style={[styles.timeSlotType, { backgroundColor: getTypeColor(timeSlot.type) }]}>
            {timeSlot.type}
          </Text>
        </View>
        <Text style={styles.timeSlotCourse}>{course?.name || 'Unknown Course'}</Text>
        <Text style={styles.timeSlotRoom}>📍 {room?.name || 'Unknown Room'}</Text>
        <Text style={styles.timeSlotInstructor}>👤 {course?.instructor || 'Unknown Instructor'}</Text>
      </View>
    );
  };

  const RoomItem = ({ room }: { room: Room }) => (
    <View style={styles.roomItem}>
      <View style={styles.roomContent}>
        <View style={styles.roomHeader}>
          <Text style={styles.roomName}>{room.name}</Text>
          <Text style={[styles.roomType, { backgroundColor: getRoomTypeColor(room.type) }]}>
            {room.type}
          </Text>
        </View>
        <Text style={styles.roomBuilding}>🏢 {room.building} • {room.floor}</Text>
        <Text style={styles.roomCapacity}>👥 Capacity: {room.capacity}</Text>
        <Text style={[styles.roomStatus, { color: room.isAvailable ? '#28a745' : '#dc3545' }]}>
          {room.isAvailable ? '✅ Available' : '❌ Occupied'}
        </Text>
      </View>
    </View>
  );

  const CourseItem = ({ course }: { course: Course }) => (
    <View style={styles.courseItem}>
      <View style={styles.courseContent}>
        <View style={styles.courseHeader}>
                          <Text style={styles.courseCode}>{course.name}</Text>
          <Text style={styles.courseCredits}>{course.credits} credits</Text>
        </View>
        <Text style={styles.courseName}>{course.name}</Text>
        <Text style={styles.courseInstructor}>👤 {course.instructor}</Text>
        <Text style={styles.courseDepartment}>🏢 {course.department}</Text>
        <Text style={styles.courseStudents}>
          👥 {course.currentStudents}/{course.maxStudents} students
        </Text>
      </View>
    </View>
  );

  const getTypeColor = (type: TimeSlot['type']) => {
    switch (type) {
      case 'lecture': return '#4A90E2';
      case 'lab': return '#7ED321';
      case 'tutorial': return '#F5A623';
      case 'exam': return '#D0021B';
      case 'meeting': return '#BD10E0';
      default: return '#4A90E2';
    }
  };

  const getRoomTypeColor = (type: Room['type']) => {
    switch (type) {
      case 'classroom': return '#4A90E2';
      case 'lab': return '#7ED321';
      case 'lecture-hall': return '#F5A623';
      case 'meeting-room': return '#BD10E0';
      case 'computer-lab': return '#28a745';
      default: return '#4A90E2';
    }
  };

  const renderContent = () => {
    if (activeTab === 'schedule') {
      return (
        <View style={styles.contentSection}>
          <View style={styles.dayNavigation}>
            {['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].map((day) => (
              <DayButton
                key={day}
                day={day.charAt(0).toUpperCase() + day.slice(1)}
                isActive={selectedDay === day}
                onPress={() => handleDayPress(day as keyof WeeklySchedule)}
              />
            ))}
          </View>

          <View style={styles.daySchedule}>
            <Text style={styles.dayTitle}>
              {selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)} Schedule
            </Text>
            {weeklySchedule && weeklySchedule[selectedDay].length === 0 ? (
              <Text style={styles.noSchedule}>
                No classes scheduled for {selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)}
              </Text>
            ) : (
              weeklySchedule && weeklySchedule[selectedDay].map(timeSlot => (
                <TimeSlotItem key={timeSlot.id} timeSlot={timeSlot} />
              ))
            )}
          </View>
        </View>
      );
    } else if (activeTab === 'rooms') {
      return (
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>
            Available Rooms ({rooms.length})
          </Text>
          {rooms.map(room => (
            <RoomItem key={room.id} room={room} />
          ))}
        </View>
      );
    } else {
      return (
        <View style={styles.contentSection}>
          <Text style={styles.sectionTitle}>
            Academic Courses ({courses.length})
          </Text>
          {courses.map(course => (
            <CourseItem key={course.id} course={course} />
          ))}
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#4A90E2', '#357ABD']} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Timetable & Rooms</Text>
          <View style={styles.headerSpacer} />
        </View>
      </LinearGradient>

      <View style={styles.tabContainer}>
        <TabButton 
          title="Schedule" 
          isActive={activeTab === 'schedule'} 
          onPress={() => setActiveTab('schedule')} 
        />
        <TabButton 
          title="Rooms" 
          isActive={activeTab === 'rooms'} 
          onPress={() => setActiveTab('rooms')} 
        />
        <TabButton 
          title="Courses" 
          isActive={activeTab === 'courses'} 
          onPress={() => setActiveTab('courses')} 
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Weekly Timetable</Text>
          <Text style={styles.welcomeSubtitle}>View class schedules and room information</Text>
        </View>

        {renderContent()}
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
  welcomeSection: { 
    paddingHorizontal: 15, 
    paddingTop: 20, 
    paddingBottom: 10,
    backgroundColor: 'white',
    marginBottom: 10,
  },
  welcomeTitle: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  welcomeSubtitle: { fontSize: 16, color: '#666' },
  contentSection: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  dayNavigation: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dayButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginHorizontal: 2,
    alignItems: 'center',
  },
  activeDayButton: {
    backgroundColor: '#4A90E2',
  },
  dayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeDayButtonText: {
    color: 'white',
  },
  daySchedule: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  noSchedule: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    paddingVertical: 40,
  },
  timeSlotItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
  },
  timeSlotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeSlotTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  timeSlotType: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    textTransform: 'uppercase',
  },
  timeSlotCourse: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  timeSlotRoom: {
    fontSize: 13,
    color: '#4A90E2',
    marginBottom: 4,
  },
  timeSlotInstructor: {
    fontSize: 13,
    color: '#666',
  },
  roomItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  roomContent: {
    flex: 1,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  roomName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  roomType: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    textTransform: 'uppercase',
  },
  roomBuilding: {
    fontSize: 13,
    color: '#4A90E2',
    marginBottom: 4,
  },
  roomCapacity: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  roomStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  courseItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  courseContent: {
    flex: 1,
  },
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  courseCode: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A90E2',
  },
  courseCredits: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#f0f8ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  courseInstructor: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  courseDepartment: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  courseStudents: {
    fontSize: 13,
    color: '#666',
  },
});

export default TimetableScreen;
