import React from 'react';
import {
  Compass,
  Building,
  ArrowRight,
  MapPin,
  BedDouble,
  Navigation,
  CheckCircle2,
  X,
  Footprints,
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { UserSession } from '../types';

interface FindMyRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: UserSession;
  onHighlightOnMap: (roomNumber: string, floor: number, hostelId: string) => void;
}

export const FindMyRoomModal: React.FC<FindMyRoomModalProps> = ({
  isOpen,
  onClose,
  session,
  onHighlightOnMap,
}) => {
  if (!isOpen) return null;

  const roomNumber = '203';
  const hostelName = 'Hostel A (Aryabhata Hall of Residence)';
  const hostelId = 'HOSTEL_A';
  const floorNumber = 2;
  const bedName = 'Bed B1';

  const routeSteps = [
    {
      step: 1,
      title: 'Hostel Main Entrance',
      desc: 'Enter via Aryabhata Hall Security Checkpoint (Gate 1)',
      icon: Building,
      detail: 'RFID biometric turnstiles at Ground Floor lobby',
    },
    {
      step: 2,
      title: 'Central Staircase / Elevators',
      desc: 'Take Elevator Lift 2 or North Staircase to Level 2',
      icon: Navigation,
      detail: 'Located 15 meters straight from main lobby entrance',
    },
    {
      step: 3,
      title: '2nd Floor North Wing',
      desc: 'Turn right into North Corridor toward Central Court',
      icon: Footprints,
      detail: 'Follow wall signage: Rooms 201 - 206',
    },
    {
      step: 4,
      title: 'Room 203 (Triple Sharing)',
      desc: 'Smart RFID Door Lock on left-hand corridor wall',
      icon: MapPin,
      detail: 'Next to Central Common Area & RO Water Station',
    },
    {
      step: 5,
      title: 'Assigned Berth: Bed B1',
      desc: 'Window-side bed with study desk and RFID locker #14',
      icon: BedDouble,
      detail: 'Pre-inspected & sanitised for AY 2026-27',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[#0f172a] text-slate-100 rounded-3xl border border-slate-800 shadow-2xl max-w-xl w-full p-6 space-y-5 animate-in zoom-in-95 duration-200 relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
              <Compass className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide font-mono">
                Find My Room — Indoor Wayfinder
              </h2>
              <p className="text-xs text-slate-400">
                Turn-by-turn indoor route from campus entrance to your bed
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Student Room Assignment Summary Badge */}
        <div className="grid grid-cols-4 gap-2.5 p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-center font-mono relative z-10">
          <div className="p-1.5">
            <span className="text-[10px] text-slate-400 block uppercase">Building</span>
            <span className="text-xs font-bold text-teal-400">Hostel A</span>
          </div>
          <div className="p-1.5 border-l border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Floor</span>
            <span className="text-xs font-bold text-slate-100">Floor 2</span>
          </div>
          <div className="p-1.5 border-l border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Room</span>
            <span className="text-xs font-bold text-slate-100">Room {roomNumber}</span>
          </div>
          <div className="p-1.5 border-l border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Berth</span>
            <span className="text-xs font-bold text-emerald-400">{bedName}</span>
          </div>
        </div>

        {/* 2. Visual Campus Route Timeline */}
        <div className="space-y-3 relative z-10 py-1">
          <div className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">
            Indoor Navigation Route
          </div>

          <div className="space-y-3">
            {routeSteps.map((step, idx) => {
              const StepIcon = step.icon;
              const isLast = idx === routeSteps.length - 1;

              return (
                <div key={step.step} className="flex items-start gap-3 relative group">
                  {/* Vertical connecting line */}
                  {!isLast && (
                    <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-slate-800 group-hover:bg-teal-500/40 transition-colors" />
                  )}

                  {/* Icon circle */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border z-10 ${
                      isLast
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                        : 'bg-slate-900 text-teal-400 border-slate-700'
                    }`}
                  >
                    <StepIcon className="w-4 h-4" />
                  </div>

                  {/* Description */}
                  <div className="flex-1 pb-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">
                        {step.title}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        Step {step.step} of 5
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">{step.desc}</p>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                      {step.detail}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800 relative z-10">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
          >
            Close
          </button>

          <button
            onClick={() => {
              onHighlightOnMap(roomNumber, floorNumber, hostelId);
              onClose();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Highlight on 2D Map</span>
          </button>
        </div>
      </div>
    </div>
  );
};
export default FindMyRoomModal;
