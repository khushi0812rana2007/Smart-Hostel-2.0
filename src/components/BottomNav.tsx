import React from 'react';
import { LayoutDashboard, MapPin, AlertCircle, ClipboardList, BedDouble } from 'lucide-react';

interface BottomNavProps {
  portal: 'student' | 'admin';
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  pendingCount?: number;
}

interface BottomNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  portal,
  activeTab,
  onSelectTab,
  pendingCount = 0,
}) => {
  const studentNavItems: BottomNavItem[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'map', label: 'Hostel Map', icon: MapPin },
    { id: 'complaints', label: 'Complaints', icon: AlertCircle },
    { id: 'leave', label: 'Gate Pass', icon: ClipboardList },
    { id: 'room', label: 'My Room', icon: BedDouble },
  ];

  const adminNavItems: BottomNavItem[] = [
    { id: 'admin-dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'map', label: 'Map', icon: MapPin },
    { id: 'admin-complaints', label: 'Complaints', icon: AlertCircle, count: pendingCount },
    { id: 'admin-leaves', label: 'Leaves', icon: ClipboardList },
    { id: 'allocation', label: 'Allocate', icon: BedDouble },
  ];

  const items = portal === 'student' ? studentNavItems : adminNavItems;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070a12]/95 backdrop-blur-md border-t border-[#172033] py-1.5 px-3">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all relative ${
                isActive
                  ? 'text-teal-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'text-teal-400 scale-110' : 'text-slate-400'} transition-transform`} />
                {Boolean(item.count && item.count > 0) && (
                  <span className="absolute -top-1 -right-2 px-1 text-[9px] font-bold bg-rose-500 text-white rounded-full min-w-[14px] text-center">
                    {item.count}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                {item.label}
              </span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-teal-400 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
export default BottomNav;
