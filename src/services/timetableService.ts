import { ROOMS, COURSES, TIMESLOTS } from '../config/timetableConfig';
import { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabaseClient';

export interface Room {
  id: string;
  name: string;
  building: string;
  floor: string;
  capacity: number;
  type: 'classroom' | 'lab' | 'lecture-hall' | 'meeting-room' | 'computer-lab';
  equipment?: string[];
  isAvailable: boolean;
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  roomId: string;
  courseId: string;
  instructorId: string;
  type: 'lecture' | 'lab' | 'tutorial' | 'exam' | 'meeting';
  isBooked: boolean;
  bookingDate?: string;
  bookedBy?: string;
}

export interface Course {
  id: string;
  name: string;
  instructor: string;
  department: string;
  credits: number;
  description: string;
  maxStudents: number;
  currentStudents: number;
}

export interface WeeklySchedule {
  monday: TimeSlot[];
  tuesday: TimeSlot[];
  wednesday: TimeSlot[];
  thursday: TimeSlot[];
  friday: TimeSlot[];
}

class TimetableService {
  private rooms: Room[] = ROOMS;
  private courses: Course[] = COURSES;
  private timeSlots: TimeSlot[] = TIMESLOTS;
  private supabase: SupabaseClient | null = null;

  private getClient(): SupabaseClient | null {
    if (!this.supabase) {
      this.supabase = getSupabaseClient();
    }
    return this.supabase;
  }

  // Room Management
  async getAllRooms(): Promise<Room[]> {
    const client = this.getClient();
    if (!client) return [...this.rooms];
    try {
      const { data, error } = await client
        .from('rooms')
        .select('id, name, building, floor, capacity, type, equipment, is_available');
      if (error || !data) return [...this.rooms];
      return data.map((r: any) => ({
        id: String(r.id),
        name: r.name,
        building: r.building,
        floor: r.floor,
        capacity: r.capacity,
        type: r.type,
        equipment: r.equipment ?? [],
        isAvailable: !!r.is_available,
      })) as Room[];
    } catch {
      return [...this.rooms];
    }
  }

  getRoomById(id: string): Room | null {
    return this.rooms.find(room => room.id === id) || null;
  }

  getRoomsByType(type: Room['type']): Room[] {
    return this.rooms.filter(room => room.type === type);
  }

  getAvailableRooms(): Room[] {
    return this.rooms.filter(room => room.isAvailable);
  }

  addRoom(room: Omit<Room, 'id'>): Room {
    const newRoom: Room = {
      ...room,
      id: Date.now().toString()
    };
    this.rooms.push(newRoom);
    return newRoom;
  }

  updateRoom(id: string, updates: Partial<Room>): Room | null {
    const index = this.rooms.findIndex(room => room.id === id);
    if (index !== -1) {
      this.rooms[index] = { ...this.rooms[index], ...updates };
      return this.rooms[index];
    }
    return null;
  }

  removeRoom(id: string): boolean {
    const index = this.rooms.findIndex(room => room.id === id);
    if (index !== -1) {
      this.rooms.splice(index, 1);
      return true;
    }
    return false;
  }

  // Supabase-backed Room CRUD
  async addRoomDb(room: Omit<Room, 'id'>): Promise<Room> {
    const client = this.getClient();
    if (!client) return this.addRoom(room);
    try {
      const { data, error } = await client.from('rooms').insert({
        name: room.name,
        building: room.building,
        floor: room.floor,
        capacity: room.capacity,
        type: room.type,
        equipment: room.equipment ?? [],
        is_available: room.isAvailable,
      }).select('id, name, building, floor, capacity, type, equipment, is_available').single();
      if (error || !data) throw new Error(error?.message || 'Failed to insert room');
      const saved: Room = {
        id: String(data.id),
        name: data.name,
        building: data.building,
        floor: data.floor,
        capacity: data.capacity,
        type: data.type,
        equipment: data.equipment ?? [],
        isAvailable: !!data.is_available,
      };
      this.rooms.push(saved);
      return saved;
    } catch (e) {
      throw e;
    }
  }

  async updateRoomDb(id: string, updates: Partial<Room>): Promise<Room | null> {
    const client = this.getClient();
    const updatedLocal = this.updateRoom(id, updates);
    if (!client) return updatedLocal;
    try {
      const payload: any = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.building !== undefined) payload.building = updates.building;
      if (updates.floor !== undefined) payload.floor = updates.floor;
      if (updates.capacity !== undefined) payload.capacity = updates.capacity;
      if (updates.type !== undefined) payload.type = updates.type;
      if (updates.equipment !== undefined) payload.equipment = updates.equipment;
      if (updates.isAvailable !== undefined) payload.is_available = updates.isAvailable;
      const { error } = await client.from('rooms').update(payload).eq('id', id);
      if (error) throw new Error(error.message);
    } catch (e) {}
    return updatedLocal;
  }

  async removeRoomDb(id: string): Promise<boolean> {
    const client = this.getClient();
    if (!client) return this.removeRoom(id);
    try {
      const { error } = await client.from('rooms').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return this.removeRoom(id);
    } catch (e) {
      throw e;
    }
  }

  // Course Management
  async getAllCourses(): Promise<Course[]> {
    const client = this.getClient();
    if (!client) return [...this.courses];
    try {
      const { data, error } = await client
        .from('courses')
        .select('id, name, instructor, department, credits, description, max_students, current_students');
      if (error || !data) return [...this.courses];
      return data.map((c: any) => ({
        id: String(c.id),
        name: c.name,
        instructor: c.instructor,
        department: c.department,
        credits: c.credits,
        description: c.description,
        maxStudents: c.max_students,
        currentStudents: c.current_students,
      })) as Course[];
    } catch {
      return [...this.courses];
    }
  }

  getCourseById(id: string): Course | null {
    return this.courses.find(course => course.id === id) || null;
  }

  getCoursesByDepartment(department: string): Course[] {
    return this.courses.filter(course => course.department === department);
  }

  addCourse(course: Omit<Course, 'id'>): Course {
    const newCourse: Course = {
      ...course,
      id: Date.now().toString()
    };
    this.courses.push(newCourse);
    return newCourse;
  }

  updateCourse(id: string, updates: Partial<Course>): Course | null {
    const index = this.courses.findIndex(course => course.id === id);
    if (index !== -1) {
      this.courses[index] = { ...this.courses[index], ...updates };
      return this.courses[index];
    }
    return null;
  }

  removeCourse(id: string): boolean {
    const index = this.courses.findIndex(course => course.id === id);
    if (index !== -1) {
      this.courses.splice(index, 1);
      return true;
    }
    return false;
  }

  // Supabase-backed Course CRUD
  async addCourseDb(course: Omit<Course, 'id'>): Promise<Course> {
    const client = this.getClient();
    if (!client) return this.addCourse(course);
    try {
      const { data, error } = await client.from('courses').insert({
        name: course.name,
        instructor: course.instructor,
        department: course.department,
        credits: course.credits,
        description: course.description,
        max_students: course.maxStudents,
        current_students: course.currentStudents,
      }).select('id, name, instructor, department, credits, description, max_students, current_students').single();
      if (error || !data) throw new Error(error?.message || 'Failed to insert course');
      const saved: Course = {
        id: String(data.id),
        name: data.name,
        instructor: data.instructor,
        department: data.department,
        credits: data.credits,
        description: data.description,
        maxStudents: data.max_students,
        currentStudents: data.current_students,
      };
      this.courses.push(saved);
      return saved;
    } catch (e) {
      throw e;
    }
  }

  async updateCourseDb(id: string, updates: Partial<Course>): Promise<Course | null> {
    const client = this.getClient();
    const updatedLocal = this.updateCourse(id, updates);
    if (!client) return updatedLocal;
    try {
      const payload: any = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.instructor !== undefined) payload.instructor = updates.instructor;
      if (updates.department !== undefined) payload.department = updates.department;
      if (updates.credits !== undefined) payload.credits = updates.credits;
      if (updates.description !== undefined) payload.description = updates.description;
      if (updates.maxStudents !== undefined) payload.max_students = updates.maxStudents;
      if (updates.currentStudents !== undefined) payload.current_students = updates.currentStudents;
      const { error } = await client.from('courses').update(payload).eq('id', id);
      if (error) throw new Error(error.message);
    } catch (e) {}
    return updatedLocal;
  }

  async removeCourseDb(id: string): Promise<boolean> {
    const client = this.getClient();
    if (!client) return this.removeCourse(id);
    try {
      const { error } = await client.from('courses').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return this.removeCourse(id);
    } catch (e) {
      throw e;
    }
  }

  // TimeSlot Management
  async getAllTimeSlots(): Promise<TimeSlot[]> {
    const client = this.getClient();
    if (!client) return [...this.timeSlots];
    try {
      const { data, error } = await client
        .from('timeslots')
        .select('id, start_time, end_time, day, room_id, course_id, instructor_id, type, is_booked, booking_date, booked_by');
      if (error || !data) return [...this.timeSlots];
      return data.map((t: any) => ({
        id: String(t.id),
        startTime: t.start_time,
        endTime: t.end_time,
        day: t.day,
        roomId: String(t.room_id),
        courseId: String(t.course_id),
        instructorId: String(t.instructor_id),
        type: t.type,
        isBooked: !!t.is_booked,
        bookingDate: t.booking_date ?? undefined,
        bookedBy: t.booked_by ?? undefined,
      })) as TimeSlot[];
    } catch {
      return [...this.timeSlots];
    }
  }

  getTimeSlotsByDay(day: TimeSlot['day']): TimeSlot[] {
    return this.timeSlots.filter(slot => slot.day === day);
  }

  getTimeSlotsByRoom(roomId: string): TimeSlot[] {
    return this.timeSlots.filter(slot => slot.roomId === roomId);
  }

  getTimeSlotsByCourse(courseId: string): TimeSlot[] {
    return this.timeSlots.filter(slot => slot.courseId === courseId);
  }

  addTimeSlot(timeSlot: Omit<TimeSlot, 'id'>): TimeSlot {
    const newTimeSlot: TimeSlot = {
      ...timeSlot,
      id: Date.now().toString()
    };
    this.timeSlots.push(newTimeSlot);
    return newTimeSlot;
  }

  updateTimeSlot(id: string, updates: Partial<TimeSlot>): TimeSlot | null {
    const index = this.timeSlots.findIndex(slot => slot.id === id);
    if (index !== -1) {
      this.timeSlots[index] = { ...this.timeSlots[index], ...updates };
      return this.timeSlots[index];
    }
    return null;
  }

  removeTimeSlot(id: string): boolean {
    const index = this.timeSlots.findIndex(slot => slot.id === id);
    if (index !== -1) {
      this.timeSlots.splice(index, 1);
      return true;
    }
    return false;
  }

  // Supabase-backed TimeSlot CRUD
  async addTimeSlotDb(timeSlot: Omit<TimeSlot, 'id'>): Promise<TimeSlot> {
    const client = this.getClient();
    if (!client) return this.addTimeSlot(timeSlot);
    try {
      const { data, error } = await client.from('timeslots').insert({
        start_time: timeSlot.startTime,
        end_time: timeSlot.endTime,
        day: timeSlot.day,
        room_id: timeSlot.roomId,
        course_id: timeSlot.courseId,
        instructor_id: timeSlot.instructorId,
        type: timeSlot.type,
        is_booked: timeSlot.isBooked,
        booking_date: timeSlot.bookingDate ?? null,
        booked_by: timeSlot.bookedBy ?? null,
      }).select('id, start_time, end_time, day, room_id, course_id, instructor_id, type, is_booked, booking_date, booked_by').single();
      if (error || !data) throw new Error(error?.message || 'Failed to insert timeslot');
      const saved: TimeSlot = {
        id: String(data.id),
        startTime: data.start_time,
        endTime: data.end_time,
        day: data.day,
        roomId: String(data.room_id),
        courseId: String(data.course_id),
        instructorId: String(data.instructor_id),
        type: data.type,
        isBooked: !!data.is_booked,
        bookingDate: data.booking_date ?? undefined,
        bookedBy: data.booked_by ?? undefined,
      };
      this.timeSlots.push(saved);
      return saved;
    } catch (e) {
      throw e;
    }
  }

  async updateTimeSlotDb(id: string, updates: Partial<TimeSlot>): Promise<TimeSlot | null> {
    const client = this.getClient();
    const updatedLocal = this.updateTimeSlot(id, updates);
    if (!client) return updatedLocal;
    try {
      const payload: any = {};
      if (updates.startTime !== undefined) payload.start_time = updates.startTime;
      if (updates.endTime !== undefined) payload.end_time = updates.endTime;
      if (updates.day !== undefined) payload.day = updates.day;
      if (updates.roomId !== undefined) payload.room_id = updates.roomId;
      if (updates.courseId !== undefined) payload.course_id = updates.courseId;
      if (updates.instructorId !== undefined) payload.instructor_id = updates.instructorId;
      if (updates.type !== undefined) payload.type = updates.type;
      if (updates.isBooked !== undefined) payload.is_booked = updates.isBooked;
      if (updates.bookingDate !== undefined) payload.booking_date = updates.bookingDate;
      if (updates.bookedBy !== undefined) payload.booked_by = updates.bookedBy;
      const { error } = await client.from('timeslots').update(payload).eq('id', id);
      if (error) throw new Error(error.message);
    } catch (e) {}
    return updatedLocal;
  }

  async removeTimeSlotDb(id: string): Promise<boolean> {
    const client = this.getClient();
    if (!client) return this.removeTimeSlot(id);
    try {
      const { error } = await client.from('timeslots').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return this.removeTimeSlot(id);
    } catch (e) {
      throw e;
    }
  }

  // Room Booking
  bookRoom(roomId: string, day: TimeSlot['day'], startTime: string, endTime: string, courseId: string, instructorId: string, type: TimeSlot['type']): TimeSlot | null {
    // Check if room is available for the time slot
    const conflictingSlots = this.timeSlots.filter(slot => 
      slot.roomId === roomId && 
      slot.day === day && 
      slot.isBooked &&
      ((startTime >= slot.startTime && startTime < slot.endTime) ||
       (endTime > slot.startTime && endTime <= slot.endTime) ||
       (startTime <= slot.startTime && endTime >= slot.endTime))
    );

    if (conflictingSlots.length > 0) {
      return null; // Room not available
    }

    const newTimeSlot: TimeSlot = {
      id: Date.now().toString(),
      startTime,
      endTime,
      day,
      roomId,
      courseId,
      instructorId,
      type,
      isBooked: true,
      bookingDate: new Date().toISOString().split('T')[0]
    };

    this.timeSlots.push(newTimeSlot);
    return newTimeSlot;
  }

  cancelBooking(timeSlotId: string): boolean {
    const timeSlot = this.timeSlots.find(slot => slot.id === timeSlotId);
    if (timeSlot) {
      timeSlot.isBooked = false;
      timeSlot.bookingDate = undefined;
      timeSlot.bookedBy = undefined;
      return true;
    }
    return false;
  }

  // Weekly Schedule
  async getWeeklySchedule(): Promise<WeeklySchedule> {
    const all = await this.getAllTimeSlots();
    return {
      monday: all.filter(s => s.day === 'Monday'),
      tuesday: all.filter(s => s.day === 'Tuesday'),
      wednesday: all.filter(s => s.day === 'Wednesday'),
      thursday: all.filter(s => s.day === 'Thursday'),
      friday: all.filter(s => s.day === 'Friday'),
    };
  }

  // Search and Filter
  searchRooms(query: string): Room[] {
    const lowerQuery = query.toLowerCase();
    return this.rooms.filter(room =>
      room.name.toLowerCase().includes(lowerQuery) ||
      room.building.toLowerCase().includes(lowerQuery) ||
      room.type.toLowerCase().includes(lowerQuery)
    );
  }

  searchCourses(query: string): Course[] {
    const lowerQuery = query.toLowerCase();
    return this.courses.filter(course =>
      course.name.toLowerCase().includes(lowerQuery) ||
      course.instructor.toLowerCase().includes(lowerQuery) ||
      course.department.toLowerCase().includes(lowerQuery)
    );
  }

  // Get available time slots for a room on a specific day
  getAvailableTimeSlotsForRoom(roomId: string, day: TimeSlot['day']): { startTime: string; endTime: string }[] {
    const bookedSlots = this.timeSlots.filter(slot => 
      slot.roomId === roomId && slot.day === day && slot.isBooked
    );

    // Define standard time slots (you can customize these)
    const standardSlots = [
      { startTime: '08:00', endTime: '09:30' },
      { startTime: '09:00', endTime: '10:30' },
      { startTime: '10:00', endTime: '11:30' },
      { startTime: '11:00', endTime: '12:30' },
      { startTime: '13:00', endTime: '14:30' },
      { startTime: '14:00', endTime: '15:30' },
      { startTime: '15:00', endTime: '16:30' },
      { startTime: '16:00', endTime: '17:30' },
      { startTime: '17:00', endTime: '18:30' }
    ];

    // Filter out booked slots
    return standardSlots.filter(slot => {
      return !bookedSlots.some(bookedSlot => 
        (slot.startTime >= bookedSlot.startTime && slot.startTime < bookedSlot.endTime) ||
        (slot.endTime > bookedSlot.startTime && slot.endTime <= bookedSlot.endTime) ||
        (slot.startTime <= bookedSlot.startTime && slot.endTime >= bookedSlot.endTime)
      );
    });
  }

  // Get room availability for a specific time
  isRoomAvailable(roomId: string, day: TimeSlot['day'], startTime: string, endTime: string): boolean {
    const conflictingSlots = this.timeSlots.filter(slot => 
      slot.roomId === roomId && 
      slot.day === day && 
      slot.isBooked &&
      ((startTime >= slot.startTime && startTime < slot.endTime) ||
       (endTime > slot.startTime && endTime <= slot.endTime) ||
       (startTime <= slot.startTime && endTime >= slot.endTime))
    );

    return conflictingSlots.length === 0;
  }
}

export const timetableService = new TimetableService();
