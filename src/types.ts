/**
 * Smart Hostel Management System - Types & Data Models
 * B.Tech 3rd Semester Web Technology Project
 */

export type UserRole = 'STUDENT' | 'ADMIN';

export interface UserSession {
  role: UserRole;
  studentId?: string;
  name: string;
  email: string;
  avatar: string;
  designation?: string;
}

export type HostelType = 'Boys' | 'Girls' | 'Co-ed';

export interface HostelBlock {
  blockId: string; // 'A', 'B', 'C', 'D', 'E'
  name: string; // e.g. 'Block A (Gargi Hall)'
  hostelId: string;
  totalFloors: number;
  totalRooms: number;
  totalCapacity?: number;
  currentOccupancy?: number;
  wardenName?: string;
  caretakerName?: string;
  floors?: HostelFloor[];
}

export interface HostelFloor {
  floorNumber: number; // 0, 1, 2, 3
  floorName: string; // 'Ground Floor', 'First Floor', 'Second Floor', 'Third Floor'
  blockId: string;
  hostelId: string;
  totalRooms: number;
  totalCapacity: number;
  currentOccupancy: number;
  rooms?: Room[];
}

export interface HostelHierarchy {
  hostelId: string;
  name: string;
  type: HostelType;
  totalCapacity: number;
  currentOccupancy: number;
  blocks: HostelBlock[];
}

export interface HostelNumberingConfig {
  /**
   * Distinguishes provisional test configuration (development/testing)
   * from verified real room numbers confirmed by the university hostel administration.
   */
  isProvisional?: boolean;
  numberingStatus?: 'provisional' | 'verified';

  /**
   * Start number offset or naming pattern for each floor.
   * e.g. floor 0 -> 101-120, floor 1 -> 201-220, floor 2 -> 301-320, floor 3 -> 401-420
   */
  floorNumberMultiplier?: number; // e.g. 100
  floorOffset?: number; // e.g. 1 (meaning floor 0 is 100s: 101..)
  prefix?: string; // e.g. '' or 'G' or 'BLK-'
  startRoomIndex?: number; // e.g. 1
  roomsPerFloor?: number; // e.g. 20
  formatRoomNumber?: (blockId: string, floor: number, roomIndex: number) => string;
}

export interface Hostel {
  id: string;
  code: string;
  name: string;
  type: 'Boys' | 'Girls' | 'Co-ed';
  totalFloors: number;
  totalRooms: number;
  totalCapacity?: number;
  currentOccupancy?: number;
  wardenName: string;
  wardenPhone: string;
  address: string;
  caretakerName: string;
  caretakerPhone: string;
  floors?: number;
  wings?: string[];
  blockId?: string;
  blocks?: HostelBlock[];
}

export type RoomType = 'Single' | 'Double' | 'Triple' | 'Four-Sharing';
export type RoomStatus = 'Available' | 'Partially Occupied' | 'Fully Occupied' | 'Maintenance' | 'Not Available';

export interface Room {
  roomId: string;
  hostelId: string;
  blockId?: string; // 'A', 'B', 'C', 'D', 'E'
  floor: number;
  roomNumber: string;
  roomType: RoomType;
  capacity: number;
  currentOccupancy: number;
  occupiedBeds?: number;
  availableBeds?: number;
  status: RoomStatus;
  maintenanceStatus?: 'Good' | 'Needs Attention' | 'Under Repair' | 'Routine Inspection';
  baseFee: number;
  amenities: string[];
  wing: 'East Wing' | 'West Wing' | 'Central';
  hostelType?: 'Boys' | 'Girls' | 'Co-ed' | 'girls' | 'boys';
  isProvisional?: boolean;
  numberingStatus?: 'provisional' | 'verified';
  beds?: Bed[];
}

export type BedStatus = 'Available' | 'Occupied' | 'Reserved' | 'Maintenance';

export interface Bed {
  bedId: string;
  roomId: string;
  bedNumber: number;
  isOccupied: boolean;
  studentId?: string;
  studentName?: string;
  status?: BedStatus;
}

export interface Student {
  studentId: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  semester: number;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  address: string;
  parentName: string;
  parentContact: string;
  photo: string;
  hostelId: string;
  roomNumber: string;
  bedNumber: number;
  status: 'Active' | 'Deactivated' | 'ACTIVE' | 'INACTIVE';
  admissionYear: number;
  admissionDate?: string;
  emergencyContact?: string;
  bloodGroup: string;
}

export interface Allocation {
  allocationId: string;
  studentId: string;
  roomId: string;
  bedNumber: number;
  allocationDate: string;
  academicYear: string;
  status: 'Active' | 'Relocated' | 'Vacated';
}

export type ComplaintCategory =
  | 'Electrical'
  | 'Plumbing'
  | 'Cleaning'
  | 'Furniture'
  | 'Internet'
  | 'Room'
  | 'Washroom'
  | 'Mess'
  | 'Other';

export type ComplaintPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'UNDER REVIEW'
  | 'ASSIGNED'
  | 'IN PROGRESS'
  | 'RESOLVED'
  | 'CLOSED';

export interface ComplaintTimelineItem {
  status: ComplaintStatus;
  timestamp: string;
  note: string;
}

export interface Complaint {
  complaintId: string;
  studentId: string;
  studentName: string;
  hostelId: string;
  roomNumber: string;
  category: ComplaintCategory;
  description: string;
  priority: ComplaintPriority;
  date: string;
  status: ComplaintStatus;
  resolutionRemarks?: string;
  assignedTo?: string;
  timeline: ComplaintTimelineItem[];
}

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LeaveRequest {
  leaveId: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  startDate: string;
  endDate: string;
  reason: string;
  destination: string;
  emergencyContact: string;
  appliedDate: string;
  status: LeaveStatus;
  remarks?: string;
  approvedBy?: string;
  gatePassGenerated?: boolean;
}

export interface GatePass {
  passId: string;
  leaveId: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  hostelName: string;
  validFrom: string;
  validTo: string;
  passType: 'Home Visit' | 'Emergency' | 'Day Outing' | 'Academic';
  qrData: string;
  status: 'ACTIVE' | 'USED' | 'EXPIRED' | 'ISSUED' | 'RETURNED';
  issuedAt: string;
  destination?: string;
  reason?: string;
  validUntil?: string;
}

export type FeeStatus = 'PAID' | 'PENDING' | 'OVERDUE';

export interface FeePayment {
  feeId: string;
  paymentId?: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  feeType: 'Hostel Rent' | 'Mess Fee' | 'Maintenance' | 'Security Deposit' | 'Utility';
  amount: number;
  dueDate: string;
  paymentDate?: string;
  paidDate?: string;
  status: FeeStatus;
  transactionId?: string;
  paymentMethod?: string;
  remarks?: string;
  description?: string;
  semester?: string;
  receiptNumber?: string;
}

export type NoticeCategory =
  | 'General'
  | 'Academic'
  | 'Hostel'
  | 'Maintenance'
  | 'Mess'
  | 'Emergency'
  | 'Events';

export interface Notice {
  noticeId: string;
  id?: string;
  title: string;
  category: NoticeCategory;
  content: string;
  postedBy: string;
  author?: string;
  date: string;
  isImportant: boolean;
  targetHostel?: string;
  attachmentName?: string;
}

export interface MessMenuDay {
  day: string;
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
  special?: string;
}

export interface MessFeedback {
  feedbackId: string;
  studentId?: string;
  studentName: string;
  meal: 'Breakfast' | 'Lunch' | 'Snacks' | 'Dinner' | string;
  rating: number;
  comment: string;
  date: string;
}

export interface Visitor {
  visitorId: string;
  id?: string;
  visitorName: string;
  studentId: string;
  studentName?: string;
  relation?: string;
  relationship?: string;
  phone?: string;
  contactNumber?: string;
  date?: string;
  entryTime?: string;
  inTime?: string;
  exitTime?: string;
  outTime?: string;
  purpose: string;
  status?: 'CHECKED_IN' | 'CHECKED_OUT';
}

export interface MaintenanceRecord {
  maintenanceId: string;
  issue: string;
  location: string;
  roomNumber: string;
  category: string;
  assignedPerson: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'PENDING' | 'IN PROGRESS' | 'RESOLVED';
  reportedDate: string;
  resolvedDate?: string;
  cost?: number;
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  badgeClass: string;
}

export interface RoommateProfile {
  studentId: string;
  sleepSchedule: string;
  studyHabit: string;
  cleanliness: string;
  noiseTolerance: string;
  socialPreference: string;
  diet: string;
}

export type NotificationType =
  | 'FEE_DUE'
  | 'FEE_OVERDUE'
  | 'GATE_PASS_EXPIRING'
  | 'GATE_PASS_EXPIRED'
  | 'COMPLAINT_UPDATE'
  | 'LEAVE_APPROVAL'
  | 'SYSTEM';

export type NotificationSeverity = 'urgent' | 'warning' | 'info' | 'success';

export interface StudentNotification {
  id: string;
  studentId: string;
  type: NotificationType;
  severity: NotificationSeverity;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  dueDateOrExpiry?: string;
  amount?: number;
  relatedId?: string; // feeId or passId
  actionLabel?: string;
  actionTab?: string;
  actionType?: 'PAY_FEE' | 'VIEW_PASS' | 'VIEW_FEES' | 'VIEW_LEAVE';
}
