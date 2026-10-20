import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Bell,
  Search,
  Menu,
  CheckCircle2,
  Clock,
  ShieldCheck,
  User,
  X,
  LogOut
} from 'lucide-react';
import { useTheme } from './ThemeContext';
import { UserSession, StudentNotification } from '../types';
import { NotificationCenter } from './NotificationCenter';

interface TopNavProps {
  breadcrumbs: string[];
  session: UserSession;
  portal: 'student' | 'admin';
  onLogout: () => void;
  onOpenMobileMenu: () => void;
  activityLogs: Array<{ id: string; title: string; desc: string; time: string; type?: string }>;
  onSearchSelect?: (tab: string) => void;
  notifications?: StudentNotification[];
  onPayFee?: (feeId: string) => void;
  onViewGatePass?: (passId?: string) => void;
  onRefreshNotifications?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  breadcrumbs,
  session,
  portal,
  onLogout,
  onOpenMobileMenu,
  activityLogs,
  onSearchSelect,
  notifications = [],
  onPayFee,
  onViewGatePass,
  onRefreshNotifications,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const studentQuickLinks = [
    { title: 'Interactive 2D Floor Map', tab: 'map', hint: 'Browse rooms by floor' },
    { title: 'My Room & Roommates', tab: 'room', hint: 'View bed & inventory' },
    { title: 'Digital Gate Pass / Outpass', tab: 'leave', hint: 'Apply leave & QR pass' },
    { title: 'Maintenance Tickets Desk', tab: 'complaints', hint: 'Report repair request' },
    { title: 'Mess Menu & Ratings', tab: 'mess', hint: 'Today\'s 4-meal schedule' },
    { title: 'Campus Notices & Circulars', tab: 'notices', hint: 'Administrative notices' },
  ];

  const adminQuickLinks = [
    { title: 'Hostel 2D Floor Plan', tab: 'map', hint: 'Hostel-wide occupancy map' },
    { title: 'Rooms Directory', tab: 'rooms', hint: 'Room inventory & vacancy' },
    { title: 'Smart Room Allocation Engine', tab: 'allocation', hint: 'Guided 4-step wizard' },
    { title: 'Maintenance Grievances Queue', tab: 'admin-complaints', hint: 'Grievance resolution' },
    { title: 'Leave & Outpass Approvals', tab: 'admin-leaves', hint: 'Review student requests' },
    { title: 'Issue Hotspots Heatmap', tab: 'complaint-heatmap', hint: 'Block & floor analytics' },
    { title: 'Resident Quick Directory', tab: 'students', hint: 'Search enrolled students' },
  ];

  const availableQuickLinks = portal === 'student' ? studentQuickLinks : adminQuickLinks;

  const filteredLinks = searchQuery.trim()
    ? availableQuickLinks.filter(
        (l) =>
          l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          l.hint.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : availableQuickLinks;

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-4 lg:px-8 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors">
      {/* Zone 1: Mobile toggle & Breadcrumb Trail */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          aria-label="Open sidebar menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs lg:text-sm font-medium text-slate-500 dark:text-slate-400">
          <span className="text-slate-400 dark:text-slate-500">Smart Hostel</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">/</span>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <span className={idx === breadcrumbs.length - 1 ? 'font-semibold text-slate-900 dark:text-slate-100' : ''}>
                {crumb}
              </span>
              {idx < breadcrumbs.length - 1 && (
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">/</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Zone 2: Global Search Trigger */}
      <div className="hidden md:flex items-center">
        <button
          onClick={() => setShowSearchModal(true)}
          className="flex items-center gap-3 px-3.5 py-1.5 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors w-64 text-left"
        >
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <span className="flex-1 truncate">
            {portal === 'student' ? 'Search rooms, outpasses, tickets...' : 'Search rooms, allocations, records...'}
          </span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Zone 3: Actions (Theme, Notifications, Profile & Logout) */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search button on small screens */}
        <button
          onClick={() => setShowSearchModal(true)}
          className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors relative"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>

        {/* Notification Center */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {notifications && notifications.filter((n) => !n.isRead).length > 0 ? (
              <span
                className={`absolute -top-1 -right-1 px-1.5 py-0.2 min-w-4 text-[10px] font-mono font-bold rounded-full text-white ${
                  notifications.some((n) => !n.isRead && n.severity === 'urgent')
                    ? 'bg-rose-500 animate-pulse ring-2 ring-rose-400/30'
                    : 'bg-teal-500'
                }`}
              >
                {notifications.filter((n) => !n.isRead).length}
              </span>
            ) : (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full" />
            )}
          </button>

          {showNotifications && (
            <NotificationCenter
              studentId={session.studentId || 'STU-1021'}
              isOpen={showNotifications}
              onClose={() => setShowNotifications(false)}
              onNavigate={(tab) => {
                if (onSearchSelect) onSearchSelect(tab);
                setShowNotifications(false);
              }}
              onPayFee={onPayFee}
              onViewGatePass={onViewGatePass}
              notifications={notifications || []}
              onRefresh={onRefreshNotifications || (() => {})}
            />
          )}
        </div>

        {/* Profile Lockup & Logout (No portal switching!) */}
        <div className="flex items-center gap-3 pl-2 sm:pl-3 border-l border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <img
              src={session.avatar}
              alt={session.name}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full ring-2 ring-teal-500/20 object-cover"
            />
            <div className="hidden lg:block text-left">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                {session.name}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                {portal === 'student' ? (session.designation || 'Resident · Room 203') : 'Chief Hostel Warden'}
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Log out"
          >
            <LogOut className="w-3.5 h-3.5 text-slate-400 hover:text-rose-400" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Global Quick Jump Modal (Scoped by authenticated role) */}
      {showSearchModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                placeholder="Search modules, rooms, tickets, rules..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 text-sm bg-transparent outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400"
              />
              <button
                onClick={() => setShowSearchModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 px-3 py-1.5">
                Quick Navigation Targets ({portal === 'student' ? 'Student Portal' : 'Warden Operations'})
              </div>
              {filteredLinks.map((link, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (onSearchSelect) onSearchSelect(link.tab);
                    setShowSearchModal(false);
                  }}
                  className="w-full flex items-center justify-between p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-left transition-colors"
                >
                  <div>
                    <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {link.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {link.hint}
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {portal}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default TopNav;
