import React, { useState } from 'react';
import {
  X,
  AlertCircle,
  Zap,
  Droplets,
  Sparkles,
  Wifi,
  DoorOpen,
  Utensils,
  Wrench,
  Armchair,
  UploadCloud,
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-react';
import { ComplaintCategory, ComplaintPriority } from '../types';

interface ComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (complaint: {
    roomNumber: string;
    title: string;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    description: string;
    imageAttached?: string;
  }) => void;
  defaultRoomNumber?: string;
}

export const ComplaintModal: React.FC<ComplaintModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  defaultRoomNumber = '203',
}) => {
  const [roomNumber, setRoomNumber] = useState(defaultRoomNumber);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Electrical');
  const [priority, setPriority] = useState<ComplaintPriority>('Medium');
  const [description, setDescription] = useState('');
  const [imageAttached, setImageAttached] = useState<string | null>(null);

  if (!isOpen) return null;

  const categories: { key: ComplaintCategory; label: string; icon: string; desc: string }[] = [
    { key: 'Electrical', label: 'Electrical', icon: '🔌', desc: 'Lights, fans, sockets' },
    { key: 'Plumbing', label: 'Plumbing', icon: '🚿', desc: 'Taps, leakage, washroom' },
    { key: 'Cleaning', label: 'Cleaning', icon: '🧹', desc: 'Housekeeping, waste' },
    { key: 'Furniture', label: 'Furniture', icon: '🪑', desc: 'Bed, desk, wardrobe' },
    { key: 'Internet', label: 'Internet', icon: '📶', desc: 'Wi-Fi, LAN, router' },
    { key: 'Room', label: 'Room Lock', icon: '🚪', desc: 'Doors, RFID, windows' },
    { key: 'Mess', label: 'Mess / Dining', icon: '🍽️', desc: 'Dining hall, food issue' },
    { key: 'Other', label: 'Other Issue', icon: '🔧', desc: 'General campus grievance' },
  ];

  const priorities: { key: ComplaintPriority; label: string; color: string }[] = [
    { key: 'Low', label: 'Low', color: 'border-slate-700 text-slate-300' },
    { key: 'Medium', label: 'Medium', color: 'border-sky-500/40 text-sky-400 bg-sky-950/20' },
    { key: 'High', label: 'High', color: 'border-amber-500/50 text-amber-400 bg-amber-950/20' },
    { key: 'Urgent', label: 'Emergency', color: 'border-rose-500/60 text-rose-400 bg-rose-950/30' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !roomNumber.trim()) return;

    onSubmit({
      roomNumber,
      title,
      category,
      priority,
      description,
      imageAttached: imageAttached || undefined,
    });
  };

  const handleSimulateAttach = () => {
    setImageAttached('https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300&auto=format&fit=crop&q=80');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-[#0f172a] rounded-3xl shadow-2xl border border-slate-800 text-slate-100 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <AlertCircle className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-white font-mono">
                Raise Maintenance Ticket
              </h3>
              <p className="text-xs text-slate-400">
                Log a maintenance issue with visual category selection and live 5-stage tracking
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* 1. VISUAL CATEGORY SELECTION CARDS */}
          <div>
            <label className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Select Issue Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {categories.map((cat) => {
                const isSelected = category === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setCategory(cat.key)}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-teal-950/50 border-teal-500 ring-2 ring-teal-500/40 shadow-sm'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xl">{cat.icon}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-teal-400" />}
                    </div>
                    <div>
                      <div className="font-bold text-slate-100 text-xs">{cat.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{cat.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Room & Priority Coordinates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Room Number
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g. 203"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 outline-none focus:ring-1 focus:ring-teal-500 font-mono"
                required
              />
              <span className="text-[10px] text-teal-400/80 font-mono mt-1 block">
                Auto-filled from your residential allotment
              </span>
            </div>

            <div>
              <label className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Urgency Level
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {priorities.map((p) => {
                  const isSelected = priority === p.key;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setPriority(p.key)}
                      className={`py-2 px-1 text-center rounded-xl border text-[11px] font-semibold transition-all ${
                        isSelected
                          ? `${p.color} ring-1 font-bold shadow-xs`
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Issue Title */}
          <div>
            <label className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
              Issue Title / Subject
            </label>
            <input
              type="text"
              placeholder="e.g. Ceiling fan regulator sparking or bathroom tap continuous leak"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 outline-none focus:ring-1 focus:ring-teal-500 text-xs"
              required
            />
          </div>

          {/* 4. Description */}
          <div>
            <label className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
              Detailed Description
            </label>
            <textarea
              rows={3}
              placeholder="Explain the specific location in the room, when it started, and any symptoms..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 outline-none focus:ring-1 focus:ring-teal-500 text-xs leading-relaxed"
              required
            />
          </div>

          {/* 5. Optional Image Attachment */}
          <div>
            <label className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
              Attach Photo / Proof (Optional)
            </label>
            {imageAttached ? (
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-900 border border-teal-500/40">
                <div className="flex items-center gap-3">
                  <img
                    src={imageAttached}
                    alt="Attached preview"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                  />
                  <div>
                    <span className="text-slate-200 font-semibold text-xs block">
                      maintenance_proof_photo.jpg
                    </span>
                    <span className="text-[10px] text-teal-400 font-mono">
                      Image attached successfully
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setImageAttached(null)}
                  className="text-xs text-rose-400 hover:underline font-mono"
                >
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSimulateAttach}
                className="w-full py-3 px-4 rounded-2xl border border-dashed border-slate-700 hover:border-teal-500/50 bg-slate-900/50 flex items-center justify-center gap-2 text-slate-400 hover:text-teal-300 transition-colors"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Click to attach photo from device camera or storage</span>
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-bold shadow-xs transition-colors"
            >
              Submit Maintenance Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default ComplaintModal;
