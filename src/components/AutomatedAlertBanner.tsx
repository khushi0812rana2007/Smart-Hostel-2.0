import React from 'react';
import {
  AlertTriangle,
  Clock,
  CreditCard,
  QrCode,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { StudentNotification, FeePayment, GatePass } from '../types';

interface AutomatedAlertBannerProps {
  notifications: StudentNotification[];
  onPayFee?: (feeId: string) => void;
  onViewGatePass?: () => void;
  onNavigate: (tab: string) => void;
  onDismiss?: (notificationId: string) => void;
}

export const AutomatedAlertBanner: React.FC<AutomatedAlertBannerProps> = ({
  notifications,
  onPayFee,
  onViewGatePass,
  onNavigate,
  onDismiss,
}) => {
  // Extract high-priority active automated alerts
  const urgentFeeAlert = notifications.find(
    (n) => (n.type === 'FEE_OVERDUE' || n.type === 'FEE_DUE') && !n.isRead
  ) || notifications.find(
    (n) => n.type === 'FEE_OVERDUE' || n.type === 'FEE_DUE'
  );

  const urgentPassAlert = notifications.find(
    (n) => (n.type === 'GATE_PASS_EXPIRING' || n.type === 'GATE_PASS_EXPIRED') && !n.isRead
  ) || notifications.find(
    (n) => n.type === 'GATE_PASS_EXPIRING' || n.type === 'GATE_PASS_EXPIRED'
  );

  if (!urgentFeeAlert && !urgentPassAlert) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* 1. URGENT GATE PASS EXPIRY ALERT BANNER */}
      {urgentPassAlert && (
        <div
          className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 shadow-lg transition-all animate-in fade-in slide-in-from-top-2 duration-200 ${
            urgentPassAlert.type === 'GATE_PASS_EXPIRED'
              ? 'bg-rose-950/40 border-rose-500/50 text-rose-100 ring-1 ring-rose-500/30'
              : urgentPassAlert.severity === 'urgent'
              ? 'bg-amber-950/40 border-amber-500/50 text-amber-100 ring-1 ring-amber-500/30'
              : 'bg-teal-950/40 border-teal-500/40 text-teal-100'
          }`}
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -right-12 -top-12 w-40 h-40 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl mt-0.5 shrink-0 ${
                  urgentPassAlert.type === 'GATE_PASS_EXPIRED'
                    ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40'
                    : 'bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/40'
                }`}
              >
                {urgentPassAlert.type === 'GATE_PASS_EXPIRED' ? (
                  <ShieldAlert className="w-5 h-5 animate-pulse" />
                ) : (
                  <Clock className="w-5 h-5 animate-bounce" />
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-black/40 text-amber-300 border border-amber-500/30">
                    Automated Curfew Alert
                  </span>
                  <span className="text-[11px] text-slate-300 font-mono">
                    {urgentPassAlert.dueDateOrExpiry}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  {urgentPassAlert.title}
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  {urgentPassAlert.message}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
              {onViewGatePass && (
                <button
                  onClick={onViewGatePass}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md transition-all active:scale-95"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Show Pass QR</span>
                </button>
              )}
              <button
                onClick={() => onNavigate('leave')}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/10 transition-colors"
              >
                <span>Gate Log</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. URGENT ROOM FEE DUE ALERT BANNER */}
      {urgentFeeAlert && (
        <div
          className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 shadow-lg transition-all animate-in fade-in slide-in-from-top-2 duration-200 ${
            urgentFeeAlert.type === 'FEE_OVERDUE'
              ? 'bg-rose-950/40 border-rose-500/50 text-rose-100 ring-1 ring-rose-500/30'
              : urgentFeeAlert.severity === 'urgent'
              ? 'bg-gradient-to-r from-amber-950/50 to-slate-900 border-amber-500/40 text-amber-100 ring-1 ring-amber-500/30'
              : 'bg-slate-900 border-teal-500/30 text-slate-100'
          }`}
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl mt-0.5 shrink-0 ${
                  urgentFeeAlert.type === 'FEE_OVERDUE'
                    ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40'
                    : 'bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/40'
                }`}
              >
                {urgentFeeAlert.type === 'FEE_OVERDUE' ? (
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                ) : (
                  <CreditCard className="w-5 h-5" />
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                      urgentFeeAlert.type === 'FEE_OVERDUE'
                        ? 'bg-rose-500/30 text-rose-200 border-rose-500/40'
                        : 'bg-amber-500/30 text-amber-200 border-amber-500/40'
                    }`}
                  >
                    {urgentFeeAlert.type === 'FEE_OVERDUE' ? 'Fee Overdue' : 'Automated Fee Reminder'}
                  </span>
                  {urgentFeeAlert.dueDateOrExpiry && (
                    <span className="text-[11px] text-slate-300 font-mono">
                      Due: {urgentFeeAlert.dueDateOrExpiry}
                    </span>
                  )}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  {urgentFeeAlert.title}
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  {urgentFeeAlert.message}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
              {urgentFeeAlert.relatedId && onPayFee ? (
                <button
                  onClick={() => onPayFee(urgentFeeAlert.relatedId!)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white text-xs font-bold shadow-md transition-all active:scale-95"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>{urgentFeeAlert.actionLabel || 'Pay Fee Now'}</span>
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('fees')}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold shadow-md transition-all"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>View & Pay Fees</span>
                </button>
              )}
              <button
                onClick={() => onNavigate('fees')}
                className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/10 transition-colors"
              >
                <span>Ledger</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
