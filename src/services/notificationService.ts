/**
 * Smart Hostel Management System - Automated Notification & Alert Engine
 * 
 * Automatically monitors and alerts students about:
 * 1. Room Fees & Hostel Dues: Due soon alerts, overdue notices, payment reminders.
 * 2. Digital Gate Pass Expiry: Approaching curfew alerts, remaining time countdowns,
 *    and security check-in reminders.
 */

import { StudentNotification, NotificationSeverity, FeePayment, GatePass, Student } from '../types';
import { dataService } from './dataService';

const STORAGE_KEY = 'SHMS_STUDENT_NOTIFICATIONS';

class NotificationService {
  private notifications: StudentNotification[] = [];
  private listeners: (() => void)[] = [];
  private hasShownInitialToast: Set<string> = new Set();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.notifications = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error loading notifications from storage', e);
      this.notifications = [];
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.notifications));
      this.notifyListeners();
    } catch (e) {
      console.error('Error saving notifications to storage', e);
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  /**
   * Helper to parse dates formatted as 'YYYY-MM-DD' or 'YYYY-MM-DD hh:mm A'
   */
  public parseDateOrDateTime(dateStr: string): Date {
    if (!dateStr) return new Date();

    // Check for "YYYY-MM-DD hh:mm A" (e.g. "2026-10-13 09:30 PM")
    const matchTime = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (matchTime) {
      const year = parseInt(matchTime[1], 10);
      const month = parseInt(matchTime[2], 10) - 1;
      const day = parseInt(matchTime[3], 10);
      let hours = parseInt(matchTime[4], 10);
      const minutes = parseInt(matchTime[5], 10);
      const ampm = matchTime[6].toUpperCase();

      if (ampm === 'PM' && hours < 12) hours += 12;
      if (ampm === 'AM' && hours === 12) hours = 0;

      return new Date(year, month, day, hours, minutes, 0);
    }

    // Standard ISO / YYYY-MM-DD
    const isoDate = new Date(dateStr);
    if (!isNaN(isoDate.getTime())) {
      return isoDate;
    }

    return new Date();
  }

  /**
   * Calculate difference in days between target date and current date
   */
  public calculateDaysDifference(dueDateStr: string): { days: number; isOverdue: boolean } {
    const targetDate = this.parseDateOrDateTime(dueDateStr);
    const now = new Date();

    // Reset time portions for pure calendar-day difference
    const d1 = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).getTime();
    const d2 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const diffMs = d1 - d2;
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    return {
      days: Math.abs(diffDays),
      isOverdue: diffDays < 0,
    };
  }

  /**
   * Calculate difference in minutes/hours for Gate Pass Expiry
   */
  public calculateTimeRemaining(validToStr: string): {
    totalMinutes: number;
    hours: number;
    minutes: number;
    isExpired: boolean;
    text: string;
  } {
    const expiryDate = this.parseDateOrDateTime(validToStr);
    const now = new Date();

    const diffMs = expiryDate.getTime() - now.getTime();
    const totalMinutes = Math.round(diffMs / (1000 * 60));

    if (totalMinutes <= 0) {
      const expiredAgoMins = Math.abs(totalMinutes);
      const expHrs = Math.floor(expiredAgoMins / 60);
      const expMins = expiredAgoMins % 60;
      const text = expHrs > 0 ? `${expHrs}h ${expMins}m ago` : `${expMins} mins ago`;
      return { totalMinutes, hours: 0, minutes: 0, isExpired: true, text };
    }

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const text = hours > 0 ? `${hours}h ${minutes}m remaining` : `${minutes} mins remaining`;

    return { totalMinutes, hours, minutes, isExpired: false, text };
  }

  /**
   * Automated Alert Engine: Scans student records and generates/updates notifications
   */
  public checkAutomatedAlerts(studentId: string): {
    notifications: StudentNotification[];
    urgentCount: number;
    feeAlertsCount: number;
    passAlertsCount: number;
  } {
    if (!studentId) {
      return { notifications: [], urgentCount: 0, feeAlertsCount: 0, passAlertsCount: 0 };
    }

    const studentFees: FeePayment[] = dataService.getFeePayments(studentId);
    const studentPasses: GatePass[] = dataService.getGatePasses(studentId);

    const generatedAlerts: StudentNotification[] = [];
    const nowIso = new Date().toISOString();

    // 1. SCAN FEES (Room Fee, Hostel Rent, Mess, Maintenance)
    studentFees.forEach((fee) => {
      if (fee.status === 'PAID') {
        // If fee was paid, remove any old pending alerts for this feeId
        this.notifications = this.notifications.filter(
          (n) => n.relatedId !== fee.feeId || n.type === 'SYSTEM'
        );
        return;
      }

      const { days, isOverdue } = this.calculateDaysDifference(fee.dueDate);

      if (isOverdue || fee.status === 'OVERDUE') {
        // OVERDUE FEE ALERT
        const alertId = `NOTIF_FEE_OVERDUE_${fee.feeId}`;
        const existing = this.notifications.find((n) => n.id === alertId);

        generatedAlerts.push({
          id: alertId,
          studentId,
          type: 'FEE_OVERDUE',
          severity: 'urgent',
          title: `⚠️ Overdue Notice: ${fee.feeType} (₹${fee.amount.toLocaleString()})`,
          message: `Your ${fee.feeType} payment was due on ${fee.dueDate} (${days} ${days === 1 ? 'day' : 'days'} overdue). Late fee surcharge applies. Please clear outstanding dues immediately.`,
          timestamp: existing?.timestamp || nowIso,
          isRead: existing?.isRead || false,
          dueDateOrExpiry: fee.dueDate,
          amount: fee.amount,
          relatedId: fee.feeId,
          actionLabel: `Pay ₹${fee.amount.toLocaleString()} Now`,
          actionTab: 'fees',
          actionType: 'PAY_FEE',
        });
      } else if (days <= 7) {
        // FEE DUE SOON ALERT (within 7 days)
        const alertId = `NOTIF_FEE_DUE_${fee.feeId}`;
        const existing = this.notifications.find((n) => n.id === alertId);
        const isUrgent = days <= 2;
        const severity: NotificationSeverity = isUrgent ? 'urgent' : 'warning';
        const dueText = days === 0 ? 'Due Today' : days === 1 ? 'Due Tomorrow' : `Due in ${days} Days`;

        generatedAlerts.push({
          id: alertId,
          studentId,
          type: 'FEE_DUE',
          severity,
          title: `💳 ${dueText}: ${fee.feeType} (₹${fee.amount.toLocaleString()})`,
          message: `Hostel room fee of ₹${fee.amount.toLocaleString()} is due on ${fee.dueDate} (${days} ${days === 1 ? 'day' : 'days'} left). Avoid late penalty of ₹500 by clearing dues early.`,
          timestamp: existing?.timestamp || nowIso,
          isRead: existing?.isRead || false,
          dueDateOrExpiry: fee.dueDate,
          amount: fee.amount,
          relatedId: fee.feeId,
          actionLabel: `Pay ₹${fee.amount.toLocaleString()}`,
          actionTab: 'fees',
          actionType: 'PAY_FEE',
        });
      }
    });

    // 2. SCAN GATE PASSES (Active Passes approaching expiry or expired)
    studentPasses.forEach((pass) => {
      if (pass.status !== 'ACTIVE' && pass.status !== 'ISSUED') {
        return;
      }

      const { totalMinutes, isExpired, text } = this.calculateTimeRemaining(pass.validTo);

      if (isExpired) {
        // GATE PASS EXPIRED ALERT
        const alertId = `NOTIF_PASS_EXPIRED_${pass.passId}`;
        const existing = this.notifications.find((n) => n.id === alertId);

        generatedAlerts.push({
          id: alertId,
          studentId,
          type: 'GATE_PASS_EXPIRED',
          severity: 'urgent',
          title: `🛑 Gate Pass Expired: ${pass.passId}`,
          message: `Outpass for ${pass.destination || 'City Visit'} expired (${text}). Please report to Campus Gate 1 immediately to verify biometric re-entry.`,
          timestamp: existing?.timestamp || nowIso,
          isRead: existing?.isRead || false,
          dueDateOrExpiry: pass.validTo,
          relatedId: pass.passId,
          actionLabel: 'View Gate Pass',
          actionTab: 'leave',
          actionType: 'VIEW_PASS',
        });
      } else if (totalMinutes <= 24 * 60) {
        // GATE PASS EXPIRING SOON ALERT (within 24 hours)
        const alertId = `NOTIF_PASS_EXPIRING_${pass.passId}`;
        const existing = this.notifications.find((n) => n.id === alertId);
        const isUrgent = totalMinutes <= 3 * 60; // Less than 3 hours
        const severity: NotificationSeverity = isUrgent ? 'urgent' : 'warning';

        generatedAlerts.push({
          id: alertId,
          studentId,
          type: 'GATE_PASS_EXPIRING',
          severity,
          title: `⏰ Gate Pass Expiry Warning (${text})`,
          message: `Authorized pass ${pass.passId} (${pass.passType}) expires today at ${pass.validTo}. Report to Security Gate before the curfew cutoff to avoid late entry violation.`,
          timestamp: existing?.timestamp || nowIso,
          isRead: existing?.isRead || false,
          dueDateOrExpiry: pass.validTo,
          relatedId: pass.passId,
          actionLabel: 'Show Pass QR',
          actionTab: 'leave',
          actionType: 'VIEW_PASS',
        });
      }
    });

    // Merge generated alerts with existing non-automated notifications (e.g. manual notices, confirmations)
    const existingOther = this.notifications.filter(
      (n) => n.studentId === studentId && !n.id.startsWith('NOTIF_FEE_') && !n.id.startsWith('NOTIF_PASS_')
    );

    // Update internal store
    const otherStudentsNotifs = this.notifications.filter((n) => n.studentId !== studentId);
    this.notifications = [...otherStudentsNotifs, ...generatedAlerts, ...existingOther];
    this.saveToStorage();

    const currentStudentAlerts = this.getNotifications(studentId);
    const urgentCount = currentStudentAlerts.filter((n) => !n.isRead && n.severity === 'urgent').length;
    const feeAlertsCount = currentStudentAlerts.filter((n) => n.type === 'FEE_DUE' || n.type === 'FEE_OVERDUE').length;
    const passAlertsCount = currentStudentAlerts.filter((n) => n.type === 'GATE_PASS_EXPIRING' || n.type === 'GATE_PASS_EXPIRED').length;

    return {
      notifications: currentStudentAlerts,
      urgentCount,
      feeAlertsCount,
      passAlertsCount,
    };
  }

  public getNotifications(studentId?: string): StudentNotification[] {
    if (!studentId) {
      return [...this.notifications];
    }
    return this.notifications
      .filter((n) => n.studentId === studentId)
      .sort((a, b) => {
        // Sort urgent first, then unread, then date
        if (a.severity === 'urgent' && b.severity !== 'urgent') return -1;
        if (b.severity === 'urgent' && a.severity !== 'urgent') return 1;
        if (!a.isRead && b.isRead) return -1;
        if (a.isRead && !b.isRead) return 1;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
  }

  public getUnreadCount(studentId: string): number {
    return this.notifications.filter((n) => n.studentId === studentId && !n.isRead).length;
  }

  public markAsRead(notificationId: string): void {
    const notif = this.notifications.find((n) => n.id === notificationId);
    if (notif) {
      notif.isRead = true;
      this.saveToStorage();
    }
  }

  public markAllAsRead(studentId: string): void {
    this.notifications.forEach((n) => {
      if (n.studentId === studentId) {
        n.isRead = true;
      }
    });
    this.saveToStorage();
  }

  public dismissNotification(notificationId: string): void {
    this.notifications = this.notifications.filter((n) => n.id !== notificationId);
    this.saveToStorage();
  }

  public clearAll(studentId: string): void {
    this.notifications = this.notifications.filter((n) => n.studentId !== studentId);
    this.saveToStorage();
  }

  /**
   * Trigger an on-demand audit broadcast (e.g. for Warden administrative action)
   */
  public triggerFeeDueBroadcast(): { totalAlerted: number; message: string } {
    const allStudents = dataService.getStudents();
    let count = 0;

    allStudents.forEach((s: Student) => {
      const res = this.checkAutomatedAlerts(s.studentId);
      if (res.feeAlertsCount > 0) count++;
    });

    dataService.addActivity(
      'Automated Fee Reminder Audit',
      `Auto-dispatched fee due and gate pass expiry alerts to ${count} resident students`,
      'bi-bell-fill',
      'bg-info text-dark'
    );

    return {
      totalAlerted: count,
      message: `Automated alert scan completed. Dispatched alerts to ${count} students.`,
    };
  }
}

export const notificationService = new NotificationService();
export default notificationService;
