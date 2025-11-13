// ========================================
// DEPARTMENT & FACULTY CONFIGURATION
// ========================================
// 
// This file contains all the academic departments, faculty members, and services.
// You can easily add, modify, or remove departments and staff by editing this file.
//
// FORMAT:
// - id: unique identifier (auto-generated)
// - name: full department name
// - code: short department code (e.g., IT, CSE)
// - description: detailed description of the department
// - building: building where department is located
// - floor: floor information
// - headOfDepartment: name of department head
// - contactEmail: department contact email
// - contactPhone: department contact phone
// - services: array of services offered by the department
// - staff: array of faculty and staff members
//
// STAFF FORMAT:
// - id: unique identifier (auto-generated)
// - name: full name of staff member
// - position: job title/position
// - email: staff member's email
// - phone: staff member's phone (optional)
// - office: office location (optional)
// - department: department code (auto-filled)
// - specialization: areas of expertise (optional)
// - imageUrl: URL to staff photo (optional)
//
// ========================================

export const DEPARTMENT_CONFIG = [
  {
    id: '1',
    name: 'Information Technology',
    code: 'IT',
    description: 'Department of Information Technology offering undergraduate and graduate programs in software development, cybersecurity, data science, and IT infrastructure management.',
    building: 'Engineering Building',
    floor: '3rd Floor',
    headOfDepartment: 'Dr. P. Shenbagam',
    contactEmail: 'it@university.edu',
    contactPhone: '+1-555-0123',
    services: [
      'Academic Advising',
      'Career Counseling',
      'Research Opportunities',
      'Industry Partnerships',
      'Internship Programs',
      'Graduate School Guidance',
      'Technical Workshops',
      'Programming Competitions',
      'Cybersecurity Training',
      'Data Science Projects',
      'Cloud Computing Labs',
      'Network Administration'
    ],
    staff: [
      {
        id: '1',
        name: 'Dr. P. Shenbagam',
        position: 'Assistant Professor III & Head Incharge',
        email: 'shenbagam.p.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Data Science, Image Processing, Multimedia Systems'
      },
      {
        id: '2',
        name: 'Dr. L. Latha',
        position: 'Professor',
        email: 'latha.l.cse@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Cyber Security'
      },
      {
        id: '3',
        name: 'Dr. N. Rajathi',
        position: 'Professor',
        email: 'rajathi.n.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Cyber Security, Artificial Intelligence'
      },
      {
        id: '4',
        name: 'Dr. M. Alamelu',
        position: 'Associate Professor',
        email: 'alamelu.m.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Automation and Artificial Intelligence'
      },
      {
        id: '5',
        name: 'Dr. P. C. Thirumal',
        position: 'Associate Professor',
        email: 'thirumal.pc.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Data Science, Visualization and Analytics'
      },
      {
        id: '6',
        name: 'Dr. S. Nithya Roopa',
        position: 'Assistant Professor III',
        email: 'nithyaroopa.s.cse@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Data Science, Visualization and Analytics'
      },
      {
        id: '7',
        name: 'Dr. V. Sujitha',
        position: 'Assistant Professor III',
        email: 'sujitha.v.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Networking, Artificial Intelligence'
      },
      {
        id: '8',
        name: 'Dr. S. Sathyavathi',
        position: 'Assistant Professor (SRG)',
        email: 'sathyavathi.s.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Web and Software development, Data Science'
      },
      {
        id: '9',
        name: 'Dr. S. Kanagaraj',
        position: 'Assistant Professor II',
        email: 'kanagaraj.s.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Cloud computing, Data Science'
      },
      {
        id: '10',
        name: 'Ms. X. Francis Jency',
        position: 'Assistant Professor II',
        email: 'francisjency.x.cse@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Networking, Internet of Things'
      },
      {
        id: '11',
        name: 'Ms. G. Shobana',
        position: 'Assistant Professor I',
        email: 'shobana.g.ise@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Internet of Things, Edge and UAV'
      },
      {
        id: '12',
        name: 'Mr. C. Jeganathan',
        position: 'Assistant Professor II',
        email: 'jeganathan.c.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Cloud Computing'
      },
      {
        id: '13',
        name: 'Ms. P. Parameswari',
        position: 'Assistant Professor I',
        email: 'parameswari.p.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Networking, UAV'
      },
      {
        id: '14',
        name: 'Mr. Abhijith C Prakash',
        position: 'Assistant Professor I',
        email: 'abhijith.c.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Artificial Intelligence'
      },
      {
        id: '15',
        name: 'Ms. T. Shruthi',
        position: 'Assistant Professor I',
        email: 'shruthi.t.it@kct.ac.in',
        phone: '+91-0422-xxxxxxx',
        office: 'IT Staff Room',
        department: 'IT',
        specialization: 'Big data and Cloud Computing'
      }
    ]
  }
];

// ========================================
// ADDING NEW DEPARTMENTS:
// ========================================
// 
// To add a new department, copy this template and fill in the details:
//
// {
//   id: '2', // Increment the ID
//   name: 'Your Department Name',
//   code: 'CODE', // Short 2-4 letter code
//   description: 'Detailed description of your department',
//   building: 'Building Name',
//   floor: 'Floor Information',
//   headOfDepartment: 'Department Head Name',
//   contactEmail: 'department@university.edu',
//   contactPhone: '+1-555-XXXX',
//   services: ['Service 1', 'Service 2', 'Service 3'],
//   staff: [
//     {
//       id: '7', // Increment staff ID
//       name: 'Staff Member Name',
//       position: 'Position Title',
//       email: 'email@university.edu',
//       phone: '+1-555-XXXX', // Optional
//       office: 'Building-Room', // Optional
//       department: 'CODE', // Same as department code
//       specialization: 'Areas of expertise' // Optional
//     }
//   ]
// }
//
// ========================================
// ADDING STAFF TO EXISTING DEPARTMENTS:
// ========================================
//
// To add a new staff member to an existing department:
// 1. Find the department in the array
// 2. Add a new staff object to the staff array
// 3. Increment the staff ID
// 4. Set the department field to match the department code
//
// ========================================
// MODIFYING EXISTING DEPARTMENTS:
// ========================================
//
// You can modify any field of existing departments:
// - Change names, descriptions, or contact information
// - Update building or floor information
// - Add or remove services
// - Modify staff information
//
// ========================================
// REMOVING DEPARTMENTS OR STAFF:
// ========================================
//
// Simply delete the entire department or staff object from the array.
// Make sure to keep the array syntax valid (commas, brackets).
//
// ========================================
