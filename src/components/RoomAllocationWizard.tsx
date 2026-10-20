import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  BedDouble,
  Layers,
  Sparkles,
  Building,
  Check,
  AlertCircle,
  X,
  Compass,
  ArrowRight
} from 'lucide-react';
import { Student, Room, Hostel } from '../types';

interface RoomAllocationWizardProps {
  students: Student[];
  rooms: Room[];
  hostels: Hostel[];
  onConfirmAllocation: (studentId: string, roomId: string, bedNumber: number) => void;
  onCancel?: () => void;
}

export const RoomAllocationWizard: React.FC<RoomAllocationWizardProps> = ({
  students,
  rooms,
  hostels,
  onConfirmAllocation,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: Student
  const [studentSearch, setStudentSearch] = useState<string>('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Step 2: Hostel
  const [selectedHostelId, setSelectedHostelId] = useState<string>('HOSTEL_A');

  // Step 3: Floor
  const [selectedFloor, setSelectedFloor] = useState<number>(2);

  // Step 4: Room
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  // Step 5: Bed
  const [selectedBedNumber, setSelectedBedNumber] = useState<number | null>(null);

  // Step 1: Filtered Students
  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        const matchesQuery =
          s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
          s.studentId.toLowerCase().includes(studentSearch.toLowerCase()) ||
          s.course.toLowerCase().includes(studentSearch.toLowerCase());
        return matchesQuery;
      })
      .slice(0, 8);
  }, [students, studentSearch]);

  // Step 4: Available Rooms on selected hostel & floor
  const availableRoomsOnFloor = useMemo(() => {
    return rooms.filter((r) => {
      const matchHostel = r.hostelId === selectedHostelId;
      const matchFloor = r.floor === selectedFloor;
      const hasSpace = r.currentOccupancy < r.capacity && r.status !== 'Maintenance';
      return matchHostel && matchFloor && hasSpace;
    });
  }, [rooms, selectedHostelId, selectedFloor]);

  // Selected Room Object
  const selectedRoom = rooms.find((r) => r.roomId === selectedRoomId);

  // Occupants in selected room
  const occupantsInSelectedRoom = useMemo(() => {
    if (!selectedRoom) return [];
    return students.filter(
      (s) => s.roomNumber === selectedRoom.roomNumber && s.hostelId === selectedHostelId
    );
  }, [students, selectedRoom, selectedHostelId]);

  const handleNext = () => {
    if (currentStep === 1 && !selectedStudent) return;
    if (currentStep === 2 && !selectedHostelId) return;
    if (currentStep === 4 && !selectedRoomId) return;
    if (currentStep === 5 && !selectedBedNumber) return;
    setCurrentStep((s) => Math.min(s + 1, 5));
  };

  const handlePrev = () => {
    setCurrentStep((s) => Math.max(s - 1, 1));
  };

  const handleFinish = () => {
    if (selectedStudent && selectedRoomId && selectedBedNumber) {
      onConfirmAllocation(selectedStudent.studentId, selectedRoomId, selectedBedNumber);
    }
  };

  const stepLabels = [
    '1. Select Student',
    '2. Select Hostel',
    '3. Select Floor',
    '4. Select Room',
    '5. Select Bed',
  ];

  return (
    <div className="bg-[#0f172a] rounded-3xl border border-slate-800 shadow-2xl p-6 max-w-4xl mx-auto space-y-6 text-slate-100 animate-in fade-in duration-200">
      {/* Header & Step Tracker */}
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <span className="text-xs font-mono font-bold text-teal-400 uppercase tracking-wider">
              Smart Allocation Engine · 5-Step Guided Workflow
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Hostel Berth Allocation
            </h3>
          </div>
          {onCancel && (
            <button
              onClick={onCancel}
              className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* 5-Step Progress Indicators */}
        <div className="grid grid-cols-5 gap-2 mt-4 text-xs font-mono">
          {stepLabels.map((label, idx) => {
            const stepNum = idx + 1;
            const isActive = currentStep === stepNum;
            const isCompleted = currentStep > stepNum;

            return (
              <div
                key={stepNum}
                className={`p-2 rounded-xl text-center border transition-all truncate ${
                  isActive
                    ? 'bg-teal-500 text-white border-teal-500 shadow-xs font-bold'
                    : isCompleted
                    ? 'bg-teal-950/40 text-teal-400 border-teal-800 font-semibold'
                    : 'bg-slate-900/60 text-slate-500 border-slate-800'
                }`}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Select Student */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
              Step 1: Choose Resident Student
            </h4>
            <span className="text-xs text-slate-400">
              Select student awaiting accommodation allotment
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search student by name, roll number, or department..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-700 bg-slate-900 text-slate-100 outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
            {filteredStudents.map((st) => {
              const isSelected = selectedStudent?.studentId === st.studentId;
              return (
                <div
                  key={st.studentId}
                  onClick={() => setSelectedStudent(st)}
                  className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-teal-950/40 border-teal-500 ring-2 ring-teal-500/40'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={st.photo}
                      alt={st.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-100 truncate">
                        {st.name}
                      </div>
                      <div className="text-[11px] text-teal-400 font-mono">
                        {st.studentId} · Sem {st.semester}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {st.course}
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: Select Hostel */}
      {currentStep === 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
              Step 2: Select Residential Hostel Block
            </h4>
            <span className="text-xs text-slate-400">
              Allocating for: <strong className="text-teal-400">{selectedStudent?.name}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {hostels.map((h) => {
              const isSelected = selectedHostelId === h.id;
              const hRooms = rooms.filter((r) => r.hostelId === h.id);
              const totalBeds = hRooms.reduce((acc, r) => acc + r.capacity, 0);
              const occBeds = hRooms.reduce((acc, r) => acc + r.currentOccupancy, 0);
              const freeBeds = totalBeds - occBeds;

              return (
                <div
                  key={h.id}
                  onClick={() => setSelectedHostelId(h.id)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-teal-950/40 border-teal-500 ring-2 ring-teal-500/40'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-slate-100">{h.name}</span>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-teal-400" />}
                  </div>
                  <div className="text-xs text-slate-400">
                    Warden: {h.wardenName}
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">{h.totalFloors} Floors ({hRooms.length} Rooms)</span>
                    <span className="text-emerald-400 font-bold">{freeBeds} Berths Free</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 3: Select Floor */}
      {currentStep === 3 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
              Step 3: Select Floor Level
            </h4>
            <span className="text-xs text-slate-400">
              Hostel: <strong className="text-teal-400">{hostels.find((h) => h.id === selectedHostelId)?.name || selectedHostelId}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { level: 0, label: 'Ground Floor' },
              { level: 1, label: 'First Floor' },
              { level: 2, label: 'Second Floor' },
              { level: 3, label: 'Third Floor' },
            ].map((f) => {
              const isSelected = selectedFloor === f.level;
              const fRooms = rooms.filter(
                (r) => r.hostelId === selectedHostelId && r.floor === f.level
              );
              const firstRoom = fRooms[0]?.roomNumber;
              const lastRoom = fRooms[fRooms.length - 1]?.roomNumber;
              const tag = firstRoom && lastRoom ? `Rooms ${firstRoom} - ${lastRoom}` : `${fRooms.length} Rooms`;
              const freeRooms = fRooms.filter(
                (r) => r.currentOccupancy < r.capacity && r.status !== 'Maintenance'
              ).length;

              return (
                <div
                  key={f.level}
                  onClick={() => setSelectedFloor(f.level)}
                  className={`p-4 rounded-2xl border cursor-pointer text-center transition-all ${
                    isSelected
                      ? 'bg-teal-950/40 border-teal-500 ring-2 ring-teal-500/40'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="text-sm font-bold text-slate-100 font-mono">
                    {f.label}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{tag}</div>
                  <div className="text-[11px] font-mono text-emerald-400 font-semibold mt-2">
                    {freeRooms} {freeRooms === 1 ? 'room free' : 'rooms free'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 4: Select Available Room */}
      {currentStep === 4 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
              Step 4: Select Available Room
            </h4>
            <span className="text-xs text-slate-400">
              Floor {selectedFloor} · {availableRoomsOnFloor.length} rooms with vacancies
            </span>
          </div>

          {availableRoomsOnFloor.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {availableRoomsOnFloor.map((r) => {
                const isSelected = selectedRoomId === r.roomId;
                const freeBeds = r.capacity - r.currentOccupancy;

                return (
                  <div
                    key={r.roomId}
                    onClick={() => {
                      setSelectedRoomId(r.roomId);
                      setSelectedBedNumber(null);
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all text-left ${
                      isSelected
                        ? 'bg-teal-950/40 border-teal-500 ring-2 ring-teal-500/40'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono font-bold text-sm text-slate-100">
                        Room {r.roomNumber}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-teal-400" />}
                    </div>
                    <div className="text-xs text-slate-400">{r.roomType} Sharing</div>
                    <div className="mt-2 text-[11px] font-mono font-bold text-emerald-400">
                      {freeBeds} of {r.capacity} Berths Free
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      Wing: {r.wing}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400 bg-slate-900 rounded-2xl border border-slate-800">
              No available vacant rooms found on this floor. Please select another floor level.
            </div>
          )}
        </div>
      )}

      {/* STEP 5: Select Available Bed & Confirmation */}
      {currentStep === 5 && selectedRoom && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
              Step 5: Select Available Bed in Room {selectedRoom.roomNumber}
            </h4>
            <span className="text-xs text-slate-400">
              Click a vacant berth to assign
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {Array.from({ length: selectedRoom.capacity }).map((_, bIdx) => {
              const bedNum = bIdx + 1;
              const occupant = occupantsInSelectedRoom.find((o) => o.bedNumber === bedNum);
              const isOccupied = !!occupant;
              const isSelected = selectedBedNumber === bedNum;

              return (
                <div
                  key={bedNum}
                  onClick={() => {
                    if (!isOccupied) setSelectedBedNumber(bedNum);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    isOccupied
                      ? 'bg-slate-900/40 border-slate-800 opacity-60 cursor-not-allowed'
                      : isSelected
                      ? 'bg-teal-950/40 border-teal-500 ring-2 ring-teal-500/40 cursor-pointer'
                      : 'bg-slate-900 border-slate-800 hover:border-teal-500/40 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono font-bold text-sm text-slate-100">
                      Bed {bedNum}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        isOccupied
                          ? 'bg-slate-800 text-slate-400'
                          : isSelected
                          ? 'bg-teal-500 text-white'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      {isOccupied ? 'Occupied' : isSelected ? 'Selected' : 'Available'}
                    </span>
                  </div>

                  {occupant ? (
                    <div className="text-xs text-slate-400">
                      Assigned to: <strong className="text-slate-300">{occupant.name}</strong>
                    </div>
                  ) : (
                    <div className="text-xs text-emerald-400">
                      Ready for immediate occupancy
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Allotment Summary Slip Preview */}
          {selectedStudent && selectedRoom && selectedBedNumber && (
            <div className="p-4 rounded-2xl bg-teal-950/30 border border-teal-500/40 text-xs font-mono space-y-1.5 animate-in fade-in">
              <div className="text-teal-400 font-bold uppercase tracking-wider text-[11px] mb-1">
                ✓ Ready to Issue Official Allotment Order
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Resident Student:</span>
                <span className="font-bold text-white">{selectedStudent.name} ({selectedStudent.studentId})</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Allotment Coordinates:</span>
                <span className="font-bold text-teal-300">
                  {hostels.find((h) => h.id === selectedHostelId)?.name || selectedHostelId} · Floor {selectedFloor} · Room {selectedRoom.roomNumber} · Bed {selectedBedNumber}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Navigation Buttons Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs">
        {currentStep > 1 ? (
          <button
            onClick={handlePrev}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          {currentStep < 5 ? (
            <button
              onClick={handleNext}
              disabled={
                (currentStep === 1 && !selectedStudent) ||
                (currentStep === 4 && !selectedRoomId)
              }
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 disabled:opacity-50 text-white font-semibold shadow-xs transition-colors"
            >
              <span>Next Step</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              disabled={!selectedBedNumber}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold shadow-xs transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>Confirm & Allocate Bed</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
export default RoomAllocationWizard;
