import React from 'react';
import { CheckCircle2, Clock, Wrench, ShieldCheck, FileText } from 'lucide-react';
import { ComplaintStatus, ComplaintTimelineItem } from '../types';

interface ComplaintTimelineProps {
  status: ComplaintStatus;
  timeline?: ComplaintTimelineItem[];
  date?: string;
  assignedTo?: string;
}

export const ComplaintTimeline: React.FC<ComplaintTimelineProps> = ({
  status,
  timeline,
  date,
  assignedTo,
}) => {
  const stages: { key: ComplaintStatus; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'SUBMITTED', label: 'Submitted', desc: 'Ticket logged by resident', icon: FileText },
    { key: 'UNDER REVIEW', label: 'Under Review', desc: 'Caretaker assessment', icon: Clock },
    { key: 'ASSIGNED', label: 'Assigned', desc: assignedTo ? `Assigned to ${assignedTo}` : 'Technician dispatched', icon: Wrench },
    { key: 'IN PROGRESS', label: 'In Progress', desc: 'Work underway at room', icon: Wrench },
    { key: 'RESOLVED', label: 'Resolved', desc: 'Inspection approved & closed', icon: CheckCircle2 },
  ];

  const getStageIndex = (st: ComplaintStatus) => {
    switch (st) {
      case 'SUBMITTED':
        return 0;
      case 'UNDER REVIEW':
        return 1;
      case 'ASSIGNED':
        return 2;
      case 'IN PROGRESS':
        return 3;
      case 'RESOLVED':
      case 'CLOSED':
        return 4;
      default:
        return 0;
    }
  };

  const currentIndex = getStageIndex(status);

  return (
    <div className="py-2">
      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center justify-between">
        <span>Grievance Resolution Lifecycle</span>
        <span className="text-[10px] font-mono text-teal-600 dark:text-teal-400 font-bold uppercase">
          Current: {status}
        </span>
      </div>

      <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
        {stages.map((stage, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = stage.icon;

          return (
            <div key={stage.key} className="relative flex items-start gap-3 text-xs">
              {/* Circle Marker */}
              <div
                className={`absolute -left-6 mt-0.5 flex items-center justify-center w-5 h-5 rounded-full border transition-all ${
                  isDone
                    ? 'bg-teal-500 border-teal-500 text-white'
                    : isCurrent
                    ? 'bg-white dark:bg-slate-900 border-teal-500 text-teal-600 ring-4 ring-teal-500/20'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span
                    className={`font-semibold ${
                      isCurrent
                        ? 'text-teal-600 dark:text-teal-400'
                        : isDone
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-400'
                    }`}
                  >
                    {stage.label}
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 font-medium">
                      Active Stage
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {stage.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default ComplaintTimeline;
