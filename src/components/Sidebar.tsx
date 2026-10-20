import React, { useState } from 'react';
import {
  LayoutDashboard,
  MapPin,
  BedDouble,
  Layers,
  Cpu,
  AlertCircle,
  ClipboardList,
  CreditCard,
  Utensils,
  Megaphone,
  Users,
  BarChart3,
  ShieldCheck,
  UserPlus,
  Database,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Building,
  HeartHandshake,
  PhoneCall,
  X,
  ChevronDown,
  Compass
} from 'lucide-react';
import { UserSession } from '../types';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
  portal?: 'student' | 'admin' | 'both';
}

export interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  portal: 'student' | 'admin';
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  session: UserSession;
  onLogout: () => void;
  onOpenFindMyRoom?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  portal,
  activeTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  session,
  onLogout,
  onOpenFindMyRoom,
}) => {
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    defense: false,
  });

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const studentSections: NavSection[] = [
    {
      id: 'overview',
      title: 'OVERVIEW',
      items: [
        { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      id: 'my-hostel',
      title: 'MY HOSTEL',
      items: [
        { id: 'map', label: 'Hostel 2D Map', icon: MapPin },
        { id: 'room', label: 'My Room', icon: BedDouble },
        { id: 'roommate', label: 'Roommates', icon: HeartHandshake },
      ],
    },
    {
      id: 'services',
      title: 'SERVICES',
      items: [
        { id: 'complaints', label: 'Complaints', icon: AlertCircle },
        { id: 'leave', label: 'Leave & Gate Pass', icon: ClipboardList },
        { id: 'fees', label: 'Hostel Fees', icon: CreditCard },
        { id: 'mess', label: 'Dining & Mess', icon: Utensils },
        { id: 'notices', label: 'Notices', icon: Megaphone },
        { id: 'emergency', label: 'Emergency SOS', icon: PhoneCall },
      ],
    },
  ];

  const adminSections: NavSection[] = [
    {
      id: 'overview',
      title: 'OVERVIEW',
      items: [
        { id: 'admin-dashboard', label: 'Warden Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      id: 'my-hostel',
      title: 'HOSTEL & MAP',
      items: [
        { id: 'map', label: 'Hostel 2D Floor Plan', icon: MapPin },
        { id: 'rooms', label: 'Rooms Directory', icon: Layers },
        { id: 'allocation', label: 'Room Allocations', icon: Cpu },
      ],
    },
    {
      id: 'services',
      title: 'OPERATIONAL CLEARANCES',
      items: [
        { id: 'admin-complaints', label: 'Maintenance Complaints', icon: AlertCircle },
        { id: 'admin-leaves', label: 'Leave & Gate Passes', icon: ClipboardList },
        { id: 'fees', label: 'Fees & Payments', icon: CreditCard },
        { id: 'mess', label: 'Mess Operations', icon: Utensils },
        { id: 'notices', label: 'Campus Notices', icon: Megaphone },
      ],
    },
    {
      id: 'admin',
      title: 'ADMINISTRATION',
      items: [
        { id: 'students', label: 'Students Directory', icon: Users },
        { id: 'complaint-heatmap', label: 'Issue Hotspots Heatmap', icon: BarChart3 },
        { id: 'visitors', label: 'Visitors Gatebook', icon: UserPlus },
        { id: 'gate-log', label: 'Gate Security Logs', icon: ShieldCheck },
        { id: 'viva-schema', label: 'Viva 3NF Schema & Reports', icon: Database },
      ],
    },
  ];

  const sections = portal === 'student' ? studentSections : adminSections;

  const content = (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-[#070a12] text-slate-700 dark:text-slate-300 select-none border-r border-slate-200 dark:border-[#172033] transition-colors">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200 dark:border-[#172033]/80">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 shrink-0">
            <Building className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <div className="truncate">
              <div className="font-bold text-sm tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>SMART HOSTEL 2.0</span>
              </div>
              <div className="text-[10px] text-teal-600 dark:text-teal-400 font-mono font-medium">
                {portal === 'student' ? 'Student Resident Portal' : 'Warden Operations Portal'}
              </div>
            </div>
          )}
        </div>

        {isMobileOpen && (
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav Menu Content */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {sections.map((section) => {
          const isSectionCollapsed = collapsedSections[section.id];
          return (
            <div key={section.id} className="space-y-1">
              {!isCollapsed && (
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-3 py-1 text-[10px] font-mono font-semibold tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300 uppercase transition-colors"
                >
                  <span>{section.title}</span>
                  <ChevronDown
                    className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${
                      isSectionCollapsed ? '-rotate-90' : ''
                    }`}
                  />
                </button>
              )}
              {!isSectionCollapsed && (
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onSelectTab(item.id);
                          if (isMobileOpen) onCloseMobile();
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all relative ${
                          isActive
                            ? 'bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 font-semibold border-l-2 border-teal-500 pl-2.5 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/50'
                        }`}
                        title={isCollapsed ? item.label : undefined}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-600 dark:text-teal-400' : 'text-slate-500 dark:text-slate-400'}`} />
                        {!isCollapsed && (
                          <span className="flex-1 text-left truncate">{item.label}</span>
                        )}
                        {!isCollapsed && item.count && (
                          <span className="text-[10px] font-mono text-teal-700 dark:text-teal-400 bg-teal-100 dark:bg-teal-950 px-1.5 py-0.5 rounded">
                            {item.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Dedicated Find My Room Quick Button for Students */}
        {portal === 'student' && onOpenFindMyRoom && !isCollapsed && (
          <div className="pt-2 px-1">
            <button
              onClick={() => {
                onOpenFindMyRoom();
                if (isMobileOpen) onCloseMobile();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30 text-teal-700 dark:text-teal-300 hover:text-teal-900 dark:hover:text-white text-xs font-semibold hover:border-teal-400 transition-all shadow-xs"
            >
              <Compass className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <div className="text-left flex-1 truncate">
                <div>Find My Room</div>
                <div className="text-[9px] text-teal-600/80 dark:text-teal-400/80 font-normal">Internal Wayfinder</div>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Profile & Logout Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-[#172033]/80 bg-slate-100/80 dark:bg-[#070a12]/90 space-y-2">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-xs">
          <img
            src={session.avatar}
            alt={session.name}
            className="w-8 h-8 rounded-full object-cover border border-teal-500/40 shrink-0"
          />
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{session.name}</div>
              <div className="text-[10px] text-teal-600 dark:text-teal-400/80 font-mono truncate">
                {session.role === 'ADMIN' ? 'Chief Warden' : session.designation || 'Resident (Room 203)'}
              </div>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-slate-200 dark:border-slate-800/80 hover:border-rose-300 dark:hover:border-rose-500/30 transition-colors"
          title="Log out of session"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>

        {!isMobileOpen && (
          <button
            onClick={onToggleCollapse}
            className="w-full hidden lg:flex items-center justify-center py-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 text-[11px] transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-all duration-200 z-30 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {content}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex animate-in fade-in duration-150">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
export default Sidebar;
