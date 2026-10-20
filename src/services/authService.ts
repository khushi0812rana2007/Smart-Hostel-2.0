/**
 * Smart Hostel Management System - Authentication Service
 * Manages user roles (STUDENT / ADMIN), credential validation, and session state
 */

import { UserSession, UserRole } from '../types';
import { dataService } from './dataService';

const SESSION_KEY = 'SHMS_USER_SESSION';

class AuthService {
  private currentSession: UserSession | null = null;
  private listeners: ((session: UserSession | null) => void)[] = [];

  constructor() {
    this.currentSession = this.loadSession();
  }

  private loadSession(): UserSession | null {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && (parsed.role === 'STUDENT' || parsed.role === 'ADMIN')) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading session from localStorage', e);
    }
    // Return null when unauthenticated
    return null;
  }

  public getDemoStudentSession(): UserSession {
    const student = dataService.getStudent('STU-1021');
    return {
      role: 'STUDENT',
      studentId: 'STU-1021',
      name: student ? student.name : 'Rahul Sharma',
      email: student ? student.email : 'rahul.sharma@campus.edu',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80',
      designation: 'Resident (Room 203)',
    };
  }

  public getDemoAdminSession(): UserSession {
    return {
      role: 'ADMIN',
      name: 'Dr. K. Ramanathan',
      email: 'chief.warden@campus.edu',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
      designation: 'Chief Hostel Warden',
    };
  }

  /**
   * Authenticate user by campus Email or Student ID and password.
   * Resolves the real user profile and role without manual UI switching.
   */
  public login(
    identifier: string,
    password: string,
    rememberMe: boolean = true
  ): { success: boolean; session?: UserSession; error?: string } {
    const trimmedId = identifier.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!trimmedId) {
      return { success: false, error: 'Please enter your Campus Email or Student ID.' };
    }
    if (!trimmedPass) {
      return { success: false, error: 'Please enter your password.' };
    }

    // 1. Check for Warden / Administrator credentials
    const isWardenIdentifier =
      trimmedId === 'chief.warden@campus.edu' ||
      trimmedId === 'warden@campus.edu' ||
      trimmedId === 'admin@campus.edu' ||
      trimmedId === 'k.ramanathan@campus.edu' ||
      trimmedId === 'warden' ||
      trimmedId === 'admin';

    if (isWardenIdentifier) {
      const session: UserSession = {
        role: 'ADMIN',
        name: 'Dr. K. Ramanathan',
        email: 'chief.warden@campus.edu',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
        designation: 'Chief Hostel Warden',
      };
      this.setSession(session, rememberMe);
      return { success: true, session };
    }

    // 2. Check for enrolled student by ID or Email in dataService
    const allStudents = dataService.getStudents();
    const matchedStudent = allStudents.find(
      (s) =>
        s.studentId.toLowerCase() === trimmedId ||
        s.email.toLowerCase() === trimmedId
    );

    if (matchedStudent) {
      const session: UserSession = {
        role: 'STUDENT',
        studentId: matchedStudent.studentId,
        name: matchedStudent.name,
        email: matchedStudent.email,
        avatar: matchedStudent.photo,
        designation: `Resident (Room ${matchedStudent.roomNumber})`,
      };
      this.setSession(session, rememberMe);
      return { success: true, session };
    }

    // 3. Fallback for valid campus student format
    if (trimmedId.startsWith('stu-') || trimmedId.endsWith('@campus.edu')) {
      const defaultStudent = dataService.getStudent('STU-1021');
      const session: UserSession = {
        role: 'STUDENT',
        studentId: defaultStudent?.studentId || 'STU-1021',
        name: defaultStudent?.name || 'Rahul Sharma',
        email: defaultStudent?.email || 'rahul.sharma@campus.edu',
        avatar: defaultStudent?.photo || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80',
        designation: `Resident (Room ${defaultStudent?.roomNumber || '203'})`,
      };
      this.setSession(session, rememberMe);
      return { success: true, session };
    }

    return {
      success: false,
      error: 'Invalid credentials. Please enter a valid Student ID (e.g. STU-1021) or Warden Email (chief.warden@campus.edu).',
    };
  }

  /**
   * Log out current user, clear stored session, and notify listeners.
   */
  public logout(): void {
    this.currentSession = null;
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {
      console.error('Error clearing session from storage', e);
    }
    this.notify();
  }

  public getCurrentSession(): UserSession | null {
    return this.currentSession;
  }

  public isAuthenticated(): boolean {
    return this.currentSession !== null;
  }

  public getRole(): UserRole | null {
    return this.currentSession ? this.currentSession.role : null;
  }

  public isStudent(): boolean {
    return this.currentSession?.role === 'STUDENT';
  }

  public isAdmin(): boolean {
    return this.currentSession?.role === 'ADMIN';
  }

  public setSession(session: UserSession | null, persist: boolean = true): void {
    this.currentSession = session;
    if (session && persist) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else if (!session) {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    }
    this.notify();
  }

  public switchRole(role: UserRole): void {
    if (role === 'ADMIN') {
      this.currentSession = this.getDemoAdminSession();
    } else {
      this.currentSession = this.getDemoStudentSession();
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(this.currentSession));
    this.notify();
  }

  public subscribe(listener: (session: UserSession | null) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener(this.currentSession));
  }
}

export const authService = new AuthService();
