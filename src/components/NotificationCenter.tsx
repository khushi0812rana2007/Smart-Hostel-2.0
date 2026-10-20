import React, { useState } from 'react';
import {
  Bell,
  X,
  Check,
  CheckCheck,
  CreditCard,
  Clock,
  AlertTriangle,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  QrCode,
  Sparkles,
  Filter,
} from 'lucide-react';
import { StudentNotification, FeePayment, GatePass } from '../types';
import notificationService from '../services/notificationService';

interface NotificationCenterProps {
  studentId: string;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string) => void;
  onPayFee?: (feeId: string) => void;
  onViewGatePass?: (passId?: string) => void;
  notifications: StudentNotification[];
  onRefresh: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  studentId,
  isOpen,
  onClose,
  onNavigate,
  onPayFee,
  onViewGatePass,
  notifications,
  onRefresh,
}) => {
  const [filter, setFilter] = useState<'all' | 'fees' | 'passes' | 'unread'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!isOpen) return null;

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    notificationService.checkAutomatedAlerts(studentId);
    onRefresh();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'fees') return n.type === 'FEE_DUE' || n.type === 'FEE_OVERDUE';
    if (filter === 'passes') return n.type === 'GATE_PASS_EXPIRING' || n.type === 'GATE_PASS_EXPIRED';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const feeCount = notifications.filter((n) => n.type === 'FEE_DUE' || n.type === 'FEE_OVERDUE').length;
  const passCount = notifications.filter((n) => n.type === 'GATE_PASS_EXPIRING' || n.type === 'GATE_PASS_EXPIRED').length;

  const handleMarkAllRead = () => {
    notificationService.markAllAsRead(studentId);
    onRefresh();
  };

  const handleMarkRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    notificationService.markAsRead(id);
    onRefresh();
  };

  const handleDismiss = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    notificationService.dismissNotification(id);
    onRefresh();
  };

  return (
    <div className="absolute right-0 mt-2 w-84 sm:w-[440px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 py-3.5 z-50 animate-in fade-in zoom-in-95 duration-150 text-slate-800 dark:text-slate-100 flex flex-col max-h-[85vh]">
      {/* 1. Header Bar */}
      <div className="flex items-center justify-between px-4 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Automated Alerts & Notifications
              </span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold">
                  {unreadCount}
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400 font-mono">
              Real-time monitoring: Fee dues & Curfew pass
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="p-1.5 text-slate-400 hover:text-teal-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Scan & check alerts now"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-teal-500' : ''}`} />
          </button>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="p-1.5 text-slate-400 hover:text-teal-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Mark all as read"
            >
              <CheckCheck className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Filter Pills */}
      <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80 overflow-x-auto text-xs">
        <button
          onClick={() => setFilter('all')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors text-[11px] ${
            filter === 'all'
              ? 'bg-teal-500 text-white font-semibold'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('fees')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors text-[11px] flex items-center gap-1 ${
            filter === 'fees'
              ? 'bg-amber-600 text-white font-semibold'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <span>Fees</span>
          {feeCount > 0 && <span className="text-[10px] font-mono">({feeCount})</span>}
        </button>
        <button
          onClick={() => setFilter('passes')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors text-[11px] flex items-center gap-1 ${
            filter === 'passes'
              ? 'bg-emerald-600 text-white font-semibold'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          <span>Gate Pass</span>
          {passCount > 0 && <span className="text-[10px] font-mono">({passCount})</span>}
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors text-[11px] ${
            filter === 'unread'
              ? 'bg-rose-600 text-white font-semibold'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* 3. Notifications List */}
      <div className="overflow-y-auto px-3 py-2 space-y-2.5 divide-y divide-slate-100 dark:divide-slate-800/40 max-h-[60vh]">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-8 px-4 text-slate-400 dark:text-slate-500 space-y-2">
            <div className="w-10 h-10 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-teal-400">
              <Check className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              All caught up!
            </p>
            <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
              Zero pending room fee deadlines or gate pass curfew warnings right now.
            </p>
          </div>
        ) : (
          filteredNotifications.map((notif) => {
            const isFeeAlert = notif.type === 'FEE_DUE' || notif.type === 'FEE_OVERDUE';
            const isPassAlert = notif.type === 'GATE_PASS_EXPIRING' || notif.type === 'GATE_PASS_EXPIRED';

            return (
              <div
                key={notif.id}
                className={`pt-2.5 first:pt-0 rounded-xl p-3 transition-all relative ${
                  !notif.isRead
                    ? notif.severity === 'urgent'
                      ? 'bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50'
                      : 'bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50'
                    : 'bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div
                    className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                      notif.type === 'FEE_OVERDUE'
                        ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400'
                        : notif.type === 'FEE_DUE'
                        ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400'
                        : notif.type === 'GATE_PASS_EXPIRED'
                        ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400'
                        : notif.type === 'GATE_PASS_EXPIRING'
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400'
                        : 'bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400'
                    }`}
                  >
                    {isFeeAlert ? (
                      <CreditCard className="w-4 h-4" />
                    ) : isPassAlert ? (
                      <Clock className="w-4 h-4" />
                    ) : (
                      <Bell className="w-4 h-4" />
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                          notif.severity === 'urgent'
                            ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                            : notif.severity === 'warning'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                            : 'bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300'
                        }`}
                      >
                        {notif.type === 'FEE_OVERDUE'
                          ? 'OVERDUE'
                          : notif.type === 'FEE_DUE'
                          ? 'DUE SOON'
                          : notif.type === 'GATE_PASS_EXPIRING'
                          ? 'CURFEW WARNING'
                          : notif.type === 'GATE_PASS_EXPIRED'
                          ? 'PASS EXPIRED'
                          : 'NOTICE'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {!notif.isRead && (
                          <button
                            onClick={(e) => handleMarkRead(notif.id, e)}
                            className="text-[10px] text-teal-600 dark:text-teal-400 hover:underline font-medium"
                            title="Mark as read"
                          >
                            Mark Read
                          </button>
                        )}
                        <button
                          onClick={(e) => handleDismiss(notif.id, e)}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          title="Dismiss"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                      {notif.title}
                    </h4>

                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {notif.message}
                    </p>

                    {/* Direct Actions */}
                    <div className="pt-1.5 flex items-center gap-2 flex-wrap">
                      {notif.actionType === 'PAY_FEE' && notif.relatedId && onPayFee ? (
                        <button
                          onClick={() => {
                            onPayFee(notif.relatedId!);
                            onClose();
                          }}
                          className="px-3 py-1 rounded-lg bg-teal-500 hover:bg-teal-600 text-white text-[11px] font-bold shadow-xs transition-colors flex items-center gap-1"
                        >
                          <CreditCard className="w-3 h-3" />
                          <span>{notif.actionLabel || 'Pay Fee Now'}</span>
                        </button>
                      ) : notif.actionType === 'VIEW_PASS' && onViewGatePass ? (
                        <button
                          onClick={() => {
                            onViewGatePass(notif.relatedId);
                            onClose();
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-xs transition-colors flex items-center gap-1"
                        >
                          <QrCode className="w-3 h-3" />
                          <span>{notif.actionLabel || 'Show Security QR'}</span>
                        </button>
                      ) : notif.actionTab ? (
                        <button
                          onClick={() => {
                            onNavigate(notif.actionTab!);
                            onClose();
                          }}
                          className="text-[11px] font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-0.5"
                        >
                          <span>{notif.actionLabel || 'View Details'}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 4. Footer */}
      <div className="pt-2.5 px-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-mono">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Automated Alert Daemon Active
        </span>
        <button
          onClick={() => {
            onNavigate('fees');
            onClose();
          }}
          className="text-teal-500 hover:underline font-semibold"
        >
          View Full Accounts →
        </button>
      </div>
    </div>
  );
};
export default NotificationCenter;
