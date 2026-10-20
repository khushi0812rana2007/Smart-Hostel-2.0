import React, { useState } from 'react';
import {
  BedDouble,
  MapPin,
  CheckCircle2,
  Wrench,
  Wifi,
  Wind,
  Tv,
  Coffee,
  ShieldCheck,
  HeartHandshake,
  AlertCircle,
  Compass,
  FileText,
  UserCheck,
  Calendar,
  Sparkles,
  Phone,
  Droplets,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Room, Student, Complaint, UserSession } from '../types';

interface MyRoomViewProps {
  session: UserSession;
  room?: Room;
  roommates: Student[];
  complaints: Complaint[];
  onOpenMap: () => void;
  onReportIssue: (roomNumber: string) => void;
  onOpenRoommateQuiz: () => void;
  onOpenFindMyRoom?: () => void;
}

export const MyRoomView: React.FC<MyRoomViewProps> = ({
  session,
  room,
  roommates,
  complaints,
  onOpenMap,
  onReportIssue,
  onOpenRoommateQuiz,
  onOpenFindMyRoom,
}) => {
  const [showAllotmentSlip, setShowAllotmentSlip] = useState(false);

  // Student residential assignment coordinates
  const roomNumber = room?.roomNumber || '203';
  const hostelName = 'Hostel A (Aryabhata Hall of Residence)';
  const floorNumber = room?.floor !== undefined ? room.floor : 2;
  const myBedNumber = 1;
  const myBedLabel = 'Bed B1 (Window Bay)';
  const roomCapacity = room?.capacity || 3;
  const roomType = room?.roomType || 'Triple Sharing';

  // Room status indicators
  const roomIssues = complaints.filter(
    (c) => c.roomNumber === roomNumber && c.status !== 'RESOLVED'
  );
  const cleanlinessStatus = 'Inspected & Sanitised (Daily at 10:00 AM)';
  const maintenanceStatus = roomIssues.length === 0 ? 'Optimal (0 Active Tickets)' : `${roomIssues.length} Active Tickets Pending`;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header Banner */}
      <div className="bg-[#0f172a] rounded-3xl p-6 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-teal-500/20 text-teal-400 border border-teal-500/30">
              {hostelName.split(' ')[0]} {hostelName.split(' ')[1]} · Floor {floorNumber}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              ● Active Resident
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 font-mono">
            Room {roomNumber} — {roomType} Suite
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Official residential allotment with ergonomic workstation, biometric RFID lock, and high-speed campus LAN
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              if (onOpenFindMyRoom) {
                onOpenFindMyRoom();
              } else {
                onOpenMap();
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Compass className="w-4 h-4" />
            <span>Find My Room</span>
          </button>

          <button
            onClick={() => onReportIssue(roomNumber)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 text-xs font-semibold transition-colors"
          >
            <Wrench className="w-4 h-4" />
            <span>Report Issue</span>
          </button>

          <button
            onClick={() => setShowAllotmentSlip(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold transition-colors"
          >
            <FileText className="w-4 h-4 text-teal-400" />
            <span>View Allotment</span>
          </button>
        </div>
      </div>

      {/* 2. Personal Room Coordinates 4-Pillar Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Hostel</span>
          <div className="text-sm font-bold text-slate-100">{hostelName.split(' ')[0]} {hostelName.split(' ')[1]}</div>
          <div className="text-xs text-teal-400 mt-0.5">Aryabhata Block</div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Floor Level</span>
          <div className="text-sm font-bold text-slate-100 font-mono">Floor {floorNumber}</div>
          <div className="text-xs text-slate-400 mt-0.5">North Corridor Wing</div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Room Chamber</span>
          <div className="text-sm font-bold text-slate-100 font-mono">Room {roomNumber}</div>
          <div className="text-xs text-slate-400 mt-0.5">{roomType}</div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0f172a] border border-slate-800">
          <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Berth Allocation</span>
          <div className="text-sm font-bold text-emerald-400 font-mono">{myBedLabel.split(' ')[0]} {myBedLabel.split(' ')[1]}</div>
          <div className="text-xs text-slate-400 mt-0.5">Window Bay Side</div>
        </div>
      </div>

      {/* 3. Visual Bed Layout & Roommates Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual Bed Layout (Left 8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#0f172a] rounded-3xl p-6 border border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wider">
                  Visual Bed Configuration
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Assigned berths and physical positions inside Room {roomNumber}
                </p>
              </div>

              <button
                onClick={onOpenRoommateQuiz}
                className="flex items-center gap-1.5 text-xs text-teal-400 hover:underline font-semibold font-mono"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>Roommate Matcher</span>
              </button>
            </div>

            {/* Bed Layout Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Bed 1: You */}
              <div className="p-4 rounded-2xl border-2 border-teal-500/80 bg-teal-950/20 relative shadow-md">
                <span className="absolute top-3 right-3 text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-500 text-white font-bold uppercase">
                  You (Bed 1)
                </span>

                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={session.avatar}
                    alt={session.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-teal-500"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">
                      {session.name}
                    </h4>
                    <span className="text-[10px] text-teal-400 font-mono">
                      Roll: 23CS014 · CSE
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-300 space-y-1.5 border-t border-teal-900/60 pt-2.5 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Study Desk:</span>
                    <strong className="text-slate-200">Desk A1 (Window)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Wardrobe:</span>
                    <strong className="text-slate-200">Locker #14 (RFID)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <strong className="text-emerald-400">Resident Active</strong>
                  </div>
                </div>
              </div>

              {/* Bed 2: Roommate (Aditya Verma) */}
              <div className="p-4 rounded-2xl border border-slate-700 bg-slate-900/80 relative">
                <span className="absolute top-3 right-3 text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                  Bed 2
                </span>

                <div className="flex items-center gap-3 mb-3">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80"
                    alt="Aditya Verma"
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-700"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">
                      Aditya Verma
                    </h4>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Roll: 23CS022 · CSE
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-300 space-y-1.5 border-t border-slate-800 pt-2.5 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Study Desk:</span>
                    <strong className="text-slate-200">Desk A2 (Center)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Wardrobe:</span>
                    <strong className="text-slate-200">Locker #15 (RFID)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Match:</span>
                    <strong className="text-teal-400">96% Compatibility</strong>
                  </div>
                </div>
              </div>

              {/* Bed 3: Roommate (Rohan Kulkarni or Vacant / Allocated) */}
              <div className="p-4 rounded-2xl border border-slate-700 bg-slate-900/80 relative">
                <span className="absolute top-3 right-3 text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                  Bed 3
                </span>

                <div className="flex items-center gap-3 mb-3">
                  <img
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80"
                    alt="Rohan Kulkarni"
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-slate-700"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">
                      Rohan Kulkarni
                    </h4>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Roll: 23IT009 · IT
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-300 space-y-1.5 border-t border-slate-800 pt-2.5 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Study Desk:</span>
                    <strong className="text-slate-200">Desk A3 (Door)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Wardrobe:</span>
                    <strong className="text-slate-200">Locker #16 (RFID)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Match:</span>
                    <strong className="text-teal-400">92% Compatibility</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Room Facilities & Digital Amenities */}
          <div className="bg-[#0f172a] rounded-3xl p-6 border border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wider">
              Room Facilities & Digital Amenities
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-2.5">
                <Wind className="w-4 h-4 text-sky-400 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-100">Inverter AC</div>
                  <span className="text-[10px] text-emerald-400 font-mono">Operational</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-2.5">
                <Wifi className="w-4 h-4 text-teal-400 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-100">Gigabit LAN</div>
                  <span className="text-[10px] text-emerald-400 font-mono">1 Gbps Campus</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-100">Smart Lock</div>
                  <span className="text-[10px] text-emerald-400 font-mono">RFID Enabled</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-2.5">
                <Coffee className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-100">Study Ergonomics</div>
                  <span className="text-[10px] text-slate-400 font-mono">3x Herman Miller</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Room Status (Maintenance, Cleanliness) & Support Contacts */}
        <div className="lg:col-span-4 space-y-6">
          {/* Room Status Card */}
          <div className="bg-[#0f172a] rounded-3xl p-6 border border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wider">
              Room Health & Audit Status
            </h3>

            <div className="space-y-3 text-xs">
              {/* Cleanliness */}
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Housekeeping & Cleanliness:</span>
                  <span className="text-emerald-400 font-bold font-mono">CLEAN</span>
                </div>
                <div className="text-[11px] text-slate-300">{cleanlinessStatus}</div>
              </div>

              {/* Maintenance */}
              <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Maintenance Status:</span>
                  <span className={`font-bold font-mono ${roomIssues.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {roomIssues.length > 0 ? 'PENDING' : 'OPTIMAL'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300">{maintenanceStatus}</div>
              </div>
            </div>

            <button
              onClick={() => onReportIssue(roomNumber)}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 font-semibold text-xs border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Raise Ticket for Room {roomNumber}</span>
            </button>
          </div>

          {/* Warden & Caretaker Contacts */}
          <div className="bg-[#0f172a] rounded-3xl p-6 border border-slate-800 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wider">
              Residential Hall Caretakers
            </h3>

            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-1">
              <div className="text-slate-400 text-[10px] uppercase font-mono">Chief Warden</div>
              <div className="font-bold text-slate-100">Dr. Suresh Verma</div>
              <div className="text-slate-400 text-[11px] font-mono">Office: Admin Block Room 102</div>
              <a href="tel:9411200021" className="text-teal-400 font-mono text-[11px] inline-block font-semibold">
                +91 94112 00021
              </a>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-1">
              <div className="text-slate-400 text-[10px] uppercase font-mono">Floor 2 Floor Caretaker</div>
              <div className="font-bold text-slate-100">Mr. Ram Singh</div>
              <div className="text-slate-400 text-[11px] font-mono">Desk: Floor 2 Common Area</div>
              <a href="tel:9411200025" className="text-teal-400 font-mono text-[11px] inline-block font-semibold">
                +91 94112 00025
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Allotment Slip Modal */}
      {showAllotmentSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#0f172a] text-slate-100 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-400" />
                <h3 className="text-sm font-bold font-mono">Official Allotment Certificate</h3>
              </div>
              <button
                onClick={() => setShowAllotmentSlip(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Allotment ID:</span>
                <span className="text-teal-400 font-bold">ALT-2026-A203-B1</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Student Name:</span>
                <span className="text-slate-200">{session.name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Student Roll:</span>
                <span className="text-slate-200">23CS014</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Assigned Hall:</span>
                <span className="text-slate-200">{hostelName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span className="text-slate-400">Room & Berth:</span>
                <span className="text-emerald-400 font-bold">Room {roomNumber} · Bed 1</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tenure:</span>
                <span className="text-slate-200">Jul 2026 – May 2027</span>
              </div>
            </div>

            <button
              onClick={() => setShowAllotmentSlip(false)}
              className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold text-xs transition-colors"
            >
              Close Allotment Slip
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default MyRoomView;
