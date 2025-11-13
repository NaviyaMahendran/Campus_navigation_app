// ========================================
// TIMETABLE & ROOM CONFIGURATION
// ========================================
// 
// This file contains all the timetable information, room details, and course schedules.
// You can easily add, modify, or remove rooms, courses, and time slots by editing this file.
//
// ROOM FORMAT:
// - id: unique identifier (auto-generated)
// - name: room name/number
// - building: building where room is located
// - floor: floor information
// - capacity: maximum number of people
// - type: room type (classroom, lab, lecture-hall, meeting-room, computer-lab)
// - equipment: array of available equipment (optional)
// - isAvailable: whether room is available for booking
//
// COURSE FORMAT:
// - id: unique identifier (auto-generated)
// - name: full course name
// - instructor: instructor name
// - department: department offering the course
// - credits: number of credit hours
// - description: course description
// - maxStudents: maximum enrollment
// - currentStudents: current enrollment
//
// TIMESLOT FORMAT:
// - id: unique identifier (auto-generated)
// - startTime: start time (24-hour format, e.g., "09:00")
// - endTime: end time (24-hour format, e.g., "10:30")
// - day: day of week (Monday, Tuesday, Wednesday, Thursday, Friday)
// - roomId: ID of the room (must match a room in ROOMS array)
// - courseId: ID of the course (must match a course in COURSES array)
// - instructorId: ID of the instructor (can be any string for now)
// - type: type of session (lecture, lab, tutorial, exam, meeting)
// - isBooked: whether the time slot is booked
//
// ========================================

export const ROOMS = [
  {
    id: '1',
    name: 'Computer Lab A',
    building: 'Engineering Building',
    floor: '2nd Floor',
    capacity: 25,
    type: 'computer-lab' as const,
    equipment: ['25 Computers', 'Projector', 'Network Access', 'Printing Station', 'Software Development Tools'],
    isAvailable: true
  },
  {
    id: '2',
    name: 'Computer Lab B',
    building: 'Engineering Building',
    floor: '2nd Floor',
    capacity: 25,
    type: 'computer-lab' as const,
    equipment: ['25 Computers', 'Projector', 'Network Access', 'Printing Station', 'Database Tools'],
    isAvailable: true
  },
  {
    id: '3',
    name: 'Cybersecurity Lab',
    building: 'Engineering Building',
    floor: '3rd Floor',
    capacity: 20,
    type: 'lab' as const,
    equipment: ['Security Workstations', 'Network Simulators', 'Penetration Testing Tools', 'Forensics Equipment'],
    isAvailable: true
  },
  {
    id: '4',
    name: 'Data Science Lab',
    building: 'Engineering Building',
    floor: '3rd Floor',
    capacity: 20,
    type: 'lab' as const,
    equipment: ['High-Performance Workstations', 'Data Visualization Tools', 'Machine Learning Software', 'Big Data Platforms'],
    isAvailable: true
  },
  {
    id: '5',
    name: 'Innovation Lab',
    building: 'Engineering Building',
    floor: '3rd Floor',
    capacity: 40,
    type: 'lab' as const,
    equipment: ['3D Printers', 'Laser Cutters', 'Arduino Kits', 'Prototyping Tools', 'IoT Devices'],
    isAvailable: true
  },
  {
    id: '6',
    name: 'Lecture Hall 1',
    building: 'Engineering Building',
    floor: 'Ground Floor',
    capacity: 150,
    type: 'lecture-hall' as const,
    equipment: ['Large Projector', 'Sound System', 'Microphone', 'Recording Equipment', 'Interactive Whiteboard'],
    isAvailable: true
  },
  {
    id: '7',
    name: 'Meeting Room A',
    building: 'Engineering Building',
    floor: '1st Floor',
    capacity: 15,
    type: 'meeting-room' as const,
    equipment: ['TV Screen', 'Whiteboard', 'Conference Table', 'Video Conferencing', 'Presentation Tools'],
    isAvailable: true
  },
  {
    id: '8',
    name: 'Conference Room B',
    building: 'Engineering Building',
    floor: '1st Floor',
    capacity: 25,
    type: 'meeting-room' as const,
    equipment: ['Projector', 'Whiteboard', 'Conference Phone', 'Video Conferencing', 'Collaboration Tools'],
    isAvailable: true
  }
];

export const COURSES = [
  {
    id: '1',
    name: 'Introduction to Computer Science',
    instructor: 'Dr. Sarah Johnson',
    department: 'Information Technology',
    credits: 3,
    description: 'Basic concepts of computer science and programming fundamentals. Covers algorithms, data structures, and problem-solving techniques.',
    maxStudents: 30,
    currentStudents: 28
  },
  {
    id: '2',
    name: 'Data Structures and Algorithms',
    instructor: 'Prof. Michael Chen',
    department: 'Information Technology',
    credits: 4,
    description: 'Advanced programming concepts and problem-solving techniques. Focuses on efficient data structures and algorithm design.',
    maxStudents: 25,
    currentStudents: 22
  },
  {
    id: '3',
    name: 'Software Engineering',
    instructor: 'Dr. Emily Rodriguez',
    department: 'Information Technology',
    credits: 4,
    description: 'Software development lifecycle, design patterns, testing, and project management. Includes team-based software project.',
    maxStudents: 25,
    currentStudents: 20
  },
  {
    id: '4',
    name: 'Database Systems',
    instructor: 'Prof. Michael Chen',
    department: 'Information Technology',
    credits: 3,
    description: 'Database design, SQL, normalization, and database management systems. Covers both relational and NoSQL databases.',
    maxStudents: 30,
    currentStudents: 25
  },
  {
    id: '5',
    name: 'Computer Networks',
    instructor: 'Dr. Emily Rodriguez',
    department: 'Information Technology',
    credits: 3,
    description: 'Network protocols, architecture, security, and administration. Includes hands-on network configuration and troubleshooting.',
    maxStudents: 25,
    currentStudents: 22
  },
  {
    id: '6',
    name: 'Cybersecurity Fundamentals',
    instructor: 'Dr. Emily Rodriguez',
    department: 'Information Technology',
    credits: 3,
    description: 'Introduction to cybersecurity principles, threats, and defense mechanisms. Covers ethical hacking and security best practices.',
    maxStudents: 30,
    currentStudents: 28
  },
  {
    id: '7',
    name: 'Data Science and Analytics',
    instructor: 'Dr. Lisa Wang',
    department: 'Information Technology',
    credits: 4,
    description: 'Data analysis, machine learning, and statistical modeling. Includes Python programming and real-world data projects.',
    maxStudents: 25,
    currentStudents: 20
  },
  {
    id: '8',
    name: 'Web Development',
    instructor: 'Prof. James Wilson',
    department: 'Information Technology',
    credits: 3,
    description: 'Modern web development using HTML, CSS, JavaScript, and frameworks. Covers responsive design and web applications.',
    maxStudents: 30,
    currentStudents: 25
  },
  {
    id: '9',
    name: 'Mobile App Development',
    instructor: 'Prof. James Wilson',
    department: 'Information Technology',
    credits: 3,
    description: 'Mobile application development for iOS and Android. Covers UI/UX design and mobile-specific programming concepts.',
    maxStudents: 25,
    currentStudents: 20
  },
  {
    id: '10',
    name: 'Cloud Computing',
    instructor: 'Prof. Michael Chen',
    department: 'Information Technology',
    credits: 3,
    description: 'Cloud platforms, virtualization, and distributed systems. Includes hands-on experience with AWS, Azure, and Google Cloud.',
    maxStudents: 25,
    currentStudents: 18
  },
  {
    id: '11',
    name: 'Artificial Intelligence',
    instructor: 'Dr. Sarah Johnson',
    department: 'Information Technology',
    credits: 4,
    description: 'AI fundamentals, machine learning algorithms, and neural networks. Includes practical AI project implementation.',
    maxStudents: 25,
    currentStudents: 22
  },
  {
    id: '12',
    name: 'Operating Systems',
    instructor: 'Prof. David Kim',
    department: 'Information Technology',
    credits: 3,
    description: 'OS concepts, process management, memory management, and file systems. Covers both theoretical and practical aspects.',
    maxStudents: 30,
    currentStudents: 25
  }
];

export const TIMESLOTS = [
  // Monday Schedule
  {
    id: '1',
    startTime: '09:00',
    endTime: '10:30',
    day: 'Monday' as const,
    roomId: '1',
    courseId: '1',
    instructorId: '1',
    type: 'lecture' as const,
    isBooked: true
  },
  {
    id: '2',
    startTime: '11:00',
    endTime: '12:30',
    day: 'Monday' as const,
    roomId: '2',
    courseId: '2',
    instructorId: '2',
    type: 'lab' as const,
    isBooked: true
  },
  {
    id: '3',
    startTime: '14:00',
    endTime: '15:30',
    day: 'Monday' as const,
    roomId: '3',
    courseId: '6',
    instructorId: '3',
    type: 'lecture' as const,
    isBooked: true
  },
  {
    id: '4',
    startTime: '16:00',
    endTime: '17:30',
    day: 'Monday' as const,
    roomId: '4',
    courseId: '7',
    instructorId: '5',
    type: 'lecture' as const,
    isBooked: true
  },

  // Tuesday Schedule
  {
    id: '5',
    startTime: '09:00',
    endTime: '10:30',
    day: 'Tuesday' as const,
    roomId: '5',
    courseId: '8',
    instructorId: '6',
    type: 'lecture' as const,
    isBooked: true
  },
  {
    id: '6',
    startTime: '11:00',
    endTime: '12:30',
    day: 'Tuesday' as const,
    roomId: '6',
    courseId: '9',
    instructorId: '6',
    type: 'lecture' as const,
    isBooked: true
  },
  {
    id: '7',
    startTime: '14:00',
    endTime: '15:30',
    day: 'Tuesday' as const,
    roomId: '7',
    courseId: '10',
    instructorId: '2',
    type: 'lecture' as const,
    isBooked: true
  },

  // Wednesday Schedule
  {
    id: '8',
    startTime: '09:00',
    endTime: '10:30',
    day: 'Wednesday' as const,
    roomId: '1',
    courseId: '1',
    instructorId: '1',
    type: 'tutorial' as const,
    isBooked: true
  },
  {
    id: '9',
    startTime: '11:00',
    endTime: '12:30',
    day: 'Wednesday' as const,
    roomId: '2',
    courseId: '2',
    instructorId: '2',
    type: 'lecture' as const,
    isBooked: true
  },
  {
    id: '10',
    startTime: '14:00',
    endTime: '15:30',
    day: 'Wednesday' as const,
    roomId: '3',
    courseId: '11',
    instructorId: '1',
    type: 'lecture' as const,
    isBooked: true
  },

  // Thursday Schedule
  {
    id: '11',
    startTime: '09:00',
    endTime: '10:30',
    day: 'Thursday' as const,
    roomId: '4',
    courseId: '3',
    instructorId: '3',
    type: 'tutorial' as const,
    isBooked: true
  },
  {
    id: '12',
    startTime: '11:00',
    endTime: '12:30',
    day: 'Thursday' as const,
    roomId: '5',
    courseId: '4',
    instructorId: '2',
    type: 'lab' as const,
    isBooked: true
  },
  {
    id: '13',
    startTime: '14:00',
    endTime: '15:30',
    day: 'Thursday' as const,
    roomId: '6',
    courseId: '5',
    instructorId: '3',
    type: 'lecture' as const,
    isBooked: true
  },

  // Friday Schedule
  {
    id: '14',
    startTime: '09:00',
    endTime: '10:30',
    day: 'Friday' as const,
    roomId: '7',
    courseId: '12',
    instructorId: '4',
    type: 'lecture' as const,
    isBooked: true
  },
  {
    id: '15',
    startTime: '11:00',
    endTime: '12:30',
    day: 'Friday' as const,
    roomId: '8',
    courseId: '6',
    instructorId: '3',
    type: 'lab' as const,
    isBooked: true
  },
  {
    id: '16',
    startTime: '14:00',
    endTime: '15:30',
    day: 'Friday' as const,
    roomId: '1',
    courseId: '8',
    instructorId: '6',
    type: 'tutorial' as const,
    isBooked: true
  }
];

// ========================================
// ADDING NEW ROOMS:
// ========================================
// 
// To add a new room, copy this template and fill in the details:
//
// {
//   id: '9', // Increment the ID
//   name: 'Your Room Name',
//   building: 'Building Name',
//   floor: 'Floor Information',
//   capacity: 30, // Number of people
//   type: 'classroom', // Choose from: classroom, lab, lecture-hall, meeting-room, computer-lab
//   equipment: ['Equipment 1', 'Equipment 2'], // Optional: array of equipment
//   isAvailable: true // Set to false if room is not available
// }
//
// ========================================
// ADDING NEW COURSES:
// ========================================
//
// To add a new course, copy this template and fill in the details:
//
// {
//   id: '9', // Increment the ID
//   name: 'Full Course Name',
//   instructor: 'Instructor Name',
//   department: 'Department Name',
//   credits: 3, // Number of credit hours
//   description: 'Detailed course description',
//   maxStudents: 30, // Maximum enrollment
//   currentStudents: 0 // Current enrollment
// }
//
// ========================================
// ADDING NEW TIMESLOTS:
// ========================================
//
// To add a new time slot, copy this template and fill in the details:
//
// {
//   id: '17', // Increment the ID
//   startTime: '09:00', // Start time (24-hour format)
//   endTime: '10:30', // End time (24-hour format)
//   day: 'Monday', // Day of week
//   roomId: '1', // Must match a room ID from ROOMS array
//   courseId: '1', // Must match a course ID from COURSES array
//   instructorId: '1', // Instructor ID (can be any string)
//   type: 'lecture', // Choose from: lecture, lab, tutorial, exam, meeting
//   isBooked: true // Set to true if already booked
// }
//
// ========================================
// MODIFYING EXISTING ENTRIES:
// ========================================
//
// You can modify any field of existing rooms, courses, or time slots:
// - Change names, descriptions, or capacity
// - Update building or floor information
// - Add or remove equipment
// - Modify course details or instructor information
// - Change time slots or room assignments
//
// ========================================
// REMOVING ENTRIES:
// ========================================
//
// Simply delete the entire object from the array.
// Make sure to keep the array syntax valid (commas, brackets).
// Note: If you remove a room or course, you should also remove or update
// any time slots that reference it.
//
// ========================================
