import React, { useState } from 'react';
import {
  Users,
  BedDouble,
  ClipboardList,
  AlertCircle,
  BarChart3,
  Cpu,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Building,
  Search,
  Check,
  X,
  Phone,
  Wrench,
  Clock,
  Filter,
  Bell,
  Send,
  Sparkles,
  CreditCard,
  QrCode,
  RefreshCw,
} from 'lucide-react';
import { Student, Room, Complaint, LeaveRequest, Hostel } from '../types';
import notificationService from '../services/notificationService';
import { dataService } from '../services/dataService';

interface AdminDashboardProps {
  students: Student[];
  rooms: Room[];
  complaints: Complaint[];
  leaves: LeaveRequest[];
  hostels: Hostel[];
  onNavigate: (tab: string) => void;
  onOpenAllocation: () => void;
  onReviewLeave?: (leaveId: string, approved: boolean) => void;
  onUpdateComplaintStatus?: (complaintId: string, status: any) => void;
  onSelectRoom?: (room: Room) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  students,
  rooms,
  complaints,
  leaves,
  hostels,
  onNavigate,
  onOpenAllocation,
  onReviewLeave,
  onUpdateComplaintStatus,
  onSelectRoom,
}) => {
  const [studentSearch, setStudentSearch] = useState('');
  const [broadcastResult, setBroadcastResult] = useState<string | null>(null);
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  // Compute automated alert metrics
  const allFees = dataService.getFeePayments();
  const allGatePasses = dataService.getGatePasses();
  const feeAlertCount = allFees.filter((f) => f.status === 'PENDING' || f.status === 'OVERDUE').length;
  const activeExpiringPassCount = allGatePasses.filter((p) => {
    if (p.status !== 'ACTIVE' && p.status !== 'ISSUED') return false;
    const time = notificationService.calculateTimeRemaining(p.validTo);
    return time.totalMinutes <= 24 * 60;
  }).length;

  const handleTriggerBroadcast = () => {
    setIsBroadcasting(true);
    setTimeout(() => {
      const res = notificationService.triggerFeeDueBroadcast();
      setBroadcastResult(res.message);
      setIsBroadcasting(false);
      setTimeout(() => setBroadcastResult(null), 6000);
    }, 400);
  };

  // Overall statistics
  const totalBeds = rooms.reduce((acc, r) => acc + r.capacity, 0);
  const occupiedBeds = rooms.reduce((acc, r) => acc + r.currentOccupancy, 0);
  const availableBeds = totalBeds - occupiedBeds;
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  // Queues
  const pendingLeaves = leaves.filter((l) => l.status === 'PENDING');
  const openComplaints = complaints.filter(
    (c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED'
  );
  const urgentComplaints = openComplaints.filter(
    (c) => c.priority === 'Urgent' || c.priority === 'High'
  );

  // Available rooms for fast allotment
  const availableRooms = rooms
    .filter((r) => r.status === 'Available' || r.status === 'Partially Occupied')
    .slice(0, 6);

  // Filtered residents directory
  const filteredStudents = students
    .filter(
      (s) =>
        s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.studentId.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.roomNumber.includes(studentSearch)
    )
    .slice(0, 6);

  return (
    <div className="space-y-6 pb-6">
      {/* 1. WARDEN HEADER & OPERATIONS SUMMARY */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
              <span className="font-semibold text-teal-400">SMART HOSTEL 2.0</span>
              <span aria-hidden="true">·</span>
              <span>Warden Management Console</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-300">Academic Year 2026–27</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight">
              Hostel Operations & Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Real-time administrative command for student bed allocation, outpass approvals, and maintenance tickets across campus residence halls.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-3.5 pt-3.5 border-t border-slate-800 text-xs text-slate-400">
              <span>
                <strong className="text-slate-200 font-mono tabular-nums">{students.length}</strong> Enrolled Residents
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-slate-200 font-mono tabular-nums">{rooms.length}</strong> Total Rooms
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="text-teal-400 font-mono tabular-nums">{occupiedBeds}/{totalBeds}</strong> Active Beds ({occupancyRate}%)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800 shrink-0">
            <button
              onClick={onOpenAllocation}
              className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shadow-xs"
            >
              <Cpu className="w-4 h-4" />
              <span>Smart Allocation Wizard</span>
            </button>
            <button
              onClick={() => onNavigate('map')}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Layers className="w-4 h-4 text-teal-400" />
              <span>Interactive 2D Map</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. OPERATIONAL KPI METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Metric 1: Occupancy Rate */}
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Occupancy Rate</span>
            <Users className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-100">
            {occupancyRate}%
          </div>
          <div className="text-xs text-slate-400 font-mono tabular-nums">
            {occupiedBeds} of {totalBeds} beds
          </div>
        </div>

        {/* Metric 2: Available Beds */}
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Available Beds</span>
            <BedDouble className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            {availableBeds}
          </div>
          <div className="text-xs text-slate-400">
            Ready for allocation
          </div>
        </div>

        {/* Metric 3: Pending Outpass Approvals */}
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Leave Requests</span>
            <ClipboardList className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-sky-400">
            {pendingLeaves.length}
          </div>
          <div className="text-xs text-slate-400">
            Awaiting warden review
          </div>
        </div>

        {/* Metric 4: Open Grievances */}
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Open Complaints</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-400">
            {openComplaints.length}
          </div>
          <div className="text-xs text-slate-400">
            Maintenance tickets
          </div>
        </div>

        {/* Metric 5: Urgent Issues */}
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-1 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Urgent Attention</span>
            <Wrench className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-rose-400">
            {urgentComplaints.length}
          </div>
          <div className="text-xs text-slate-400">
            High priority backlog
          </div>
        </div>
      </div>

      {/* 3. HOSTEL BLOCK BREAKDOWN */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-100">
              Hostel Block Occupancy & Capacity
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Comparative capacity breakdown across Aryabhata Hall (Block A) and Kalpana Chawla Hall (Block B)
            </p>
          </div>
          <button
            onClick={() => onNavigate('map')}
            className="text-xs text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1 transition-colors"
          >
            <span>Explore 2D Floor Plan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hostels.map((hostel) => {
            const bRooms = rooms.filter((r) => r.hostelId === hostel.id);
            const bCap = bRooms.reduce((acc, r) => acc + r.capacity, 0);
            const bOcc = bRooms.reduce((acc, r) => acc + r.currentOccupancy, 0);
            const bRate = bCap > 0 ? Math.round((bOcc / bCap) * 100) : 0;
            const bTickets = complaints.filter(
              (c) => c.hostelId === hostel.id && c.status !== 'RESOLVED' && c.status !== 'CLOSED'
            ).length;

            return (
              <div
                key={hostel.id}
                className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-100 text-sm">
                      {hostel.name}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Warden: {hostel.wardenName} · Caretaker: {hostel.caretakerName}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold font-mono tabular-nums text-slate-100">
                      {bOcc}/{bCap}
                    </span>
                    <div className="text-xs font-semibold text-teal-400 font-mono tabular-nums">
                      {bRate}% Occupied
                    </div>
                  </div>
                </div>

                {/* Clean proportional bar */}
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      bRate > 90 ? 'bg-amber-500' : 'bg-teal-500'
                    }`}
                    style={{ width: `${bRate}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                  <span>
                    <strong className="text-slate-300 font-mono tabular-nums">{bRooms.length}</strong> Rooms ·{' '}
                    <strong className="text-slate-300 font-mono tabular-nums">{bCap - bOcc}</strong> Vacant Berths
                  </span>
                  {bTickets > 0 ? (
                    <span className="text-amber-400 font-medium">
                      {bTickets} Active {bTickets === 1 ? 'Ticket' : 'Tickets'}
                    </span>
                  ) : (
                    <span className="text-emerald-400 font-medium">
                      All Clear
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3.5. AUTOMATED NOTIFICATION & CURFEW ENGINE MONITOR */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-teal-950/30 border border-teal-500/30 p-5 sm:p-6 shadow-xs relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-full bg-teal-500/5 blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-300 border border-teal-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Automated Notification Daemon
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                Continuous Monitoring: Fees Due & Curfew Passes
              </span>
            </div>

            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Bell className="w-4 h-4 text-teal-400" />
              Student Automated Alert Dispatch System
            </h3>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Monitors residential room dues and gate pass cutoff expirations. Automatically delivers targeted banners, urgent countdowns, and direct settlement actions to affected student portals.
            </p>

            {broadcastResult && (
              <div className="mt-2.5 p-2.5 rounded-xl bg-teal-950/60 border border-teal-500/50 text-teal-200 text-xs flex items-center gap-2 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{broadcastResult}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            {/* Quick Metrics */}
            <div className="flex items-center gap-3 bg-slate-950/70 p-2.5 px-4 rounded-xl border border-slate-800 text-xs">
              <div className="text-center pr-3 border-r border-slate-800">
                <div className="font-mono font-bold text-amber-400 text-base">{feeAlertCount}</div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Fees Due</div>
              </div>
              <div className="text-center">
                <div className="font-mono font-bold text-emerald-400 text-base">{activeExpiringPassCount}</div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Curfew Expiring</div>
              </div>
            </div>

            <button
              onClick={handleTriggerBroadcast}
              disabled={isBroadcasting}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              {isBroadcasting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Scanning Records...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Run Alert Audit & Dispatch</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 4. URGENT ATTENTION / APPROVAL & RESOLUTION QUEUES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Queue 1: Pending Leave / Gate Pass Approvals */}
        <div className="lg:col-span-6 rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-bold text-slate-100">
                  Leave & Outpass Approvals ({pendingLeaves.length})
                </h2>
              </div>
              <button
                onClick={() => onNavigate('admin-leaves')}
                className="text-xs text-teal-400 hover:text-teal-300 font-semibold transition-colors"
              >
                Review All →
              </button>
            </div>

            {pendingLeaves.length > 0 ? (
              <div className="space-y-3">
                {pendingLeaves.slice(0, 3).map((leave) => (
                  <div
                    key={leave.leaveId}
                    className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-100">
                        {leave.studentName} · Room {leave.roomNumber}
                      </div>
                      <div className="text-slate-400 mt-0.5 text-[11px]">
                        Destination: <span className="text-slate-200">{leave.destination}</span> ({leave.reason})
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono tabular-nums mt-0.5">
                        {leave.startDate} to {leave.endDate}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      {onReviewLeave && (
                        <>
                          <button
                            onClick={() => onReviewLeave(leave.leaveId, true)}
                            className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold flex items-center gap-1 text-[11px] transition-colors shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve & QR</span>
                          </button>
                          <button
                            onClick={() => onReviewLeave(leave.leaveId, false)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 border border-rose-800/60 font-semibold text-[11px] transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-60" />
                All student outpass applications have been reviewed.
              </div>
            )}
          </div>

          {pendingLeaves.length > 3 && (
            <div className="pt-3 mt-3 border-t border-slate-800 text-center">
              <button
                onClick={() => onNavigate('admin-leaves')}
                className="text-xs text-teal-400 hover:underline font-medium"
              >
                + {pendingLeaves.length - 3} more pending requests awaiting sign-off
              </button>
            </div>
          )}
        </div>

        {/* Queue 2: Maintenance Grievances Requiring Action */}
        <div className="lg:col-span-6 rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-bold text-slate-100">
                  Maintenance Tickets ({openComplaints.length})
                </h2>
              </div>
              <button
                onClick={() => onNavigate('admin-complaints')}
                className="text-xs text-teal-400 hover:text-teal-300 font-semibold transition-colors"
              >
                Grievance Desk →
              </button>
            </div>

            {openComplaints.length > 0 ? (
              <div className="space-y-3">
                {openComplaints.slice(0, 3).map((comp) => (
                  <div
                    key={comp.complaintId}
                    className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-mono font-bold text-teal-400">
                          {comp.complaintId}
                        </span>
                        <span className="text-slate-300">Room {comp.roomNumber}</span>
                        <span
                          className={`text-[10px] font-mono font-semibold ${
                            comp.priority === 'Urgent'
                              ? 'text-rose-400'
                              : comp.priority === 'High'
                              ? 'text-amber-400'
                              : 'text-sky-400'
                          }`}
                        >
                          {comp.priority}
                        </span>
                      </div>
                      <div className="font-semibold text-slate-100">
                        {comp.category}: {comp.description}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Logged by {comp.studentName} on {comp.date}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      {onUpdateComplaintStatus && (
                        <button
                          onClick={() => onUpdateComplaintStatus(comp.complaintId, 'RESOLVED')}
                          className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-[11px] transition-colors shadow-xs"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-60" />
                No pending maintenance complaints. All hostel facilities operational.
              </div>
            )}
          </div>

          {openComplaints.length > 3 && (
            <div className="pt-3 mt-3 border-t border-slate-800 text-center">
              <button
                onClick={() => onNavigate('admin-complaints')}
                className="text-xs text-teal-400 hover:underline font-medium"
              >
                + {openComplaints.length - 3} more tickets in backlog
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 5. AVAILABLE ROOMS FOR ALLOCATION */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-100">
              Rooms with Vacant Berths
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Available rooms ready for immediate student bed assignment
            </p>
          </div>
          <button
            onClick={() => onNavigate('rooms')}
            className="text-xs text-teal-400 hover:text-teal-300 font-semibold transition-colors"
          >
            View All Rooms ({rooms.length}) →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {availableRooms.map((room) => {
            const vacantCount = room.capacity - room.currentOccupancy;
            return (
              <button
                key={room.roomId}
                type="button"
                onClick={() => {
                  if (onSelectRoom) {
                    onSelectRoom(room);
                  } else {
                    onNavigate('map');
                  }
                }}
                className="p-3.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 text-left transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono font-bold text-sm text-slate-100 group-hover:text-teal-300">
                    Room {room.roomNumber}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <div className="text-[11px] text-slate-400">{room.roomType}</div>
                <div className="text-[11px] font-mono tabular-nums text-emerald-400 font-semibold mt-1">
                  {vacantCount} {vacantCount === 1 ? 'bed free' : 'beds free'}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Floor {room.floor} · {room.wing}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. RESIDENT QUICK DIRECTORY LOOKUP */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-100">
              Resident Quick Directory Lookup
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live instant search across registered students by name, roll number, or room
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search resident or room..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-700 bg-slate-950 text-slate-100 outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="text-slate-400 border-b border-slate-800 font-semibold">
              <tr>
                <th className="pb-2.5">Resident</th>
                <th className="pb-2.5 font-mono">ID / Roll</th>
                <th className="pb-2.5">Room & Bed</th>
                <th className="pb-2.5">Academic Course</th>
                <th className="pb-2.5 font-mono">Contact</th>
                <th className="pb-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((st) => (
                  <tr key={st.studentId} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-2.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={st.photo}
                          alt={st.name}
                          className="w-6 h-6 rounded-full object-cover shrink-0 border border-slate-700"
                        />
                        <span className="font-semibold text-slate-100">{st.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 font-mono tabular-nums text-slate-400">{st.studentId}</td>
                    <td className="py-2.5 font-mono tabular-nums text-teal-400 font-semibold">
                      Room {st.roomNumber} (Bed {st.bedNumber})
                    </td>
                    <td className="py-2.5 text-slate-400">
                      {st.course} (Sem {st.semester})
                    </td>
                    <td className="py-2.5 font-mono tabular-nums text-slate-400">{st.phone}</td>
                    <td className="py-2.5 text-right">
                      <span className="text-emerald-400 font-medium">Active</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No resident matched "{studentSearch}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
