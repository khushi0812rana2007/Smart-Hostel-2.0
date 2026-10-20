import React, { useState } from 'react';
import {
  MapPin,
  ClipboardList,
  AlertCircle,
  Utensils,
  Megaphone,
  CheckCircle2,
  Clock,
  QrCode,
  ArrowRight,
  Compass,
  BedDouble,
  Star,
  Wifi,
  Calendar,
  ShieldCheck,
  Building,
  Check,
  ChevronRight,
  FileText,
  User,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { UserSession, Complaint, LeaveRequest, FeePayment, GatePass, Notice, Room, Student, StudentNotification } from '../types';
import { dataService } from '../services/dataService';
import { AutomatedAlertBanner } from './AutomatedAlertBanner';

interface StudentDashboardProps {
  session: UserSession;
  complaints: Complaint[];
  leaves: LeaveRequest[];
  fees: FeePayment[];
  gatePasses: GatePass[];
  notices: Notice[];
  rooms?: Room[];
  activityLogs: Array<{ id: string; title: string; desc: string; time: string; type?: string }>;
  onNavigate: (tab: string) => void;
  onOpenComplaintModal: () => void;
  onOpenApplyLeaveModal: () => void;
  onViewGatePass: (pass: GatePass) => void;
  onOpenFindMyRoom?: () => void;
  notifications?: StudentNotification[];
  onPayFee?: (feeId: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  session,
  complaints,
  leaves,
  fees,
  gatePasses,
  notices,
  rooms = [],
  activityLogs,
  onNavigate,
  onOpenComplaintModal,
  onOpenApplyLeaveModal,
  onViewGatePass,
  onOpenFindMyRoom,
  notifications = [],
  onPayFee,
}) => {
  const [selectedMeal, setSelectedMeal] = useState<'lunch' | 'dinner'>('lunch');
  const [userRating, setUserRating] = useState<number>(4);
  const [ratingSubmitted, setRatingSubmitted] = useState<boolean>(false);

  // Look up student details from dataService
  const studentData: Student | undefined = session.studentId
    ? dataService.getStudent(session.studentId)
    : dataService.getStudent('STU-1021');

  const studentName = session.name || (studentData ? studentData.name : 'Rahul Sharma');
  const studentRoll = studentData?.studentId || session.studentId || 'STU-1021';
  const studentCourse = studentData?.course || 'B.Tech Computer Science & Engineering';
  const studentSemester = studentData?.semester || 3;
  const roomNumber = studentData?.roomNumber || '203';
  const bedNumber = studentData?.bedNumber || 1;
  const hostelCode = studentData?.hostelId || 'HOSTEL_A';
  const hostelName = dataService.getHostel(hostelCode)?.name || (hostelCode === 'HOSTEL_A' ? 'Aryabhatta Block A' : 'Kalpana Chawla Block B');

  // Room details
  const roomData =
    rooms.find((r) => r.roomNumber === roomNumber) ||
    dataService.getRooms().find((r) => r.roomNumber === roomNumber);

  const roomFloor = roomData ? `${roomData.floor}${roomData.floor === 1 ? 'st' : roomData.floor === 2 ? 'nd' : roomData.floor === 3 ? 'rd' : 'th'} Floor` : '2nd Floor';
  const roomType = roomData?.roomType || 'Triple Sharing';
  const roomCapacity = roomData?.capacity || 3;
  const roomOccupancy = roomData?.currentOccupancy || 3;
  const roomWing = roomData?.wing || 'East Wing';

  // Roommates in the same room
  const allStudents = dataService.getStudents();
  const roomResidents = allStudents.filter((s) => s.roomNumber === roomNumber);

  // Filter complaints related to this student or room
  const myComplaints = complaints.filter(
    (c) =>
      c.studentId === studentRoll ||
      c.roomNumber === roomNumber ||
      c.studentName.toLowerCase().includes(studentName.toLowerCase().split(' ')[0])
  );
  const activeComplaint = myComplaints.find(
    (c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED'
  );

  // Active gate pass & pending leave
  const activeGatePass = gatePasses.find((g) => g.status === 'ACTIVE');
  const pendingLeave = leaves.find((l) => l.status === 'PENDING');
  const latestNotice = notices[0];

  const handleRateMeal = (stars: number) => {
    setUserRating(stars);
    setRatingSubmitted(true);
    setTimeout(() => setRatingSubmitted(false), 2500);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6 pb-6">
      {/* 1. STUDENT HEADER & PERSONAL PROFILE */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative shrink-0">
              <img
                src={session.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=160&auto=format&fit=crop&q=80'}
                alt={studentName}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-teal-500/40 shadow-xs"
              />
              <span
                className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900"
                title="Active Resident"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-1">
                <span className="font-semibold text-teal-400">SMART HOSTEL 2.0</span>
                <span aria-hidden="true">·</span>
                <span>Student Resident Portal</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-300">{studentRoll}</span>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
                {getGreeting()}, {studentName.split(' ')[0]}
              </h1>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 mt-1">
                <span className="font-semibold text-slate-100">Room {roomNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{hostelName}</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-400">Bed {bedNumber} ({roomWing})</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
            <button
              onClick={() => onNavigate('room')}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <BedDouble className="w-4 h-4 text-teal-400" />
              <span>My Room Hub</span>
            </button>
            <button
              onClick={() => onNavigate('map')}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Compass className="w-4 h-4" />
              <span>Interactive 2D Map</span>
            </button>
          </div>
        </div>
      </div>

      {/* AUTOMATED ALERTS BANNER (Room Fees Due & Gate Pass Expiry Reminders) */}
      <AutomatedAlertBanner
        notifications={notifications}
        onPayFee={onPayFee}
        onViewGatePass={() => {
          if (activeGatePass) {
            onViewGatePass(activeGatePass);
          } else {
            onNavigate('leave');
          }
        }}
        onNavigate={onNavigate}
      />

      {/* 2. PERSONAL WELCOME & NATURAL STATUS OVERVIEW */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-200">
            Here is what is happening in your hostel today
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Key operational checkpoints for your residential quarters and campus services
          </p>
        </div>

        {/* Clean, unboxed status bar with typographic separation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
              Room Status
            </div>
            <div className="text-sm font-semibold text-slate-100 font-mono">
              Room {roomNumber}
            </div>
            <div className="text-xs text-emerald-400 mt-0.5">
              {roomOccupancy}/{roomCapacity} beds occupied
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
              Gate Pass
            </div>
            {activeGatePass ? (
              <>
                <div className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Active Pass</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5 truncate">
                  To {activeGatePass.destination}
                </div>
              </>
            ) : pendingLeave ? (
              <>
                <div className="text-sm font-semibold text-amber-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>Pending Approval</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5 truncate">
                  Requested {pendingLeave.startDate}
                </div>
              </>
            ) : (
              <>
                <div className="text-sm font-semibold text-slate-300">
                  No active request
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  On-campus residence
                </div>
              </>
            )}
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
              Maintenance
            </div>
            {activeComplaint ? (
              <>
                <div className="text-sm font-semibold text-amber-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>1 In Progress</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5 truncate">
                  {activeComplaint.category} ({activeComplaint.complaintId})
                </div>
              </>
            ) : (
              <>
                <div className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>All Operational</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Zero pending complaints
                </div>
              </>
            )}
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
              Today's Mess
            </div>
            <div className="text-sm font-semibold text-slate-100">
              Lunch Serving
            </div>
            <div className="text-xs text-teal-400 mt-0.5 truncate">
              Paneer Butter Masala
            </div>
          </div>
        </div>
      </div>

      {/* 3. MY ROOM SNAPSHOT */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3 mb-5">
          <div>
            <div className="text-xs font-semibold text-teal-400 uppercase tracking-wider">
              Residential Space
            </div>
            <h2 className="text-base font-bold text-slate-100 mt-0.5">
              My Room Snapshot
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('room')}
              className="text-xs font-semibold text-teal-400 hover:text-teal-300 flex items-center gap-1 transition-colors"
            >
              <span>View Full Room Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Room Summary Overview */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold font-mono text-slate-100">
                    Room {roomNumber}
                  </span>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {hostelName} · {roomFloor} · {roomWing}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400 font-semibold">Berth Assigned</div>
                  <div className="text-sm font-bold font-mono text-teal-400">
                    Bed {bedNumber} (You)
                  </div>
                </div>
              </div>

              {/* Roommates List */}
              <div className="pt-3 border-t border-slate-800">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Room Residents ({roomResidents.length}/{roomCapacity})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {roomResidents.slice(0, 3).map((resident) => {
                    const isCurrentUser = resident.studentId === studentRoll;
                    return (
                      <div
                        key={resident.studentId}
                        className={`p-2.5 rounded-lg border text-xs ${
                          isCurrentUser
                            ? 'bg-teal-950/40 border-teal-500/40 text-teal-200'
                            : 'bg-slate-900 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 mb-1">
                          <span>Bed {resident.bedNumber}</span>
                          {isCurrentUser && (
                            <span className="text-teal-400 font-bold">YOU</span>
                          )}
                        </div>
                        <div className="font-semibold truncate text-slate-100">
                          {resident.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate mt-0.5">
                          {resident.course.split(' ')[0]} Sem {resident.semester}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Room Amenities */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="text-slate-300 font-medium">Included Amenities:</span>
              <span className="text-slate-400">High-speed Wi-Fi</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-400">Study Desk & Lamp</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-400">Dedicated Wardrobe</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-400">Attached Balcony</span>
            </div>
          </div>

          {/* Room Navigation & Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-2">
                <Compass className="w-4 h-4 text-teal-400" />
                <span>Spatial Wayfinding</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Locate your room on the top-down architectural floor plan, view emergency egress staircases, and explore common amenities.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  if (onOpenFindMyRoom) {
                    onOpenFindMyRoom();
                  } else {
                    onNavigate('map');
                  }
                }}
                className="w-full py-2.5 px-3.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <Compass className="w-4 h-4" />
                <span>Find My Room Waypoint</span>
              </button>
              <button
                onClick={() => onNavigate('map')}
                className="w-full py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-center gap-2 transition-colors"
              >
                <Layers className="w-4 h-4 text-teal-400" />
                <span>Open 2D Architectural Map</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. QUICK ACTIONS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Quick Actions
          </h2>
          <span className="text-xs text-slate-500">Fast shortcuts for daily tasks</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Action 1: 2D Hostel Map */}
          <button
            onClick={() => onNavigate('map')}
            className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/40 text-left transition-all group"
          >
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 w-fit mb-2.5 group-hover:scale-105 transition-transform">
              <Compass className="w-4 h-4" />
            </div>
            <div className="text-xs font-semibold text-slate-100 group-hover:text-teal-300">
              Hostel Map
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              2D floor plan
            </div>
          </button>

          {/* Action 2: Raise Complaint */}
          <button
            onClick={onOpenComplaintModal}
            className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-left transition-all group"
          >
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 w-fit mb-2.5 group-hover:scale-105 transition-transform">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div className="text-xs font-semibold text-slate-100 group-hover:text-amber-300">
              Raise Complaint
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Maintenance ticket
            </div>
          </button>

          {/* Action 3: Apply for Leave */}
          <button
            onClick={onOpenApplyLeaveModal}
            className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/40 text-left transition-all group"
          >
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 w-fit mb-2.5 group-hover:scale-105 transition-transform">
              <ClipboardList className="w-4 h-4" />
            </div>
            <div className="text-xs font-semibold text-slate-100 group-hover:text-sky-300">
              Apply for Leave
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Outpass request
            </div>
          </button>

          {/* Action 4: View Gate Pass */}
          <button
            onClick={() => {
              if (activeGatePass) {
                onViewGatePass(activeGatePass);
              } else {
                onNavigate('leave');
              }
            }}
            className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-left transition-all group"
          >
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 w-fit mb-2.5 group-hover:scale-105 transition-transform">
              <QrCode className="w-4 h-4" />
            </div>
            <div className="text-xs font-semibold text-slate-100 group-hover:text-emerald-300">
              Gate Pass
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Digital QR badge
            </div>
          </button>

          {/* Action 5: Mess Menu */}
          <button
            onClick={() => onNavigate('mess')}
            className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-left transition-all group"
          >
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 w-fit mb-2.5 group-hover:scale-105 transition-transform">
              <Utensils className="w-4 h-4" />
            </div>
            <div className="text-xs font-semibold text-slate-100 group-hover:text-amber-300">
              Dining & Mess
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Weekly schedule
            </div>
          </button>

          {/* Action 6: Notices */}
          <button
            onClick={() => onNavigate('notices')}
            className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/40 text-left transition-all group"
          >
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 w-fit mb-2.5 group-hover:scale-105 transition-transform">
              <Megaphone className="w-4 h-4" />
            </div>
            <div className="text-xs font-semibold text-slate-100 group-hover:text-teal-300">
              Hostel Notices
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Circulars & alerts
            </div>
          </button>
        </div>
      </div>

      {/* 5. TODAY AT YOUR HOSTEL / IMPORTANT UPDATES */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Today at Your Hostel
          </h2>
          <span className="text-xs text-slate-500">Real-time residential updates</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Today's Mess */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-slate-200">Dining & Mess</span>
                </div>
                <button
                  onClick={() => onNavigate('mess')}
                  className="text-[11px] text-teal-400 hover:underline font-medium"
                >
                  Full Menu →
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Lunch (12:30 – 2:30 PM)</span>
                  <span className="text-emerald-400 font-medium">Serving Now</span>
                </div>
                <div className="text-xs font-semibold text-slate-100 leading-snug">
                  Paneer Butter Masala, Dal Tadka, Jeera Rice, Phulka, Gulab Jamun
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Rate lunch quality:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleRateMeal(star)}
                      className="p-0.5 text-amber-400 hover:scale-125 transition-transform"
                      title={`${star} star`}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          star <= userRating ? 'fill-amber-400' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              {ratingSubmitted && (
                <div className="text-[10px] text-emerald-400 font-medium mt-1">
                  ✓ Recorded for Mess Committee
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Campus Notice */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-sky-400" />
                  <span className="text-xs font-bold text-slate-200">Latest Notice</span>
                </div>
                <button
                  onClick={() => onNavigate('notices')}
                  className="text-[11px] text-teal-400 hover:underline font-medium"
                >
                  All ({notices.length}) →
                </button>
              </div>

              {latestNotice ? (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="font-semibold text-sky-400">{latestNotice.category}</span>
                    <span>{latestNotice.date}</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-100 truncate">
                    {latestNotice.title}
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {latestNotice.content}
                  </p>
                </div>
              ) : (
                <div className="p-4 text-center text-xs text-slate-500">
                  No active notices today.
                </div>
              )}
            </div>

            <button
              onClick={() => onNavigate('notices')}
              className="text-left text-[11px] text-slate-400 hover:text-slate-200 pt-1"
            >
              View circular archives →
            </button>
          </div>

          {/* Card 3: Gate Pass / Outpass */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-slate-200">Gate Pass Clearance</span>
                </div>
                <button
                  onClick={() => onNavigate('leave')}
                  className="text-[11px] text-teal-400 hover:underline font-medium"
                >
                  Details →
                </button>
              </div>

              {activeGatePass ? (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-mono text-slate-400">{activeGatePass.passId}</span>
                    <span className="text-emerald-400 font-semibold">Security Active</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-100 truncate">
                    Destination: {activeGatePass.destination}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Valid till {activeGatePass.validTo}
                  </div>
                </div>
              ) : pendingLeave ? (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-mono text-slate-400">{pendingLeave.leaveId}</span>
                    <span className="text-amber-400 font-semibold">Under Review</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-100 truncate">
                    Destination: {pendingLeave.destination}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {pendingLeave.startDate} to {pendingLeave.endDate}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-center text-xs text-slate-400">
                  No active gate pass.
                </div>
              )}
            </div>

            {activeGatePass ? (
              <button
                onClick={() => onViewGatePass(activeGatePass)}
                className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Show Security QR</span>
              </button>
            ) : (
              <button
                onClick={onOpenApplyLeaveModal}
                className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
              >
                Apply for Outpass
              </button>
            )}
          </div>

          {/* Card 4: Complaint Status */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  <span className="text-xs font-bold text-slate-200">Room Grievances</span>
                </div>
                <button
                  onClick={() => onNavigate('complaints')}
                  className="text-[11px] text-teal-400 hover:underline font-medium"
                >
                  All Tickets →
                </button>
              </div>

              {activeComplaint ? (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-mono text-teal-400 font-semibold">
                      {activeComplaint.complaintId}
                    </span>
                    <span className="text-amber-400 font-semibold">{activeComplaint.status}</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-100 truncate">
                    {activeComplaint.category}: {activeComplaint.description}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Room {activeComplaint.roomNumber} · {activeComplaint.date}
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-center text-xs text-slate-400">
                  No open issues in Room {roomNumber}.
                </div>
              )}
            </div>

            <button
              onClick={onOpenComplaintModal}
              className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              Report New Issue
            </button>
          </div>
        </div>
      </div>

      {/* 6. RECENT ACTIVITY (Real Application Events) */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-100">
              Recent Activity & Updates
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live audit record of outpass clearances, maintenance tickets, and notices
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {activityLogs.length} events logged
          </span>
        </div>

        <div className="space-y-2.5">
          {activityLogs.slice(0, 5).map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start justify-between gap-3 text-xs hover:border-slate-700 transition-colors"
            >
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-200">{log.title}</div>
                  <div className="text-slate-400 mt-0.5 text-[11px] leading-relaxed">
                    {log.desc}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] text-slate-400 shrink-0">
                {log.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
