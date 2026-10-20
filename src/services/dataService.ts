/**
 * Smart Hostel Management System - Data Service
 * Implements a clean Data Access Layer that simulates MySQL Database operations
 * and provides persistent LocalStorage state for live B.Tech viva demonstration.
 */

import {
  Hostel,
  HostelBlock,
  HostelFloor,
  HostelHierarchy,
  HostelNumberingConfig,
  Room,
  Bed,
  Student,
  Allocation,
  Complaint,
  LeaveRequest,
  GatePass,
  FeePayment,
  Notice,
  MessMenuDay,
  MessFeedback,
  Visitor,
  MaintenanceRecord,
  ActivityItem,
  RoommateProfile,
  ComplaintStatus,
  RoomStatus,
} from '../types';
import {
  GIRLS_HOSTEL_CONFIG,
  BOYS_HOSTEL_CONFIG,
  DEFAULT_NUMBERING_CONFIG,
  generateHostelDataFromConfig,
  buildHostelHierarchyTree,
  buildRoomId,
} from '../utils/hostelConfig';

const STORAGE_PREFIX = 'SHMS_';
const SCHEMA_VERSION = 'v7_girls_hostel_verified_400_stable_ids';

class DataService {
  private hostels: Hostel[] = [];
  private blocks: HostelBlock[] = [];
  private floors: HostelFloor[] = [];
  private rooms: Room[] = [];
  private beds: Bed[] = [];
  private students: Student[] = [];
  private allocations: Allocation[] = [];
  private complaints: Complaint[] = [];
  private leaveRequests: LeaveRequest[] = [];
  private gatePasses: GatePass[] = [];
  private feePayments: FeePayment[] = [];
  private notices: Notice[] = [];
  private messMenu: MessMenuDay[] = [];
  private messFeedbacks: MessFeedback[] = [];
  private visitors: Visitor[] = [];
  private maintenanceRecords: MaintenanceRecord[] = [];
  private activityLogs: ActivityItem[] = [];
  private roommateProfiles: RoommateProfile[] = [];

  constructor() {
    this.initData();
  }

  private load<T>(key: string, defaultData: T): T {
    try {
      if (typeof localStorage === 'undefined') return defaultData;
      const stored = localStorage.getItem(STORAGE_PREFIX + key);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error loading ' + key + ' from localStorage', e);
    }
    return defaultData;
  }

  private save(key: string, data: any): void {
    try {
      if (typeof localStorage === 'undefined') return;
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving ' + key + ' to localStorage', e);
    }
  }

  public resetAllData(): void {
    if (typeof localStorage !== 'undefined') {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith(STORAGE_PREFIX)) {
          localStorage.removeItem(k);
        }
      });
    }
    this.initData(true);
    this.addActivity('System Data Reset', 'All database tables restored to initial seed state', 'bi-arrow-clockwise', 'bg-warning text-dark');
  }

  private initData(forceReset: boolean = false): void {
    const hasLocalStorage = typeof localStorage !== 'undefined';
    const currentVersion = hasLocalStorage ? localStorage.getItem(STORAGE_PREFIX + 'schema_version') : null;
    const isNewVersion = currentVersion !== SCHEMA_VERSION;

    if (forceReset || isNewVersion || !hasLocalStorage || !localStorage.getItem(STORAGE_PREFIX + 'initialized')) {
      this.seedInitialData();
      if (hasLocalStorage) {
        localStorage.setItem(STORAGE_PREFIX + 'initialized', 'true');
        localStorage.setItem(STORAGE_PREFIX + 'schema_version', SCHEMA_VERSION);
      }
    } else {
      this.hostels = this.load('hostels', []);
      this.blocks = this.load('blocks', []);
      this.floors = this.load('floors', []);
      this.rooms = this.load('rooms', []);
      this.beds = this.load('beds', []);
      this.students = this.load('students', []);
      this.allocations = this.load('allocations', []);
      this.complaints = this.load('complaints', []);
      this.leaveRequests = this.load('leaveRequests', []);
      this.gatePasses = this.load('gatePasses', []);
      this.feePayments = this.load('feePayments', []);
      this.notices = this.load('notices', []);
      this.messMenu = this.load('messMenu', []);
      this.messFeedbacks = this.load('messFeedbacks', []);
      this.visitors = this.load('visitors', []);
      this.maintenanceRecords = this.load('maintenanceRecords', []);
      this.activityLogs = this.load('activityLogs', []);
      this.roommateProfiles = this.load('roommateProfiles', []);
    }
  }

  private seedInitialData(): void {
    // 1. GENERATE SCALABLE HOSTEL HIERARCHIES FROM CONFIGURATION
    // Girls Hostel Complex is the ONLY configured active hostel for this phase (Blocks A-E, 400 provisional rooms)
    const girlsData = generateHostelDataFromConfig(GIRLS_HOSTEL_CONFIG);

    this.blocks = [...girlsData.blocks];
    this.floors = [...girlsData.floors];
    this.rooms = [...girlsData.rooms];
    this.beds = [...girlsData.beds];

    // 2. RESIDENTIAL BLOCKS & HOSTELS (Girls Hostel Blocks A-E exclusively)
    this.hostels = [
      {
        id: 'HOSTEL_GIRLS_A',
        code: 'BLOCK A',
        name: 'Girls Hostel - Block A (Gargi Hall)',
        type: 'Girls',
        totalFloors: 4,
        floors: 4,
        totalRooms: 80,
        wardenName: 'Dr. Meenakshi Sundaram',
        wardenPhone: '+91 98765 43222',
        address: 'South-East Campus, Academic Ring Road, Sector 4',
        caretakerName: 'Mrs. Sunita Verma',
        caretakerPhone: '+91 98765 43223',
        blockId: 'A',
        wings: ['East Wing', 'Central', 'West Wing'],
      },
      {
        id: 'HOSTEL_GIRLS_B',
        code: 'BLOCK B',
        name: 'Girls Hostel - Block B (Kalpana Chawla Hall)',
        type: 'Girls',
        totalFloors: 4,
        floors: 4,
        totalRooms: 80,
        wardenName: 'Prof. Sunita Deshmukh',
        wardenPhone: '+91 98765 43220',
        address: 'East Campus, Academic Ring Road, Sector 4',
        caretakerName: 'Mrs. Anjali Roy',
        caretakerPhone: '+91 98765 43221',
        blockId: 'B',
        wings: ['East Wing', 'Central', 'West Wing'],
      },
      {
        id: 'HOSTEL_GIRLS_C',
        code: 'BLOCK C',
        name: 'Girls Hostel - Block C (Maitreyi Hall)',
        type: 'Girls',
        totalFloors: 4,
        floors: 4,
        totalRooms: 80,
        wardenName: 'Dr. Rachna Sen',
        wardenPhone: '+91 98765 43224',
        address: 'South-East Campus, Academic Ring Road, Sector 4',
        caretakerName: 'Mrs. Kavita Joshi',
        caretakerPhone: '+91 98765 43225',
        blockId: 'C',
        wings: ['East Wing', 'Central', 'West Wing'],
      },
      {
        id: 'HOSTEL_GIRLS_D',
        code: 'BLOCK D',
        name: 'Girls Hostel - Block D (Kasturba Hall)',
        type: 'Girls',
        totalFloors: 4,
        floors: 4,
        totalRooms: 80,
        wardenName: 'Dr. Pratibha Patil',
        wardenPhone: '+91 98765 43226',
        address: 'South-East Campus, Academic Ring Road, Sector 4',
        caretakerName: 'Mrs. Rekha Sharma',
        caretakerPhone: '+91 98765 43227',
        blockId: 'D',
        wings: ['East Wing', 'Central', 'West Wing'],
      },
      {
        id: 'HOSTEL_GIRLS_E',
        code: 'BLOCK E',
        name: 'Girls Hostel - Block E (Rani Laxmibai Hall)',
        type: 'Girls',
        totalFloors: 4,
        floors: 4,
        totalRooms: 80,
        wardenName: 'Dr. Vandana Shiva',
        wardenPhone: '+91 98765 43228',
        address: 'South-East Campus, Academic Ring Road, Sector 4',
        caretakerName: 'Mrs. Shanti Devi',
        caretakerPhone: '+91 98765 43229',
        blockId: 'E',
        wings: ['East Wing', 'Central', 'West Wing'],
      },
    ];

    // 3. STUDENTS (Realistic diverse profiles)
    this.students = [
      {
        studentId: 'STU-1021',
        name: 'Rahul Sharma',
        email: 'rahul.sharma@campus.edu',
        phone: '+91 98450 12345',
        course: 'B.Tech Computer Science & Engineering',
        semester: 3,
        dob: '2005-04-12',
        gender: 'Male',
        address: '42, Shanti Nagar, Civil Lines, Jaipur, RJ',
        parentName: 'Mr. Rajesh Sharma',
        parentContact: '+91 94140 54321',
        photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_A',
        roomNumber: '203',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'B+',
      },
      {
        studentId: 'STU-1022',
        name: 'Aditya Verma',
        email: 'aditya.verma@campus.edu',
        phone: '+91 98450 12346',
        course: 'B.Tech Computer Science & Engineering',
        semester: 3,
        dob: '2005-08-21',
        gender: 'Male',
        address: '15/B, Gomti Nagar, Lucknow, UP',
        parentName: 'Mr. Arvind Verma',
        parentContact: '+91 94140 54322',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_A',
        roomNumber: '203',
        bedNumber: 2,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'O+',
      },
      {
        studentId: 'STU-1023',
        name: 'Rohan Kulkarni',
        email: 'rohan.k@campus.edu',
        phone: '+91 98450 12347',
        course: 'B.Tech Information Technology',
        semester: 3,
        dob: '2005-02-14',
        gender: 'Male',
        address: '77, Kothrud, Pune, MH',
        parentName: 'Mr. S. Kulkarni',
        parentContact: '+91 94140 54323',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_A',
        roomNumber: '101',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'A+',
      },
      {
        studentId: 'STU-1024',
        name: 'Harsh Vardhan Singh',
        email: 'harsh.singh@campus.edu',
        phone: '+91 98450 12348',
        course: 'B.Tech Mechanical Engineering',
        semester: 5,
        dob: '2004-11-05',
        gender: 'Male',
        address: 'Sector 62, Noida, UP',
        parentName: 'Col. D. S. Singh',
        parentContact: '+91 94140 54324',
        photo: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_A',
        roomNumber: '101',
        bedNumber: 2,
        status: 'Active',
        admissionYear: 2023,
        bloodGroup: 'AB+',
      },
      {
        studentId: 'STU-1025',
        name: 'Siddharth Iyer',
        email: 'siddharth.iyer@campus.edu',
        phone: '+91 98450 12349',
        course: 'B.Tech Electronics & Comm. Engg',
        semester: 3,
        dob: '2005-09-18',
        gender: 'Male',
        address: 'Indiranagar, Bengaluru, KA',
        parentName: 'Mr. N. Iyer',
        parentContact: '+91 94140 54325',
        photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_A',
        roomNumber: '102',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'O-',
      },
      {
        studentId: 'STU-1026',
        name: 'Manish Patel',
        email: 'manish.patel@campus.edu',
        phone: '+91 98450 12350',
        course: 'B.Tech Civil Engineering',
        semester: 5,
        dob: '2004-06-30',
        gender: 'Male',
        address: 'Drive-in Road, Ahmedabad, GJ',
        parentName: 'Mr. K. Patel',
        parentContact: '+91 94140 54326',
        photo: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_A',
        roomNumber: '102',
        bedNumber: 2,
        status: 'Active',
        admissionYear: 2023,
        bloodGroup: 'B+',
      },
      {
        studentId: 'STU-1027',
        name: 'Tanya Sengupta',
        email: 'tanya.s@campus.edu',
        phone: '+91 98450 12351',
        course: 'B.Tech Computer Science & Engineering',
        semester: 3,
        dob: '2005-07-15',
        gender: 'Female',
        address: 'Salt Lake City, Kolkata, WB',
        parentName: 'Dr. B. Sengupta',
        parentContact: '+91 94140 54327',
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_B',
        roomNumber: '111',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'A+',
      },
      {
        studentId: 'STU-1028',
        name: 'Pooja Nair',
        email: 'pooja.nair@campus.edu',
        phone: '+91 98450 12352',
        course: 'B.Tech AI & Data Science',
        semester: 3,
        dob: '2005-12-03',
        gender: 'Female',
        address: 'Panampilly Nagar, Kochi, KL',
        parentName: 'Mr. R. Nair',
        parentContact: '+91 94140 54328',
        photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_B',
        roomNumber: '111',
        bedNumber: 2,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'O+',
      },
      {
        studentId: 'STU-1029',
        name: 'Aayush Bansal',
        email: 'aayush.b@campus.edu',
        phone: '+91 98450 12353',
        course: 'B.Tech Electrical Engineering',
        semester: 3,
        dob: '2005-03-22',
        gender: 'Male',
        address: 'Model Town, Delhi, DL',
        parentName: 'Mr. V. Bansal',
        parentContact: '+91 94140 54329',
        photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_A',
        roomNumber: '105',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'B-',
      },
      {
        studentId: 'STU-1030',
        name: 'Devendra Meena',
        email: 'devendra.m@campus.edu',
        phone: '+91 98450 12354',
        course: 'B.Tech Computer Science & Engineering',
        semester: 3,
        dob: '2005-05-19',
        gender: 'Male',
        address: 'Kota Junction, Kota, RJ',
        parentName: 'Mr. O. Meena',
        parentContact: '+91 94140 54330',
        photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=240&auto=format&fit=crop&q=80',
        hostelId: '',
        roomNumber: '',
        bedNumber: 0,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'AB-',
      },
      {
        studentId: 'STU-1031',
        name: 'Karanvir Grover',
        email: 'karanvir.g@campus.edu',
        phone: '+91 98450 12355',
        course: 'B.Tech Computer Science & Engineering',
        semester: 1,
        dob: '2006-01-10',
        gender: 'Male',
        address: 'Sector 17, Chandigarh, CH',
        parentName: 'Mr. G. Grover',
        parentContact: '+91 94140 54331',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&auto=format&fit=crop&q=80',
        hostelId: '',
        roomNumber: '',
        bedNumber: 0,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'O+',
      },
      {
        studentId: 'STU-1032',
        name: 'Vikramaditya Rao',
        email: 'vikram.rao@campus.edu',
        phone: '+91 98450 12356',
        course: 'B.Tech Mechanical Engineering',
        semester: 3,
        dob: '2005-10-10',
        gender: 'Male',
        address: 'Banjara Hills, Hyderabad, TS',
        parentName: 'Mr. P. Rao',
        parentContact: '+91 94140 54332',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_A',
        roomNumber: '201',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'A-',
      },
      {
        studentId: 'STU-1040',
        name: 'Ananya Gupta',
        email: 'ananya.g@campus.edu',
        phone: '+91 98450 12360',
        course: 'B.Tech Computer Science & Engineering',
        semester: 3,
        dob: '2005-06-18',
        gender: 'Female',
        address: 'Vasant Kunj, New Delhi, DL',
        parentName: 'Mr. S. Gupta',
        parentContact: '+91 94140 54340',
        photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_A',
        roomNumber: '102',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'B+',
      },
      {
        studentId: 'STU-1041',
        name: 'Ritu Saxena',
        email: 'ritu.s@campus.edu',
        phone: '+91 98450 12361',
        course: 'B.Tech Information Technology',
        semester: 3,
        dob: '2005-09-24',
        gender: 'Female',
        address: 'Aliganj, Lucknow, UP',
        parentName: 'Mr. A. Saxena',
        parentContact: '+91 94140 54341',
        photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_A',
        roomNumber: '102',
        bedNumber: 2,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'O+',
      },
      {
        studentId: 'STU-1042',
        name: 'Sneha Patel',
        email: 'sneha.p@campus.edu',
        phone: '+91 98450 12362',
        course: 'B.Tech Electronics & Comm. Engg',
        semester: 5,
        dob: '2004-03-12',
        gender: 'Female',
        address: 'Navrangpura, Ahmedabad, GJ',
        parentName: 'Mr. M. Patel',
        parentContact: '+91 94140 54342',
        photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_A',
        roomNumber: '204',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2023,
        bloodGroup: 'A+',
      },
      {
        studentId: 'STU-1043',
        name: 'Priya Nambiar',
        email: 'priya.n@campus.edu',
        phone: '+91 98450 12363',
        course: 'B.Tech AI & Data Science',
        semester: 3,
        dob: '2005-11-29',
        gender: 'Female',
        address: 'Kakkanad, Kochi, KL',
        parentName: 'Mr. K. Nambiar',
        parentContact: '+91 94140 54343',
        photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_A',
        roomNumber: '204',
        bedNumber: 2,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'AB+',
      },
      {
        studentId: 'STU-1044',
        name: 'Kavya Reddy',
        email: 'kavya.r@campus.edu',
        phone: '+91 98450 12364',
        course: 'B.Tech Computer Science & Engineering',
        semester: 3,
        dob: '2005-08-04',
        gender: 'Female',
        address: 'Madhapur, Hyderabad, TS',
        parentName: 'Mr. V. Reddy',
        parentContact: '+91 94140 54344',
        photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_A',
        roomNumber: '210',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'B-',
      },
      {
        studentId: 'STU-1045',
        name: 'Divya Choudhary',
        email: 'divya.c@campus.edu',
        phone: '+91 98450 12365',
        course: 'B.Tech Mechanical Engineering',
        semester: 5,
        dob: '2004-10-15',
        gender: 'Female',
        address: 'Ratanada, Jodhpur, RJ',
        parentName: 'Mr. R. Choudhary',
        parentContact: '+91 94140 54345',
        photo: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_C',
        roomNumber: '105',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2023,
        bloodGroup: 'O+',
      },
      {
        studentId: 'STU-1046',
        name: 'Ishita Roy',
        email: 'ishita.r@campus.edu',
        phone: '+91 98450 12366',
        course: 'B.Tech Civil Engineering',
        semester: 3,
        dob: '2005-02-28',
        gender: 'Female',
        address: 'Ballygunge, Kolkata, WB',
        parentName: 'Mr. P. Roy',
        parentContact: '+91 94140 54346',
        photo: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_D',
        roomNumber: '201',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'A+',
      },
      {
        studentId: 'STU-1047',
        name: 'Shreya Sen',
        email: 'shreya.s@campus.edu',
        phone: '+91 98450 12367',
        course: 'B.Tech Chemical Engineering',
        semester: 3,
        dob: '2005-07-09',
        gender: 'Female',
        address: 'Park Street, Kolkata, WB',
        parentName: 'Dr. T. Sen',
        parentContact: '+91 94140 54347',
        photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_D',
        roomNumber: '201',
        bedNumber: 2,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'B+',
      },
      {
        studentId: 'STU-1048',
        name: 'Neha Kulkarni',
        email: 'neha.k@campus.edu',
        phone: '+91 98450 12368',
        course: 'B.Tech Computer Science & Engineering',
        semester: 3,
        dob: '2005-12-14',
        gender: 'Female',
        address: 'Deccan Gymkhana, Pune, MH',
        parentName: 'Mr. V. Kulkarni',
        parentContact: '+91 94140 54348',
        photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_E',
        roomNumber: '303',
        bedNumber: 1,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'O+',
      },
      {
        studentId: 'STU-1049',
        name: 'Simran Kaur',
        email: 'simran.k@campus.edu',
        phone: '+91 98450 12369',
        course: 'B.Tech Electronics & Comm. Engg',
        semester: 3,
        dob: '2005-04-03',
        gender: 'Female',
        address: 'Model Town, Ludhiana, PB',
        parentName: 'Sardar H. Singh',
        parentContact: '+91 94140 54349',
        photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=240&auto=format&fit=crop&q=80',
        hostelId: 'HOSTEL_GIRLS_E',
        roomNumber: '303',
        bedNumber: 2,
        status: 'Active',
        admissionYear: 2024,
        bloodGroup: 'A+',
      },
    ];

    // Seed allocations and sync occupancy
    this.allocations = [];
    this.students.forEach((s) => {
      if (s.hostelId && s.roomNumber && s.bedNumber) {
        const resolvedHostelId =
          s.hostelId === 'HOSTEL_B'
            ? 'HOSTEL_GIRLS_B'
            : s.hostelId === 'HOSTEL_BOYS_A'
            ? 'HOSTEL_A'
            : s.hostelId;

        // Locate room from generated hostel configuration
        const targetRoom = this.rooms.find(
          (r) =>
            r.roomNumber === s.roomNumber &&
            (r.hostelId === resolvedHostelId ||
              r.blockId === resolvedHostelId.replace('HOSTEL_GIRLS_', '') ||
              r.hostelId.endsWith(`_${resolvedHostelId}`))
        );
        const roomId = targetRoom ? targetRoom.roomId : `${resolvedHostelId}_R${s.roomNumber}`;

        this.allocations.push({
          allocationId: `ALC-${s.studentId}`,
          studentId: s.studentId,
          roomId,
          bedNumber: s.bedNumber,
          allocationDate: '2024-07-20',
          academicYear: '2024-25',
          status: 'Active',
        });

        // mark bed occupied
        const bed = this.beds.find(
          (b) =>
            (b.roomId === roomId ||
              (targetRoom && b.roomId === targetRoom.roomId) ||
              b.roomId === `${s.hostelId}_R${s.roomNumber}`) &&
            b.bedNumber === s.bedNumber
        );
        if (bed) {
          bed.isOccupied = true;
          bed.studentId = s.studentId;
          bed.studentName = s.name;
          bed.status = 'Occupied';

          // increment room occupancy only when a real bed was assigned
          if (targetRoom) {
            targetRoom.currentOccupancy += 1;
          }
        }
      }
    });

    // Recalculate room statuses, occupancy counts, and attach beds
    this.rooms.forEach((r) => {
      r.occupiedBeds = r.currentOccupancy;
      r.availableBeds = Math.max(0, r.capacity - r.currentOccupancy);
      if (r.status !== 'Maintenance' && r.status !== 'Not Available') {
        if (r.currentOccupancy === 0) {
          r.status = 'Available';
        } else if (r.currentOccupancy >= r.capacity) {
          r.status = 'Fully Occupied';
        } else {
          r.status = 'Partially Occupied';
        }
      }
      r.beds = this.beds.filter((b) => b.roomId === r.roomId);
    });

    // 4. COMPLAINTS (Diverse categories, priorities, statuses)
    this.complaints = [
      {
        complaintId: 'CMP-2024-0101',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        hostelId: 'HOSTEL_A',
        roomNumber: '203',
        category: 'Electrical',
        description: 'Ceiling fan making squeaking noise and speed regulator knob is broken.',
        priority: 'Medium',
        date: '2026-09-18',
        status: 'IN PROGRESS',
        assignedTo: 'Manoj Electrician',
        resolutionRemarks: 'Replacement capacitor and regulator requisition approved by caretaker.',
        timeline: [
          { status: 'SUBMITTED', timestamp: '2026-09-18 10:15 AM', note: 'Complaint logged via student portal.' },
          { status: 'UNDER REVIEW', timestamp: '2026-09-18 02:30 PM', note: 'Warden reviewed electrical fault.' },
          { status: 'ASSIGNED', timestamp: '2026-09-19 09:00 AM', note: 'Assigned to Manoj Electrician.' },
          { status: 'IN PROGRESS', timestamp: '2026-09-20 11:30 AM', note: 'Technician inspected the motor and requested parts.' },
        ],
      },
      {
        complaintId: 'CMP-2024-0102',
        studentId: 'STU-1023',
        studentName: 'Rohan Kulkarni',
        hostelId: 'HOSTEL_A',
        roomNumber: '101',
        category: 'Plumbing',
        description: 'Washbasin tap in 1st floor central washroom is continuously dripping water.',
        priority: 'High',
        date: '2026-09-19',
        status: 'RESOLVED',
        assignedTo: 'Suresh Plumber',
        resolutionRemarks: 'New washer installed and pipeline pressure checked.',
        timeline: [
          { status: 'SUBMITTED', timestamp: '2026-09-19 08:30 AM', note: 'Water wastage reported.' },
          { status: 'ASSIGNED', timestamp: '2026-09-19 10:00 AM', note: 'Assigned to emergency plumbing staff.' },
          { status: 'RESOLVED', timestamp: '2026-09-19 03:45 PM', note: 'Tap washer replaced and leak sealed.' },
          { status: 'CLOSED', timestamp: '2026-09-20 09:00 AM', note: 'Confirmed resolved by floor warden.' },
        ],
      },
      {
        complaintId: 'CMP-2024-0103',
        studentId: 'STU-1025',
        studentName: 'Siddharth Iyer',
        hostelId: 'HOSTEL_A',
        roomNumber: '102',
        category: 'Internet',
        description: 'Wi-Fi access point in corridor 1st floor dropping packets during peak hours.',
        priority: 'Medium',
        date: '2026-09-21',
        status: 'UNDER REVIEW',
        assignedTo: 'IT Network Team',
        timeline: [
          { status: 'SUBMITTED', timestamp: '2026-09-21 07:45 PM', note: 'Network latency reported.' },
          { status: 'UNDER REVIEW', timestamp: '2026-09-22 08:30 AM', note: 'Forwarded to Campus Computer Center.' },
        ],
      },
      {
        complaintId: 'CMP-2024-0104',
        studentId: 'STU-1027',
        studentName: 'Tanya Sengupta',
        hostelId: 'HOSTEL_B',
        roomNumber: '111',
        category: 'Furniture',
        description: 'Study chair hydraulic cylinder not locking in position.',
        priority: 'Low',
        date: '2026-09-20',
        status: 'SUBMITTED',
        timeline: [
          { status: 'SUBMITTED', timestamp: '2026-09-20 04:10 PM', note: 'Complaint registered by student.' },
        ],
      },
      {
        complaintId: 'CMP-2024-0105',
        studentId: 'STU-1022',
        studentName: 'Aditya Verma',
        hostelId: 'HOSTEL_A',
        roomNumber: '203',
        category: 'Cleaning',
        description: 'Balcony drainage choked with dried leaves after yesterday evening thunderstorm.',
        priority: 'Urgent',
        date: '2026-09-22',
        status: 'ASSIGNED',
        assignedTo: 'Sanitation Supervisor',
        timeline: [
          { status: 'SUBMITTED', timestamp: '2026-09-22 07:15 AM', note: 'Water logging concern raised.' },
          { status: 'ASSIGNED', timestamp: '2026-09-22 08:45 AM', note: 'Housekeeping team dispatched.' },
        ],
      },
      {
        complaintId: 'CMP-2024-0098',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        hostelId: 'HOSTEL_A',
        roomNumber: '203',
        category: 'Internet',
        description: 'LAN port RJ45 socket broken.',
        priority: 'Low',
        date: '2026-08-15',
        status: 'RESOLVED',
        assignedTo: 'Campus IT',
        resolutionRemarks: 'New wall faceplate installed and patch cable provided.',
        timeline: [
          { status: 'SUBMITTED', timestamp: '2026-08-15 11:00 AM', note: 'Submitted' },
          { status: 'RESOLVED', timestamp: '2026-08-16 04:00 PM', note: 'Replaced RJ45 socket' },
        ],
      },
    ];

    // 5. LEAVE REQUESTS & GATE PASSES
    this.leaveRequests = [
      {
        leaveId: 'LVE-2024-301',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        roomNumber: '203',
        startDate: '2026-09-26',
        endDate: '2026-09-29',
        reason: 'Attending elder cousin sister marriage in Jaipur.',
        destination: 'Jaipur, Rajasthan',
        emergencyContact: '+91 94140 54321',
        appliedDate: '2026-09-21',
        status: 'APPROVED',
        remarks: 'Approved after parent telephonic confirmation by Warden.',
        approvedBy: 'Dr. K. Ramanathan',
        gatePassGenerated: true,
      },
      {
        leaveId: 'LVE-2024-302',
        studentId: 'STU-1022',
        studentName: 'Aditya Verma',
        roomNumber: '203',
        startDate: '2026-10-02',
        endDate: '2026-10-05',
        reason: 'Gandhi Jayanti long weekend visit home.',
        destination: 'Lucknow, Uttar Pradesh',
        emergencyContact: '+91 94140 54322',
        appliedDate: '2026-09-22',
        status: 'PENDING',
        remarks: 'Awaiting parent SMS confirmation.',
      },
      {
        leaveId: 'LVE-2024-298',
        studentId: 'STU-1023',
        studentName: 'Rohan Kulkarni',
        roomNumber: '101',
        startDate: '2026-09-12',
        endDate: '2026-09-15',
        reason: 'Family function.',
        destination: 'Pune, Maharashtra',
        emergencyContact: '+91 94140 54323',
        appliedDate: '2026-09-08',
        status: 'APPROVED',
        remarks: 'Returned safely on 15th Sept.',
        approvedBy: 'Dr. K. Ramanathan',
        gatePassGenerated: true,
      },
    ];

    // Gate passes for approved leaves (with real-time active and expiring passes)
    this.gatePasses = [
      {
        passId: 'GP-2024-8841',
        leaveId: 'LVE-2024-301',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        roomNumber: '203',
        hostelName: 'Aryabhata Hall of Residence (Block A)',
        validFrom: '2026-10-13 08:00 AM',
        validTo: '2026-10-13 09:30 PM', // Approaching expiry tonight!
        passType: 'Day Outing',
        destination: 'Phoenix Marketcity Mall (City Outing)',
        qrData: 'SHMS-VERIFY:GP-2024-8841|STU-1021|RAHUL_SHARMA|RM203|AUTH:WARDEN_KR',
        status: 'ACTIVE',
        issuedAt: '2026-10-13 07:45 AM',
      },
      {
        passId: 'GP-2024-8845',
        leaveId: 'LVE-2024-302',
        studentId: 'STU-1027',
        studentName: 'Tanya Sengupta',
        roomNumber: '111',
        hostelName: 'Sarojini Naidu Girls Hostel (Block B)',
        validFrom: '2026-10-13 10:00 AM',
        validTo: '2026-10-14 06:00 PM',
        passType: 'Academic',
        destination: 'State Central Library, Science Park',
        qrData: 'SHMS-VERIFY:GP-2024-8845|STU-1027|TANYA_S|RM111|AUTH:WARDEN_SD',
        status: 'ACTIVE',
        issuedAt: '2026-10-13 09:30 AM',
      },
      {
        passId: 'GP-2024-8799',
        leaveId: 'LVE-2024-298',
        studentId: 'STU-1023',
        studentName: 'Rohan Kulkarni',
        roomNumber: '101',
        hostelName: 'Aryabhata Hall of Residence (Block A)',
        validFrom: '2026-09-12 06:00 AM',
        validTo: '2026-09-15 09:00 PM',
        passType: 'Home Visit',
        qrData: 'SHMS-VERIFY:GP-2024-8799|STU-1023|ROHAN_K|RM101|STATUS:EXPIRED',
        status: 'EXPIRED',
        issuedAt: '2026-09-09 11:15 AM',
      },
    ];

    // 6. FEE PAYMENTS (With upcoming due dates and overdue records)
    this.feePayments = [
      {
        feeId: 'FEE-2024-501',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        roomNumber: '203',
        feeType: 'Hostel Rent',
        amount: 18000,
        dueDate: '2026-08-10',
        paymentDate: '2026-08-05',
        status: 'PAID',
        transactionId: 'TXN-HDFC-9823411',
        paymentMethod: 'UPI / NetBanking',
        remarks: 'Odd Semester 2024-25 Room Rent paid in full.',
      },
      {
        feeId: 'FEE-2024-502',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        roomNumber: '203',
        feeType: 'Mess Fee',
        amount: 16500,
        dueDate: '2026-08-10',
        paymentDate: '2026-08-05',
        status: 'PAID',
        transactionId: 'TXN-HDFC-9823412',
        paymentMethod: 'UPI / NetBanking',
        remarks: 'Odd Semester Mess advance received.',
      },
      {
        feeId: 'FEE-2024-503',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        roomNumber: '203',
        feeType: 'Maintenance',
        amount: 2500,
        dueDate: '2026-10-14', // Due tomorrow!
        status: 'PENDING',
        remarks: 'Annual amenities & high-speed fiber internet surcharge.',
      },
      {
        feeId: 'FEE-2024-507',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        roomNumber: '203',
        feeType: 'Hostel Rent',
        amount: 18000,
        dueDate: '2026-10-15', // Due in 2 days!
        status: 'PENDING',
        remarks: 'Even Semester Room Berth Fee (Late fine ₹500 applicable after Oct 15).',
      },
      {
        feeId: 'FEE-2024-504',
        studentId: 'STU-1022',
        studentName: 'Aditya Verma',
        roomNumber: '203',
        feeType: 'Hostel Rent',
        amount: 18000,
        dueDate: '2026-08-10',
        paymentDate: '2026-08-07',
        status: 'PAID',
        transactionId: 'TXN-SBI-114256',
        paymentMethod: 'SBI NetBanking',
      },
      {
        feeId: 'FEE-2024-505',
        studentId: 'STU-1024',
        studentName: 'Harsh Vardhan Singh',
        roomNumber: '101',
        feeType: 'Mess Fee',
        amount: 16500,
        dueDate: '2026-10-08',
        status: 'OVERDUE',
        remarks: 'Automated SMS reminder dispatched on 9th Oct.',
      },
      {
        feeId: 'FEE-2024-506',
        studentId: 'STU-1027',
        studentName: 'Tanya Sengupta',
        roomNumber: '111',
        feeType: 'Hostel Rent',
        amount: 22000,
        dueDate: '2026-08-10',
        paymentDate: '2026-08-02',
        status: 'PAID',
        transactionId: 'TXN-ICICI-66521',
      },
      {
        feeId: 'FEE-2024-509',
        studentId: 'STU-1027',
        studentName: 'Tanya Sengupta',
        roomNumber: '111',
        feeType: 'Hostel Rent',
        amount: 22000,
        dueDate: '2026-10-16', // Due in 3 days!
        status: 'PENDING',
        remarks: 'Quarterly Room Berth & Boarding Fee.',
      },
    ];

    // 7. NOTICES
    this.notices = [
      {
        noticeId: 'NOT-2024-041',
        title: 'Mid-Term Break Gate Timing & Mandatory Biometric Registration',
        category: 'Hostel',
        content:
          'All residents are hereby informed that the hostel main gates will remain strictly locked between 10:30 PM and 06:00 AM. Any student leaving for home or project internships must submit leave requests 48 hours in advance through this portal. Biometric scanner calibration at Gate 1 will be conducted on Wednesday from 2 PM to 5 PM.',
        postedBy: 'Chief Warden Office',
        date: '2026-09-21',
        isImportant: true,
        attachmentName: 'Hostel_Guidelines_Autumn2024.pdf',
      },
      {
        noticeId: 'NOT-2024-042',
        title: 'Special Gala Dinner for Hostel Cultural Fest "Udaan 2024"',
        category: 'Mess',
        content:
          'The student mess committee has arranged a special multi-cuisine gala dinner this Saturday, 27th September, from 7:30 PM to 10:00 PM. The menu includes Paneer Butter Masala, Butter Naan, Chicken Biryani / Veg Pulao, Gulab Jamun, and Ice Cream. Please carry your hostel smart ID card.',
        postedBy: 'Mess Committee Convenor',
        date: '2026-09-20',
        isImportant: false,
      },
      {
        noticeId: 'NOT-2024-043',
        title: 'Scheduled Water Tank Cleaning & Pipe Disinfection (Block A & B)',
        category: 'Maintenance',
        content:
          'Routine cleaning and UV disinfection of overhead water tanks in Block A and Block B is scheduled for Sunday, 28th September between 9:00 AM and 1:00 PM. Water supply in washrooms will be temporarily suspended during this window. Residents are advised to store necessary drinking water.',
        postedBy: 'Estate & Maintenance Division',
        date: '2026-09-19',
        isImportant: true,
      },
      {
        noticeId: 'NOT-2024-044',
        title: 'Inter-Hostel Cricket Tournament Registrations Open',
        category: 'Events',
        content:
          'Interested students from all hostel blocks can register their block teams for the Chancellor Cup T20 Tournament at the Hostel Sports Complex notice desk by Friday, 26th September.',
        postedBy: 'Sports Secretary',
        date: '2026-09-18',
        isImportant: false,
      },
    ];

    // 8. MESS MENU (Weekly schedule)
    this.messMenu = [
      {
        day: 'Monday',
        breakfast: 'Poha with Sev & Fried Peanuts, Boiled Eggs / Sprout Salad, Toast, Tea/Coffee',
        lunch: 'Rajma Masala, Steamed Basmati Rice, Jeera Aloo, Roti, Fresh Curd, Green Salad',
        snacks: 'Vegetable Samosa with Mint Chutney, Masala Chai',
        dinner: 'Mix Veg Korma, Dal Tadka, Phulka Roti, Jeera Rice, Sweet Kheer',
      },
      {
        day: 'Tuesday',
        breakfast: 'South Indian Masala Dosa, Sambhar, Coconut Chutney, Boiled Eggs / Bananas, Coffee',
        lunch: 'Chole Bhature / Phulka, Yellow Dal Fry, Boondi Raita, Onion-Lemon Salad',
        snacks: 'Aloo Bonda, Hot Tea / Bournvita',
        dinner: 'Aloo Gobi Adraki, Dal Makhani, Steamed Rice, Butter Roti, Fruit Custard',
      },
      {
        day: 'Wednesday',
        breakfast: 'Stuffed Aloo Paratha with Amul Butter, Fresh Dahi, Pickle, Milk/Tea',
        lunch: 'Kadhi Pakora, Steamed Rice, Bhindi Do Pyaza, Chapati, Papad, Salad',
        snacks: 'Veg Cutlet with Tomato Ketchup, Green Tea / Chai',
        dinner: 'Egg Curry / Shahi Paneer, Dal Kolhapuri, Peas Pulao, Tandoori Roti, Gulab Jamun',
        special: 'Non-Veg / Special Paneer Feast Night',
      },
      {
        day: 'Thursday',
        breakfast: 'Idli Vada with Sambhar, Tomato & Coconut Chutneys, Tea/Coffee',
        lunch: 'Dal Palak, Dum Aloo Kashmiri, Steamed Rice, Phulka, Cucumber Raita',
        snacks: 'Pani Puri / Bhel Puri, Lemon Iced Tea',
        dinner: 'Soya Chaap Masala, Moong Dal, Steamed Rice, Roti, Sevaiyan Kheer',
      },
      {
        day: 'Friday',
        breakfast: 'Methi Thepla with Chhundo, Boiled Eggs / Fresh Fruits, Coffee/Tea',
        lunch: 'Dal Panchmel, Baingan Bharta, Tawa Roti, Jeera Rice, Boondi Raita',
        snacks: 'Crispy Onion Pakoda, Cutting Chai',
        dinner: 'Kadai Paneer / Chicken Curry, Dal Tadka, Veg Biryani, Rumali Roti, Rasgulla',
        special: 'Chef Special Friday Night',
      },
      {
        day: 'Saturday',
        breakfast: 'Bedmi Puri with Aloo Sabzi, Halwa, Pickle, Sweet Lassi',
        lunch: 'Pav Bhaji with Butter Pav, Fried Green Chillies, Pulao, Buttermilk',
        snacks: 'Sweet Corn Chaat / Maggi Noodles, Masala Tea',
        dinner: 'Malai Kofta, Dal Fry, Kashmiri Pulao, Naan / Roti, Ice Cream (Vanilla/Mango)',
      },
      {
        day: 'Sunday',
        breakfast: 'Chole Kulche, Pickle, Boiled Eggs / Seasonal Fruit Bowl, Filter Coffee',
        lunch: 'Special Hyderabadi Dum Biryani (Veg/Chicken), Mirchi Ka Salan, Onion Raita',
        snacks: 'Biscuits & Cookies, Hot Milk / Tea',
        dinner: 'Light Moong Khichdi with Desi Ghee, Kadhi, Aloo Chokha, Papad, Roasted Peanut Chutney',
      },
    ];

    // 9. MESS FEEDBACKS
    this.messFeedbacks = [
      {
        feedbackId: 'MFB-101',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        meal: 'Dinner',
        rating: 4,
        comment: 'Kadai paneer was delicious! Please serve hot rotis faster during peak 8:30 PM rush.',
        date: '2026-09-20',
      },
      {
        feedbackId: 'MFB-102',
        studentId: 'STU-1024',
        studentName: 'Harsh Vardhan Singh',
        meal: 'Breakfast',
        rating: 5,
        comment: 'Aloo paratha quality has noticeably improved. Dahi was fresh.',
        date: '2026-09-21',
      },
      {
        feedbackId: 'MFB-103',
        studentId: 'STU-1023',
        studentName: 'Rohan Kulkarni',
        meal: 'Lunch',
        rating: 3,
        comment: 'Rajma was slightly under-salted, otherwise rice and curd were good.',
        date: '2026-09-22',
      },
    ];

    // 10. VISITORS
    this.visitors = [
      {
        visitorId: 'VIS-2024-701',
        visitorName: 'Rajesh Sharma',
        studentId: 'STU-1021',
        studentName: 'Rahul Sharma',
        relation: 'Father',
        phone: '+91 94140 54321',
        date: '2026-09-22',
        entryTime: '10:30 AM',
        exitTime: '01:15 PM',
        purpose: 'Delivered winter clothing and college course books',
        status: 'CHECKED_OUT',
      },
      {
        visitorId: 'VIS-2024-702',
        visitorName: 'Devendra Kulkarni',
        studentId: 'STU-1023',
        studentName: 'Rohan Kulkarni',
        relation: 'Brother',
        phone: '+91 94140 54399',
        date: '2026-09-22',
        entryTime: '02:00 PM',
        purpose: 'Family visit during transit through the city',
        status: 'CHECKED_IN',
      },
      {
        visitorId: 'VIS-2024-703',
        visitorName: 'Smt. Madhu Verma',
        studentId: 'STU-1022',
        studentName: 'Aditya Verma',
        relation: 'Mother',
        phone: '+91 94140 54322',
        date: '2026-09-20',
        entryTime: '11:00 AM',
        exitTime: '03:30 PM',
        purpose: 'Health checkup follow-up visit',
        status: 'CHECKED_OUT',
      },
    ];

    // 11. MAINTENANCE RECORDS
    this.maintenanceRecords = [
      {
        maintenanceId: 'MNT-401',
        issue: 'Corridor emergency lighting battery backup failure',
        location: 'Block A, 2nd Floor Central Wing',
        roomNumber: 'Corridor 201-206',
        category: 'Electrical',
        assignedPerson: 'Manoj Electrician',
        priority: 'High',
        status: 'IN PROGRESS',
        reportedDate: '2026-09-21',
      },
      {
        maintenanceId: 'MNT-402',
        issue: 'Room G06 window frame alignment and glass crack',
        location: 'Block A, Ground Floor West Wing',
        roomNumber: 'G06',
        category: 'Furniture',
        assignedPerson: 'Riyaz Carpenter',
        priority: 'Medium',
        status: 'PENDING',
        reportedDate: '2026-09-18',
      },
      {
        maintenanceId: 'MNT-403',
        issue: 'Solar water heater thermostat recalibration',
        location: 'Block A, Terrace Roof',
        roomNumber: 'Terrace Plant',
        category: 'Plumbing',
        assignedPerson: 'Apex Solar Services',
        priority: 'High',
        status: 'RESOLVED',
        reportedDate: '2026-09-15',
        resolvedDate: '2026-09-17',
      },
      {
        maintenanceId: 'MNT-404',
        issue: 'Water purifier filter replacement (AquaGuard Commercial)',
        location: 'Block A, 1st Floor Water Station',
        roomNumber: 'Floor 1 Lobby',
        category: 'Plumbing',
        assignedPerson: 'Eureka Forbes Tech',
        priority: 'Medium',
        status: 'RESOLVED',
        reportedDate: '2026-09-14',
        resolvedDate: '2026-09-15',
      },
    ];

    // 12. ACTIVITY LOGS
    this.activityLogs = [
      {
        id: 'ACT-1',
        title: 'Leave Request Approved',
        description: 'Leave request for Rahul Sharma (Room 203) approved by Warden',
        timestamp: '2 hours ago',
        icon: 'bi-check-circle-fill',
        badgeClass: 'bg-success text-white',
      },
      {
        id: 'ACT-2',
        title: 'New Complaint Registered',
        description: 'Water drainage complaint submitted by Aditya Verma for Room 203',
        timestamp: '3 hours ago',
        icon: 'bi-exclamation-triangle-fill',
        badgeClass: 'bg-warning text-dark',
      },
      {
        id: 'ACT-3',
        title: 'Digital Gate Pass Issued',
        description: 'Gate pass GP-2024-8841 generated for home travel',
        timestamp: '1 day ago',
        icon: 'bi-qr-code',
        badgeClass: 'bg-primary text-white',
      },
      {
        id: 'ACT-4',
        title: 'Notice Published',
        description: '"Mid-Term Break Gate Timing" broadcasted to all residents',
        timestamp: '1 day ago',
        icon: 'bi-megaphone-fill',
        badgeClass: 'bg-info text-dark',
      },
      {
        id: 'ACT-5',
        title: 'Maintenance Task Assigned',
        description: 'Corridor lighting repair assigned to Manoj Electrician',
        timestamp: '2 days ago',
        icon: 'bi-tools',
        badgeClass: 'bg-secondary text-white',
      },
    ];

    // 13. ROOMMATE PROFILES (For compatibility engine)
    this.roommateProfiles = [
      {
        studentId: 'STU-1021', // Rahul Sharma
        sleepSchedule: 'Normal (11 PM - 12 AM)',
        studyHabit: 'Quiet Morning',
        cleanliness: 'High / Minimalist',
        noiseTolerance: 'Moderate',
        socialPreference: 'Balanced',
        diet: 'Vegetarian',
      },
      {
        studentId: 'STU-1022', // Aditya Verma
        sleepSchedule: 'Normal (11 PM - 12 AM)',
        studyHabit: 'Quiet Morning',
        cleanliness: 'Moderate',
        noiseTolerance: 'Moderate',
        socialPreference: 'Balanced',
        diet: 'Vegetarian',
      },
      {
        studentId: 'STU-1023', // Rohan Kulkarni
        sleepSchedule: 'Night Owl (1 AM+)',
        studyHabit: 'Late Night Study',
        cleanliness: 'High / Minimalist',
        noiseTolerance: 'Low / Silence',
        socialPreference: 'Introverted / Quiet',
        diet: 'Vegetarian',
      },
      {
        studentId: 'STU-1024', // Harsh Vardhan Singh
        sleepSchedule: 'Early Bird (10 PM)',
        studyHabit: 'Flexible',
        cleanliness: 'Relaxed',
        noiseTolerance: 'High / Music allowed',
        socialPreference: 'Extroverted / Social',
        diet: 'Non-Vegetarian',
      },
    ];

    // Save everything to localStorage
    this.saveAll();
  }

  private saveAll(): void {
    this.save('hostels', this.hostels);
    this.save('blocks', this.blocks);
    this.save('floors', this.floors);
    this.save('rooms', this.rooms);
    this.save('beds', this.beds);
    this.save('students', this.students);
    this.save('allocations', this.allocations);
    this.save('complaints', this.complaints);
    this.save('leaveRequests', this.leaveRequests);
    this.save('gatePasses', this.gatePasses);
    this.save('feePayments', this.feePayments);
    this.save('notices', this.notices);
    this.save('messMenu', this.messMenu);
    this.save('messFeedbacks', this.messFeedbacks);
    this.save('visitors', this.visitors);
    this.save('maintenanceRecords', this.maintenanceRecords);
    this.save('activityLogs', this.activityLogs);
    this.save('roommateProfiles', this.roommateProfiles);
  }

  // Activity logger helper
  public addActivity(title: string, description: string, icon: string = 'bi-bell-fill', badgeClass: string = 'bg-primary text-white'): void {
    const item: ActivityItem = {
      id: `ACT-${Date.now()}`,
      title,
      description,
      timestamp: 'Just now',
      icon,
      badgeClass,
    };
    this.activityLogs.unshift(item);
    if (this.activityLogs.length > 25) {
      this.activityLogs = this.activityLogs.slice(0, 25);
    }
    this.save('activityLogs', this.activityLogs);
  }

  // GETTERS
  public getHostels(): Hostel[] {
    return [...this.hostels];
  }

  public getHostel(id: string): Hostel | undefined {
    if (id === 'HOSTEL_B') {
      return this.hostels.find((h) => h.id === 'HOSTEL_GIRLS_B' || h.id === 'HOSTEL_B');
    }
    if (id === 'HOSTEL_GIRLS' || id === 'GIRLS_HOSTEL') {
      return {
        id: 'HOSTEL_GIRLS',
        code: 'GIRLS-RES',
        name: 'Sarojini Naidu Girls Hostel Complex',
        type: 'Girls',
        totalFloors: 4,
        totalRooms: 400,
        totalCapacity: 1040,
        currentOccupancy: this.rooms
          .filter((r) => r.hostelType === 'Girls' || r.hostelType === 'girls')
          .reduce((acc, r) => acc + r.currentOccupancy, 0),
        wardenName: 'Prof. Sunita Deshmukh',
        wardenPhone: '+91 98765 43220',
        address: 'South-East Campus, Academic Ring Road, Sector 4',
        caretakerName: 'Mrs. Anjali Roy',
        caretakerPhone: '+91 98765 43221',
        wings: ['East Wing', 'Central', 'West Wing'],
        blocks: this.getBlocks('HOSTEL_GIRLS'),
      };
    }
    if (id === 'HOSTEL_A' || id === 'HOSTEL_BOYS_A') {
      // Historical/archival profile lookup for preserved user accounts
      return {
        id: 'HOSTEL_A',
        code: 'BOYS BLK-A',
        name: 'Aryabhata Hall of Residence (Block A - Archival)',
        type: 'Boys',
        totalFloors: 4,
        totalRooms: 80,
        wardenName: 'Dr. K. Ramanathan',
        wardenPhone: '+91 98765 43210',
        address: 'North Campus, Engineering Enclave, Sector 4',
        caretakerName: 'Mr. Ramesh Kumar',
        caretakerPhone: '+91 98765 43211',
        blockId: 'A',
      };
    }
    return this.hostels.find((h) => h.id === id);
  }

  public getRooms(hostelId?: string, floor?: number): Room[] {
    let result = [...this.rooms];
    if (hostelId) {
      if (hostelId === 'HOSTEL_B') {
        result = result.filter(
          (r) => r.hostelId === 'HOSTEL_GIRLS_B' || r.hostelId === 'HOSTEL_B' || r.blockId === 'B'
        );
      } else if (hostelId === 'HOSTEL_GIRLS' || hostelId === 'GIRLS_HOSTEL') {
        result = result.filter((r) => r.hostelType === 'Girls' || r.hostelType === 'girls');
      } else if (hostelId === 'HOSTEL_A' || hostelId === 'HOSTEL_BOYS_A') {
        result = result.filter((r) => r.hostelId === 'HOSTEL_A' || r.hostelId === 'HOSTEL_BOYS_A');
      } else {
        result = result.filter((r) => r.hostelId === hostelId);
      }
    }
    if (floor !== undefined && floor !== null) {
      result = result.filter((r) => r.floor === floor);
    }
    return result;
  }

  // Scalable Hostel Hierarchy Queries
  public getHostelHierarchy(hostelId?: string): HostelHierarchy {
    const targetHostel = this.getHostel(hostelId || 'HOSTEL_GIRLS') || this.hostels[0];
    return buildHostelHierarchyTree(targetHostel, this.blocks, this.floors, this.rooms, this.beds);
  }

  public getBlocks(hostelId?: string): HostelBlock[] {
    if (hostelId) {
      if (hostelId === 'HOSTEL_GIRLS' || hostelId === 'GIRLS_HOSTEL') {
        return this.blocks.filter((b) => b.hostelId.includes('GIRLS'));
      }
      return this.blocks.filter((b) => b.hostelId === hostelId);
    }
    return [...this.blocks];
  }

  public getFloors(hostelId: string, blockId: string): HostelFloor[] {
    return this.floors.filter(
      (f) => f.blockId === blockId && (f.hostelId === hostelId || f.hostelId.includes(blockId))
    );
  }

  public getRoomsByHierarchy(hostelId: string, blockId?: string, floor?: number): Room[] {
    return this.rooms.filter((r) => {
      const matchHostel =
        hostelId === 'HOSTEL_GIRLS' || hostelId === 'GIRLS_HOSTEL'
          ? r.hostelType === 'Girls' || r.hostelType === 'girls'
          : r.hostelId === hostelId ||
            (hostelId === 'HOSTEL_B' && (r.hostelId === 'HOSTEL_GIRLS_B' || r.blockId === 'B'));
      const matchBlock = blockId ? r.blockId === blockId : true;
      const matchFloor = floor !== undefined && floor !== null ? r.floor === floor : true;
      return matchHostel && matchBlock && matchFloor;
    });
  }

  public getRoom(roomId: string): Room | undefined {
    const direct = this.rooms.find((r) => r.roomId === roomId);
    if (direct) return direct;
    return this.rooms.find(
      (r) =>
        `${r.hostelId}_R${r.roomNumber}` === roomId ||
        `${r.blockId}_R${r.roomNumber}` === roomId ||
        r.roomId.includes(`_R${roomId.split('_R')[1]}`)
    );
  }

  public getBedsForRoom(roomId: string): Bed[] {
    const directBeds = this.beds.filter((b) => b.roomId === roomId);
    if (directBeds.length > 0) return directBeds;
    const targetRoom = this.getRoom(roomId);
    if (targetRoom) {
      return this.beds.filter((b) => b.roomId === targetRoom.roomId);
    }
    return [];
  }

  public getBeds(roomId?: string): Bed[] {
    if (roomId) {
      return this.getBedsForRoom(roomId);
    }
    return [...this.beds];
  }

  public getNumberingConfig(): HostelNumberingConfig {
    return DEFAULT_NUMBERING_CONFIG;
  }

  public getStudents(): Student[] {
    return [...this.students];
  }

  public getStudent(studentId: string): Student | undefined {
    return this.students.find((s) => s.studentId === studentId);
  }

  public getRoommates(hostelId: string, roomNumber: string, excludeStudentId?: string): Student[] {
    return this.students.filter(
      (s) => s.hostelId === hostelId && s.roomNumber === roomNumber && s.studentId !== excludeStudentId
    );
  }

  public getComplaints(studentId?: string): Complaint[] {
    if (studentId) {
      return this.complaints.filter((c) => c.studentId === studentId);
    }
    return [...this.complaints];
  }

  public getComplaint(id: string): Complaint | undefined {
    return this.complaints.find((c) => c.complaintId === id);
  }

  public getLeaveRequests(studentId?: string): LeaveRequest[] {
    if (studentId) {
      return this.leaveRequests.filter((l) => l.studentId === studentId);
    }
    return [...this.leaveRequests];
  }

  public getGatePasses(studentId?: string): GatePass[] {
    if (studentId) {
      return this.gatePasses.filter((g) => g.studentId === studentId);
    }
    return [...this.gatePasses];
  }

  public getFeePayments(studentId?: string): FeePayment[] {
    if (studentId) {
      return this.feePayments.filter((f) => f.studentId === studentId);
    }
    return [...this.feePayments];
  }

  public getNotices(): Notice[] {
    return [...this.notices];
  }

  public getMessMenu(): MessMenuDay[] {
    return [...this.messMenu];
  }

  public getMessFeedbacks(): MessFeedback[] {
    return [...this.messFeedbacks];
  }

  public getVisitors(studentId?: string): Visitor[] {
    if (studentId) {
      return this.visitors.filter((v) => v.studentId === studentId);
    }
    return [...this.visitors];
  }

  public getMaintenanceRecords(): MaintenanceRecord[] {
    return [...this.maintenanceRecords];
  }

  public getActivityLogs(): ActivityItem[] {
    return [...this.activityLogs];
  }

  public getRoommateProfile(studentId: string): RoommateProfile | undefined {
    return this.roommateProfiles.find((p) => p.studentId === studentId);
  }

  // MUTATIONS / ACTIONS

  // 1. Add Student
  public addStudent(studentData: Partial<Student> & { name: string; email: string; phone: string }): Student {
    const studentId = studentData.studentId || `STU-${Math.floor(1000 + Math.random() * 9000)}`;
    const student: Student = {
      gender: 'Male',
      bloodGroup: 'B+',
      dob: '2003-05-14',
      course: 'B.Tech CSE',
      semester: 3,
      hostelId: 'HOSTEL_BOYS_A',
      roomNumber: '',
      bedNumber: 0,
      photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      parentName: 'Parent / Guardian',
      parentContact: studentData.phone,
      address: 'Campus Student Housing',
      admissionYear: new Date().getFullYear(),
      admissionDate: new Date().toISOString().split('T')[0],
      emergencyContact: studentData.parentContact || studentData.phone,
      status: 'Active',
      ...studentData,
      studentId,
      name: studentData.name,
      email: studentData.email,
      phone: studentData.phone,
    };
    this.students.unshift(student);

    // If room is assigned, allocate
    if (student.hostelId && student.roomNumber && student.bedNumber) {
      this.allocateRoom(student.studentId, student.hostelId, student.roomNumber, student.bedNumber);
    }

    this.save('students', this.students);
    this.addActivity('New Student Registered', `Student ${student.name} (${student.studentId}) enrolled`, 'bi-person-plus-fill', 'bg-primary text-white');
    return student;
  }

  // 2. Edit Student
  public updateStudent(studentId: string, updates: Partial<Student>): Student | null {
    const idx = this.students.findIndex((s) => s.studentId === studentId);
    if (idx === -1) return null;

    this.students[idx] = { ...this.students[idx], ...updates };
    this.save('students', this.students);
    this.addActivity('Student Updated', `Profile details updated for ${this.students[idx].name}`, 'bi-pencil-fill', 'bg-info text-dark');
    return this.students[idx];
  }

  // 3. Delete / Deactivate Student
  public deactivateStudent(studentId: string): boolean {
    const student = this.students.find((s) => s.studentId === studentId);
    if (!student) return false;

    // deallocate room if assigned
    if (student.hostelId && student.roomNumber) {
      this.deallocateStudent(studentId);
    }

    student.status = 'Deactivated';
    this.save('students', this.students);
    this.addActivity('Student Deactivated', `${student.name} marked as deactivated`, 'bi-person-x-fill', 'bg-danger text-white');
    return true;
  }

  // 4. Smart Room Allocation
  public allocateRoom(studentId: string, hostelId: string, roomNumber: string, requestedBedNumber?: number): { success: boolean; message: string } {
    const student = this.students.find((s) => s.studentId === studentId);
    if (!student) {
      return { success: false, message: 'Student record not found.' };
    }

    const room = this.rooms.find(
      (r) =>
        r.roomId === `${hostelId}_R${roomNumber}` ||
        (r.roomNumber === roomNumber &&
          (r.hostelId === hostelId ||
            r.blockId === hostelId ||
            r.hostelId.endsWith(`_${hostelId}`)))
    );
    if (!room) {
      return { success: false, message: `Room ${roomNumber} does not exist in selected hostel.` };
    }

    const roomId = room.roomId;

    if (room.status === 'Maintenance' || room.status === 'Not Available') {
      return { success: false, message: `Room ${roomNumber} is currently under maintenance or not available.` };
    }

    if (room.currentOccupancy >= room.capacity) {
      return { success: false, message: `Room ${roomNumber} is already fully occupied (${room.capacity}/${room.capacity}).` };
    }

    // Find available bed
    const roomBeds = this.beds.filter((b) => b.roomId === roomId);
    let targetBed: Bed | undefined;

    if (requestedBedNumber) {
      targetBed = roomBeds.find((b) => b.bedNumber === requestedBedNumber && !b.isOccupied);
    }
    if (!targetBed) {
      targetBed = roomBeds.find((b) => !b.isOccupied);
    }

    if (!targetBed) {
      return { success: false, message: `No available beds remaining in Room ${roomNumber}.` };
    }

    // Deallocate previous room if any
    if (student.hostelId && student.roomNumber) {
      this.deallocateStudent(studentId, false);
    }

    // Assign
    targetBed.isOccupied = true;
    targetBed.studentId = studentId;

    student.hostelId = hostelId;
    student.roomNumber = roomNumber;
    student.bedNumber = targetBed.bedNumber;

    room.currentOccupancy += 1;
    if (room.currentOccupancy >= room.capacity) {
      room.status = 'Fully Occupied';
    } else {
      room.status = 'Partially Occupied';
    }

    const alloc: Allocation = {
      allocationId: `ALC-${Date.now()}`,
      studentId,
      roomId,
      bedNumber: targetBed.bedNumber,
      allocationDate: new Date().toISOString().split('T')[0],
      academicYear: '2024-25',
      status: 'Active',
    };
    this.allocations.push(alloc);

    this.save('beds', this.beds);
    this.save('rooms', this.rooms);
    this.save('students', this.students);
    this.save('allocations', this.allocations);

    this.addActivity(
      'Room Allocated',
      `Room ${roomNumber} (Bed ${targetBed.bedNumber}) allocated to ${student.name}`,
      'bi-door-open-fill',
      'bg-success text-white'
    );

    return {
      success: true,
      message: `Success! Room ${roomNumber} (Bed ${targetBed.bedNumber}) successfully allocated to ${student.name}.`,
    };
  }

  // 5. Deallocate / Vacate Room
  public deallocateStudent(studentId: string, logActivity: boolean = true): boolean {
    const student = this.students.find((s) => s.studentId === studentId);
    if (!student || !student.hostelId || !student.roomNumber) return false;

    const room = this.rooms.find(
      (r) =>
        r.roomNumber === student.roomNumber &&
        (r.hostelId === student.hostelId ||
          r.blockId === student.hostelId ||
          r.hostelId.endsWith(`_${student.hostelId}`))
    );
    const roomId = room ? room.roomId : `${student.hostelId}_R${student.roomNumber}`;
    const bed = this.beds.find((b) => b.roomId === roomId && b.bedNumber === student.bedNumber);

    if (bed) {
      bed.isOccupied = false;
      bed.studentId = undefined;
    }

    if (room && room.currentOccupancy > 0) {
      room.currentOccupancy -= 1;
      if (room.currentOccupancy === 0) {
        room.status = 'Available';
      } else {
        room.status = 'Partially Occupied';
      }
    }

    const prevRoom = student.roomNumber;
    student.hostelId = '';
    student.roomNumber = '';
    student.bedNumber = 0;

    this.save('beds', this.beds);
    this.save('rooms', this.rooms);
    this.save('students', this.students);

    if (logActivity) {
      this.addActivity('Room Vacated', `Student ${student.name} vacated Room ${prevRoom}`, 'bi-box-arrow-right', 'bg-secondary text-white');
    }
    return true;
  }

  // 6. Submit Complaint
  public submitComplaint(data: {
    studentId: string;
    studentName: string;
    hostelId: string;
    roomNumber: string;
    category: Complaint['category'];
    description: string;
    priority: Complaint['priority'];
  }): Complaint {
    const newId = `CMP-2024-${String(this.complaints.length + 101).padStart(4, '0')}`;
    const now = new Date();
    const timestampStr = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const complaint: Complaint = {
      complaintId: newId,
      ...data,
      date: now.toISOString().split('T')[0],
      status: 'SUBMITTED',
      timeline: [
        {
          status: 'SUBMITTED',
          timestamp: timestampStr,
          note: 'Complaint submitted by resident via web portal.',
        },
      ],
    };

    this.complaints.unshift(complaint);
    this.save('complaints', this.complaints);
    this.addActivity(
      'New Complaint Logged',
      `${complaint.category} issue logged by ${complaint.studentName} for Room ${complaint.roomNumber}`,
      'bi-exclamation-circle-fill',
      'bg-warning text-dark'
    );
    return complaint;
  }

  // 7. Update Complaint Status (Warden action)
  public updateComplaintStatus(
    complaintId: string,
    newStatus: ComplaintStatus,
    resolutionRemarks?: string,
    assignedTo?: string
  ): Complaint | null {
    const complaint = this.complaints.find((c) => c.complaintId === complaintId);
    if (!complaint) return null;

    complaint.status = newStatus;
    if (resolutionRemarks) complaint.resolutionRemarks = resolutionRemarks;
    if (assignedTo) complaint.assignedTo = assignedTo;

    const now = new Date();
    const timestampStr = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let note = `Status updated to ${newStatus}`;
    if (newStatus === 'ASSIGNED' && assignedTo) note = `Work assigned to technician: ${assignedTo}`;
    if (newStatus === 'RESOLVED' && resolutionRemarks) note = `Resolved: ${resolutionRemarks}`;

    complaint.timeline.push({
      status: newStatus,
      timestamp: timestampStr,
      note,
    });

    this.save('complaints', this.complaints);
    this.addActivity(
      'Complaint Status Updated',
      `Complaint ${complaintId} changed to ${newStatus}`,
      'bi-check2-circle',
      'bg-info text-dark'
    );
    return complaint;
  }

  // 8. Apply for Leave
  public applyLeave(data: {
    studentId: string;
    studentName: string;
    roomNumber: string;
    startDate: string;
    endDate: string;
    reason: string;
    destination: string;
    emergencyContact: string;
  }): LeaveRequest {
    const leaveId = `LVE-2024-${String(this.leaveRequests.length + 301).padStart(3, '0')}`;
    const leave: LeaveRequest = {
      leaveId,
      ...data,
      appliedDate: new Date().toISOString().split('T')[0],
      status: 'PENDING',
    };

    this.leaveRequests.unshift(leave);
    this.save('leaveRequests', this.leaveRequests);
    this.addActivity(
      'Leave Application Received',
      `${leave.studentName} requested leave from ${leave.startDate} to ${leave.endDate}`,
      'bi-calendar-event',
      'bg-primary text-white'
    );
    return leave;
  }

  // 9. Approve / Reject Leave & Generate Gate Pass
  public reviewLeaveRequest(leaveId: string, status: 'APPROVED' | 'REJECTED', remarks?: string, approvedBy: string = 'Warden'): LeaveRequest | null {
    const leave = this.leaveRequests.find((l) => l.leaveId === leaveId);
    if (!leave) return null;

    leave.status = status;
    leave.remarks = remarks || (status === 'APPROVED' ? 'Approved by Warden' : 'Rejected due to academic schedule');
    leave.approvedBy = approvedBy;

    if (status === 'APPROVED') {
      leave.gatePassGenerated = true;

      // Auto-generate Gate Pass
      const student = this.getStudent(leave.studentId);
      const hostel = student?.hostelId ? this.getHostel(student.hostelId) : undefined;
      const passId = `GP-2024-${Math.floor(1000 + Math.random() * 9000)}`;

      const gatePass: GatePass = {
        passId,
        leaveId: leave.leaveId,
        studentId: leave.studentId,
        studentName: leave.studentName,
        roomNumber: leave.roomNumber,
        hostelName: hostel ? hostel.name : 'University Campus Hostel',
        validFrom: `${leave.startDate} 06:00 AM`,
        validTo: `${leave.endDate} 09:00 PM`,
        passType: 'Home Visit',
        qrData: `SHMS-GATEPASS:${passId}|STU:${leave.studentId}|NAME:${leave.studentName}|RM:${leave.roomNumber}|VALID:${leave.startDate}_TO_${leave.endDate}|AUTH:OK`,
        status: 'ACTIVE',
        issuedAt: new Date().toISOString(),
      };

      this.gatePasses.unshift(gatePass);
      this.save('gatePasses', this.gatePasses);

      this.addActivity(
        'Leave Approved & Gate Pass Issued',
        `Leave approved for ${leave.studentName}; Gate Pass ${passId} created`,
        'bi-qr-code',
        'bg-success text-white'
      );
    } else {
      this.addActivity(
        'Leave Rejected',
        `Leave request for ${leave.studentName} was rejected`,
        'bi-x-circle',
        'bg-danger text-white'
      );
    }

    this.save('leaveRequests', this.leaveRequests);
    return leave;
  }

  // 10. Pay Fee
  public payFee(feeId: string, paymentMethod: string = 'UPI'): FeePayment | null {
    const fee = this.feePayments.find((f) => f.feeId === feeId);
    if (!fee) return null;

    fee.status = 'PAID';
    fee.paymentDate = new Date().toISOString().split('T')[0];
    fee.transactionId = `TXN-${paymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    fee.paymentMethod = paymentMethod;

    this.save('feePayments', this.feePayments);
    this.addActivity(
      'Fee Payment Recorded',
      `Payment of ₹${fee.amount.toLocaleString()} received for ${fee.feeType} (${fee.studentName})`,
      'bi-cash-coin',
      'bg-success text-white'
    );
    return fee;
  }

  // 11. Add Notice
  public addNotice(noticeData: Omit<Notice, 'noticeId' | 'date'>): Notice {
    const notice: Notice = {
      noticeId: `NOT-2024-${String(this.notices.length + 45).padStart(3, '0')}`,
      ...noticeData,
      date: new Date().toISOString().split('T')[0],
    };

    this.notices.unshift(notice);
    this.save('notices', this.notices);
    this.addActivity(
      'New Notice Published',
      `"${notice.title}" posted by ${notice.postedBy}`,
      'bi-megaphone-fill',
      'bg-info text-dark'
    );
    return notice;
  }

  public deleteNotice(noticeId: string): boolean {
    const idx = this.notices.findIndex((n) => n.noticeId === noticeId);
    if (idx === -1) return false;
    this.notices.splice(idx, 1);
    this.save('notices', this.notices);
    return true;
  }

  // 12. Submit Mess Feedback
  public submitMessFeedback(feedback: Omit<MessFeedback, 'feedbackId' | 'date'>): MessFeedback {
    const item: MessFeedback = {
      feedbackId: `MFB-${Date.now()}`,
      ...feedback,
      date: new Date().toISOString().split('T')[0],
    };
    this.messFeedbacks.unshift(item);
    this.save('messFeedbacks', this.messFeedbacks);
    this.addActivity('Mess Feedback Submitted', `${feedback.studentName} rated ${feedback.meal} (${feedback.rating}/5 stars)`, 'bi-star-fill', 'bg-warning text-dark');
    return item;
  }

  // 13. Add Visitor
  public addVisitor(data: Omit<Visitor, 'visitorId' | 'date' | 'status'>): Visitor {
    const visitor: Visitor = {
      visitorId: `VIS-2024-${Math.floor(1000 + Math.random() * 9000)}`,
      ...data,
      date: new Date().toISOString().split('T')[0],
      status: 'CHECKED_IN',
    };
    this.visitors.unshift(visitor);
    this.save('visitors', this.visitors);
    this.addActivity('Visitor Checked In', `${visitor.visitorName} visiting ${visitor.studentName}`, 'bi-person-badge', 'bg-primary text-white');
    return visitor;
  }

  public checkOutVisitor(visitorId: string): boolean {
    const vis = this.visitors.find((v) => v.visitorId === visitorId);
    if (!vis) return false;
    vis.status = 'CHECKED_OUT';
    vis.exitTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.save('visitors', this.visitors);
    this.addActivity('Visitor Checked Out', `${vis.visitorName} checked out at ${vis.exitTime}`, 'bi-box-arrow-right', 'bg-secondary text-white');
    return true;
  }

  // 14. Maintenance
  public addMaintenanceRecord(data: Omit<MaintenanceRecord, 'maintenanceId' | 'reportedDate' | 'status'>): MaintenanceRecord {
    const record: MaintenanceRecord = {
      maintenanceId: `MNT-${Math.floor(100 + Math.random() * 900)}`,
      ...data,
      reportedDate: new Date().toISOString().split('T')[0],
      status: 'PENDING',
    };
    this.maintenanceRecords.unshift(record);
    this.save('maintenanceRecords', this.maintenanceRecords);
    this.addActivity('Maintenance Task Logged', `${record.issue} at ${record.location}`, 'bi-wrench-adjustable', 'bg-warning text-dark');
    return record;
  }

  public updateMaintenanceStatus(maintenanceId: string, status: MaintenanceRecord['status']): boolean {
    const record = this.maintenanceRecords.find((m) => m.maintenanceId === maintenanceId);
    if (!record) return false;
    record.status = status;
    if (status === 'RESOLVED') {
      record.resolvedDate = new Date().toISOString().split('T')[0];
    }
    this.save('maintenanceRecords', this.maintenanceRecords);
    return true;
  }

  // 15. Toggle Room Maintenance status
  public toggleRoomMaintenance(roomId: string): boolean {
    const room = this.rooms.find((r) => r.roomId === roomId);
    if (!room) return false;

    if (room.status === 'Maintenance') {
      if (room.currentOccupancy === 0) {
        room.status = 'Available';
      } else if (room.currentOccupancy >= room.capacity) {
        room.status = 'Fully Occupied';
      } else {
        room.status = 'Partially Occupied';
      }
    } else {
      room.status = 'Maintenance';
    }

    this.save('rooms', this.rooms);
    this.addActivity('Room Status Changed', `Room ${room.roomNumber} status set to ${room.status}`, 'bi-tools', 'bg-info text-dark');
    return true;
  }

  // 16. Roommate Compatibility Quiz
  public saveRoommateProfile(profile: RoommateProfile): void {
    const idx = this.roommateProfiles.findIndex((p) => p.studentId === profile.studentId);
    if (idx >= 0) {
      this.roommateProfiles[idx] = profile;
    } else {
      this.roommateProfiles.push(profile);
    }
    this.save('roommateProfiles', this.roommateProfiles);
  }

  // Aliases and bridge helper methods for views
  public getMessFeedback(): MessFeedback[] {
    return this.getMessFeedbacks();
  }

  public addMessFeedback(data: { studentName: string; meal: string; rating: number; comment: string }): MessFeedback {
    return this.submitMessFeedback({
      studentName: data.studentName,
      meal: data.meal as any,
      rating: data.rating,
      comment: data.comment,
    });
  }

  public addComplaint(data: any): Complaint {
    return this.submitComplaint(data);
  }

  public requestLeave(data: any): LeaveRequest {
    return this.applyLeave(data);
  }

  public approveLeaveRequest(leaveId: string): GatePass | undefined {
    this.reviewLeaveRequest(leaveId, 'APPROVED');
    return this.gatePasses.find((g) => g.leaveId === leaveId);
  }

  public updateLeaveStatus(leaveId: string, status: 'APPROVED' | 'REJECTED'): LeaveRequest | null {
    return this.reviewLeaveRequest(leaveId, status);
  }

  public updateGatePassStatus(passId: string, status: 'ACTIVE' | 'USED' | 'EXPIRED' | 'ISSUED' | 'RETURNED'): boolean {
    const pass = this.gatePasses.find((g) => g.passId === passId);
    if (!pass) return false;
    pass.status = status as any;
    this.save('gatePasses', this.gatePasses);
    return true;
  }

  public updateRoomStatus(roomId: string, status: RoomStatus): boolean {
    const room = this.rooms.find((r) => r.roomId === roomId);
    if (!room) return false;
    room.status = status;
    this.save('rooms', this.rooms);
    return true;
  }

  public updateMessMenu(day: string, menuUpdates: Partial<MessMenuDay>): boolean {
    const dayItem = this.messMenu.find((m) => m.day.toLowerCase() === day.toLowerCase());
    if (!dayItem) return false;
    Object.assign(dayItem, menuUpdates);
    this.save('messMenu', this.messMenu);
    return true;
  }

  public upvoteComplaint(complaintId: string): boolean {
    const comp = this.complaints.find((c) => c.complaintId === complaintId);
    if (!comp) return false;
    // Escalate priority if Normal
    if (comp.priority === 'Low') comp.priority = 'Medium';
    else if (comp.priority === 'Medium') comp.priority = 'High';
    else if (comp.priority === 'High') comp.priority = 'Urgent';
    this.save('complaints', this.complaints);
    return true;
  }

  public checkoutVisitor(visitorId: string): boolean {
    return this.checkOutVisitor(visitorId);
  }

  public allocateStudent(studentId: string, hostelId: string, roomNumber: string, requestedBedNumber?: number): boolean {
    const res = this.allocateRoom(studentId, hostelId, roomNumber, requestedBedNumber);
    return res.success;
  }

  // 17. MySQL DDL and DML Generator (Viva feature!)
  public generateMySQLSchema(): string {
    return `-- ==========================================================
-- SMART HOSTEL MANAGEMENT SYSTEM - MYSQL RELATIONAL SCHEMA
-- B.Tech 3rd-Semester Web Technology Live Project (200 Marks)
-- Designed with 3NF Normalization and Foreign Key Integrity
-- ==========================================================

CREATE DATABASE IF NOT EXISTS smart_hostel_db;
USE smart_hostel_db;

-- 1. HOSTEL TABLE
CREATE TABLE IF NOT EXISTS hostels (
    hostel_id VARCHAR(32) PRIMARY KEY,
    code VARCHAR(16) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    type ENUM('Boys', 'Girls', 'Co-ed') NOT NULL,
    total_floors INT NOT NULL DEFAULT 3,
    total_rooms INT NOT NULL DEFAULT 18,
    warden_name VARCHAR(64) NOT NULL,
    warden_phone VARCHAR(20) NOT NULL,
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. ROOM TABLE
CREATE TABLE IF NOT EXISTS rooms (
    room_id VARCHAR(32) PRIMARY KEY,
    hostel_id VARCHAR(32) NOT NULL,
    floor INT NOT NULL,
    room_number VARCHAR(16) NOT NULL,
    room_type ENUM('Single', 'Double', 'Triple', 'Four-Sharing') NOT NULL,
    capacity INT NOT NULL,
    current_occupancy INT NOT NULL DEFAULT 0,
    status ENUM('Available', 'Partially Occupied', 'Fully Occupied', 'Maintenance', 'Not Available') NOT NULL DEFAULT 'Available',
    base_fee DECIMAL(10,2) NOT NULL DEFAULT 18000.00,
    wing VARCHAR(32) DEFAULT 'Central',
    FOREIGN KEY (hostel_id) REFERENCES hostels(hostel_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. BED TABLE
CREATE TABLE IF NOT EXISTS beds (
    bed_id VARCHAR(32) PRIMARY KEY,
    room_id VARCHAR(32) NOT NULL,
    bed_number INT NOT NULL,
    is_occupied BOOLEAN NOT NULL DEFAULT FALSE,
    student_id VARCHAR(32) NULL,
    FOREIGN KEY (room_id) REFERENCES rooms(room_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. STUDENT TABLE
CREATE TABLE IF NOT EXISTS students (
    student_id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(64) NOT NULL,
    email VARCHAR(128) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    course VARCHAR(64) NOT NULL,
    semester INT NOT NULL,
    dob DATE NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    address TEXT,
    parent_name VARCHAR(64) NOT NULL,
    parent_contact VARCHAR(20) NOT NULL,
    photo TEXT,
    hostel_id VARCHAR(32) NULL,
    room_number VARCHAR(16) NULL,
    bed_number INT DEFAULT 0,
    status ENUM('Active', 'Deactivated') DEFAULT 'Active',
    admission_year INT NOT NULL,
    blood_group VARCHAR(8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hostel_id) REFERENCES hostels(hostel_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 5. ALLOCATION TABLE
CREATE TABLE IF NOT EXISTS allocations (
    allocation_id VARCHAR(32) PRIMARY KEY,
    student_id VARCHAR(32) NOT NULL,
    room_id VARCHAR(32) NOT NULL,
    bed_number INT NOT NULL,
    allocation_date DATE NOT NULL,
    academic_year VARCHAR(16) NOT NULL,
    status ENUM('Active', 'Relocated', 'Vacated') DEFAULT 'Active',
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(room_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. COMPLAINT TABLE
CREATE TABLE IF NOT EXISTS complaints (
    complaint_id VARCHAR(32) PRIMARY KEY,
    student_id VARCHAR(32) NOT NULL,
    student_name VARCHAR(64) NOT NULL,
    hostel_id VARCHAR(32) NOT NULL,
    room_number VARCHAR(16) NOT NULL,
    category ENUM('Electrical', 'Plumbing', 'Cleaning', 'Furniture', 'Internet', 'Room', 'Washroom', 'Mess', 'Other') NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('Low', 'Medium', 'High', 'Urgent') DEFAULT 'Medium',
    date DATE NOT NULL,
    status ENUM('SUBMITTED', 'UNDER REVIEW', 'ASSIGNED', 'IN PROGRESS', 'RESOLVED', 'CLOSED') DEFAULT 'SUBMITTED',
    assigned_to VARCHAR(64) NULL,
    resolution_remarks TEXT NULL,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (hostel_id) REFERENCES hostels(hostel_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. LEAVE REQUEST TABLE
CREATE TABLE IF NOT EXISTS leave_requests (
    leave_id VARCHAR(32) PRIMARY KEY,
    student_id VARCHAR(32) NOT NULL,
    student_name VARCHAR(64) NOT NULL,
    room_number VARCHAR(16) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    destination VARCHAR(128) NOT NULL,
    emergency_contact VARCHAR(20) NOT NULL,
    applied_date DATE NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    remarks TEXT NULL,
    approved_by VARCHAR(64) NULL,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. GATE PASS TABLE
CREATE TABLE IF NOT EXISTS gate_passes (
    pass_id VARCHAR(32) PRIMARY KEY,
    leave_id VARCHAR(32) NOT NULL,
    student_id VARCHAR(32) NOT NULL,
    student_name VARCHAR(64) NOT NULL,
    room_number VARCHAR(16) NOT NULL,
    hostel_name VARCHAR(128) NOT NULL,
    valid_from DATETIME NOT NULL,
    valid_to DATETIME NOT NULL,
    pass_type VARCHAR(32) DEFAULT 'Home Visit',
    qr_data TEXT NOT NULL,
    status ENUM('ACTIVE', 'USED', 'EXPIRED') DEFAULT 'ACTIVE',
    issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (leave_id) REFERENCES leave_requests(leave_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. FEE PAYMENT TABLE
CREATE TABLE IF NOT EXISTS fee_payments (
    fee_id VARCHAR(32) PRIMARY KEY,
    student_id VARCHAR(32) NOT NULL,
    student_name VARCHAR(64) NOT NULL,
    room_number VARCHAR(16) NOT NULL,
    fee_type ENUM('Hostel Rent', 'Mess Fee', 'Maintenance', 'Security Deposit', 'Utility') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    due_date DATE NOT NULL,
    payment_date DATE NULL,
    status ENUM('PAID', 'PENDING', 'OVERDUE') DEFAULT 'PENDING',
    transaction_id VARCHAR(64) NULL,
    payment_method VARCHAR(32) NULL,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. NOTICE TABLE
CREATE TABLE IF NOT EXISTS notices (
    notice_id VARCHAR(32) PRIMARY KEY,
    title VARCHAR(256) NOT NULL,
    category ENUM('General', 'Academic', 'Hostel', 'Maintenance', 'Mess', 'Emergency', 'Events') NOT NULL,
    content TEXT NOT NULL,
    posted_by VARCHAR(64) NOT NULL,
    date DATE NOT NULL,
    is_important BOOLEAN DEFAULT FALSE,
    attachment_name VARCHAR(128) NULL
) ENGINE=InnoDB;
`;
  }
}

export const dataService = new DataService();
export default dataService;
