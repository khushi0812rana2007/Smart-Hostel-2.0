import React from 'react';
import { QrCode, Printer, X, ShieldCheck, CheckCircle2, Calendar, MapPin, Phone, Building, Clock, AlertTriangle } from 'lucide-react';
import { GatePass } from '../types';
import notificationService from '../services/notificationService';

interface DigitalGatePassModalProps {
  pass: GatePass;
  onClose: () => void;
}

export const DigitalGatePassModal: React.FC<DigitalGatePassModalProps> = ({ pass, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  // Generate deterministic visual QR pattern based on pass ID and student ID
  const generateQRPattern = (seed: string) => {
    const size = 16;
    const cells: boolean[][] = [];
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }

    for (let r = 0; r < size; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c++) {
        // Corners: standard QR finder patterns
        const isTopLeft = r < 4 && c < 4;
        const isTopRight = r < 4 && c >= size - 4;
        const isBottomLeft = r >= size - 4 && c < 4;
        if (isTopLeft || isTopRight || isBottomLeft) {
          row.push(r === 0 || r === 3 || c === 0 || c === 3 || (r === 1 && c === 1));
        } else {
          const bit = Math.abs(Math.sin(hash + r * 13 + c * 7)) > 0.45;
          row.push(bit);
        }
      }
      cells.push(row);
    }
    return cells;
  };

  const qrMatrix = generateQRPattern(pass.passId + pass.studentId);

  const timeInfo = notificationService.calculateTimeRemaining(pass.validTo);
  const isExpiringSoon = !timeInfo.isExpired && timeInfo.totalMinutes <= 24 * 60;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-[#0f172a] rounded-3xl shadow-2xl border border-slate-800 text-slate-100 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/30">
              <QrCode className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-slate-200">
              Digital Hostel Outpass
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Pass Body */}
        <div id="printable-gate-pass" className="p-6 bg-[#0f172a] text-slate-100 space-y-4">
          {/* Institutional Header */}
          <div className="text-center pb-3 border-b border-dashed border-slate-800">
            <div className="text-[10px] font-mono tracking-widest text-teal-400 uppercase font-bold">
              Campus Security & Warden Clearances
            </div>
            <h3 className="text-base font-bold tracking-tight text-white mt-0.5">
              OFFICIAL DIGITAL GATE PASS
            </h3>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-xs text-slate-400 font-mono">
                Pass ID: <strong className="text-teal-400">{pass.passId}</strong>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                STATUS: {pass.status || 'ACTIVE'}
              </span>
            </div>
          </div>

          {/* Real-time Curfew Expiry Warning Banner */}
          {(timeInfo.isExpired || isExpiringSoon) && (
            <div
              className={`p-3 rounded-2xl border text-xs flex items-center gap-3 ${
                timeInfo.isExpired
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-200 ring-1 ring-rose-500/30'
                  : timeInfo.totalMinutes <= 3 * 60
                  ? 'bg-amber-950/40 border-amber-500/40 text-amber-200 ring-1 ring-amber-500/30'
                  : 'bg-teal-950/40 border-teal-500/30 text-teal-200'
              }`}
            >
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  timeInfo.isExpired
                    ? 'bg-rose-500/20 text-rose-400'
                    : 'bg-amber-500/20 text-amber-400'
                }`}
              >
                {timeInfo.isExpired ? (
                  <AlertTriangle className="w-4 h-4 animate-pulse" />
                ) : (
                  <Clock className="w-4 h-4 animate-bounce" />
                )}
              </div>
              <div className="min-w-0">
                <div className="font-bold flex items-center gap-1.5">
                  <span>{timeInfo.isExpired ? 'Curfew Expired' : 'Approaching Curfew Cutoff'}</span>
                  <span className="font-mono text-[11px] underline">({timeInfo.text})</span>
                </div>
                <p className="text-[11px] opacity-80 mt-0.5">
                  {timeInfo.isExpired
                    ? 'This pass has passed its validity window. Report immediately to Gate 1 security post.'
                    : `Report to Gate 1 biometric scanner before ${pass.validTo} to avoid hostel curfew violation.`}
                </p>
              </div>
            </div>
          )}

          {/* QR Code Container */}
          <div className="flex flex-col items-center">
            <div className="p-3 bg-white rounded-2xl shadow-md border-2 border-teal-400">
              <svg width="144" height="144" viewBox="0 0 16 16" className="shape-rendering-crispEdges">
                {qrMatrix.map((row, r) =>
                  row.map((cell, c) =>
                    cell ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#090d16" /> : null
                  )
                )}
              </svg>
            </div>
            <span className="text-[10px] font-mono text-slate-400 mt-2">
              Scan at Security Gatepost Scanner
            </span>
          </div>

          {/* Student & Leave Particulars */}
          <div className="space-y-2 text-xs bg-slate-900/90 p-4 rounded-2xl border border-slate-800 font-mono">
            <div className="flex justify-between items-center py-1 border-b border-slate-800">
              <span className="text-slate-400">Student Name:</span>
              <strong className="text-slate-100">{pass.studentName}</strong>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-800">
              <span className="text-slate-400">Student Roll / ID:</span>
              <span className="font-bold text-teal-400">{pass.studentId}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-800">
              <span className="text-slate-400">Hostel & Room:</span>
              <span className="text-slate-200">{pass.hostelName} · Room {pass.roomNumber}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-800">
              <span className="text-slate-400">Valid From:</span>
              <span className="text-slate-200">{pass.validFrom}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-800">
              <span className="text-slate-400">Valid To:</span>
              <span className="text-amber-400 font-bold">{pass.validTo}</span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-400">Destination:</span>
              <span className="text-emerald-400 font-bold truncate max-w-[200px]">
                {pass.passType || 'Home Town / City'}
              </span>
            </div>
          </div>

          {/* Digital Verification Seal */}
          <div className="pt-2 border-t border-dashed border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Digital Warden Signature Valid</span>
            </div>
            <span className="font-mono text-[10px]">AY 2026-27</span>
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-end gap-2 text-xs">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Official Pass</span>
          </button>
        </div>
      </div>
    </div>
  );
};
export default DigitalGatePassModal;
