import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  MapPin,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Users,
  BedDouble,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  X,
  Plus,
  Wrench,
  Sparkles,
  Info,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Wifi,
  Wind,
  Zap,
  Phone,
  Calendar,
  Eye,
  Check,
  Building,
  UserCheck,
  Compass,
  Navigation,
  Move,
  Flame
} from 'lucide-react';
import { useTheme } from './ThemeContext';
import { Room, Hostel, Student, Complaint, RoomStatus, RoomType } from '../types';

interface HostelMap2DProps {
  rooms: Room[];
  hostels: Hostel[];
  students: Student[];
  complaints: Complaint[];
  currentUserRoom?: string;
  portal: 'student' | 'admin';
  onAllocateBed?: (room: Room) => void;
  onReportIssue?: (roomNumber: string) => void;
  onSelectStudent?: (studentId: string) => void;
  onNavigateToRoom?: (roomNumber: string) => void;
  highlightedRoomNumber?: string | null;
}

export const HostelMap2D: React.FC<HostelMap2DProps> = ({
  rooms,
  hostels,
  students,
  complaints,
  currentUserRoom = '203',
  portal,
  onAllocateBed,
  onReportIssue,
  onSelectStudent,
  onNavigateToRoom,
  highlightedRoomNumber,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Filter active hostels to Girls Hostel blocks exclusively for this phase
  const activeGirlsHostels = useMemo(() => {
    const list = hostels.filter((h) => h.id.startsWith('HOSTEL_GIRLS') || h.type === 'Girls');
    return list.length > 0 ? list : hostels;
  }, [hostels]);

  // Navigation / Selection State (Defaults to Girls Hostel Block A, Ground Floor)
  const [selectedBlockId, setSelectedBlockId] = useState<string>(() => {
    return hostels.find((h) => h.id === 'HOSTEL_GIRLS_A')?.id || hostels[0]?.id || 'HOSTEL_GIRLS_A';
  });
  const [selectedFloor, setSelectedFloor] = useState<number>(0);
  const [selectedRoomNumber, setSelectedRoomNumber] = useState<string | null>(
    highlightedRoomNumber || (portal === 'student' ? currentUserRoom : null)
  );
  const [hoveredRoom, setHoveredRoom] = useState<Room | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isInspectorOpen, setIsInspectorOpen] = useState<boolean>(true);
  const [activeTabInInspector, setActiveTabInInspector] = useState<'occupants' | 'amenities' | 'tickets'>('occupants');

  const svgContainerRef = useRef<HTMLDivElement>(null);

  // Active Hostel
  const activeHostel = activeGirlsHostels.find((h) => h.id === selectedBlockId) || activeGirlsHostels[0] || {
    id: 'HOSTEL_GIRLS_A',
    name: 'Girls Hostel - Block A (Gargi Hall)',
    code: 'BLOCK A',
    totalFloors: 4,
    totalRooms: 80,
  };

  // Rooms for current block & floor (matching floor)
  const allCurrentFloorRooms = useMemo(() => {
    return rooms.filter((r) => r.hostelId === selectedBlockId && r.floor === selectedFloor);
  }, [rooms, selectedBlockId, selectedFloor]);

  // Filtered rooms (for search & status highlighting)
  const filteredRoomNumbers = useMemo(() => {
    return new Set(
      allCurrentFloorRooms
        .filter((r) => {
          const matchSearch = searchQuery
            ? r.roomNumber.toLowerCase().includes(searchQuery.toLowerCase())
            : true;
          const matchStatus =
            statusFilter === 'ALL' ? true : r.status.toUpperCase() === statusFilter.toUpperCase();
          const matchType =
            typeFilter === 'ALL' ? true : r.roomType.toUpperCase() === typeFilter.toUpperCase();
          return matchSearch && matchStatus && matchType;
        })
        .map((r) => r.roomNumber)
    );
  }, [allCurrentFloorRooms, searchQuery, statusFilter, typeFilter]);

  // Selected Room Details
  const selectedRoom = useMemo(() => {
    if (!selectedRoomNumber) return null;
    return rooms.find((r) => r.roomNumber === selectedRoomNumber && r.hostelId === selectedBlockId) || null;
  }, [rooms, selectedRoomNumber, selectedBlockId]);

  // Students in selected room
  const roomOccupants = useMemo(() => {
    if (!selectedRoomNumber) return [];
    return students.filter(
      (s) => s.roomNumber === selectedRoomNumber && s.hostelId === selectedBlockId
    );
  }, [students, selectedRoomNumber, selectedBlockId]);

  // Complaints in selected room
  const roomComplaints = useMemo(() => {
    if (!selectedRoomNumber) return [];
    return complaints.filter(
      (c) => c.roomNumber === selectedRoomNumber && c.hostelId === selectedBlockId
    );
  }, [complaints, selectedRoomNumber, selectedBlockId]);

  // Auto-navigate and focus when highlightedRoomNumber changes
  useEffect(() => {
    if (highlightedRoomNumber) {
      setSelectedRoomNumber(highlightedRoomNumber);
      setIsInspectorOpen(true);
      const target = rooms.find((r) => r.roomNumber === highlightedRoomNumber);
      if (target) {
        setSelectedBlockId(target.hostelId);
        setSelectedFloor(target.floor);
      }
    }
  }, [highlightedRoomNumber, rooms]);

  // Architectural Layout Split: Top Corridor Rooms vs Bottom Corridor Rooms
  const { topRooms, bottomRooms } = useMemo(() => {
    const sorted = [...allCurrentFloorRooms].sort((a, b) => {
      const numA = parseInt(a.roomNumber.replace(/\D/g, '')) || 0;
      const numB = parseInt(b.roomNumber.replace(/\D/g, '')) || 0;
      return numA - numB;
    });

    const half = Math.ceil(sorted.length / 2);
    return {
      topRooms: sorted.slice(0, half),
      bottomRooms: sorted.slice(half),
    };
  }, [allCurrentFloorRooms]);

  // Zoom and Pan Handlers
  const handleZoom = (action: 'in' | 'out' | 'reset') => {
    if (action === 'in') setZoomLevel((prev) => Math.min(prev + 0.15, 1.8));
    if (action === 'out') setZoomLevel((prev) => Math.max(prev - 0.15, 0.7));
    if (action === 'reset') {
      setZoomLevel(1);
      setPanOffset({ x: 0, y: 0 });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Jump to user's room
  const handleLocateMyRoom = () => {
    if (currentUserRoom) {
      const target = rooms.find((r) => r.roomNumber === currentUserRoom);
      if (target) {
        setSelectedBlockId(target.hostelId);
        setSelectedFloor(target.floor);
        setSelectedRoomNumber(currentUserRoom);
        setIsInspectorOpen(true);
      }
    }
  };

  // Floor stats
  const floorStats = useMemo(() => {
    const total = allCurrentFloorRooms.length;
    const vacant = allCurrentFloorRooms.filter((r) => r.status === 'Available').length;
    const partial = allCurrentFloorRooms.filter((r) => r.status === 'Partially Occupied').length;
    const full = allCurrentFloorRooms.filter((r) => r.status === 'Fully Occupied').length;
    const maint = allCurrentFloorRooms.filter((r) => r.status === 'Maintenance').length;
    const totalBeds = allCurrentFloorRooms.reduce((acc, r) => acc + r.capacity, 0);
    const occupiedBeds = allCurrentFloorRooms.reduce((acc, r) => acc + r.currentOccupancy, 0);
    return { total, vacant, partial, full, maint, totalBeds, occupiedBeds };
  }, [allCurrentFloorRooms]);

  // Architectural Status Palette
  const getRoomVisuals = (room: Room, isMyRoom: boolean, isSelected: boolean, isHighlighted: boolean, isDimmed: boolean) => {
    if (isDimmed) {
      return {
        fill: isDark ? '#090d16' : '#f1f5f9',
        stroke: isDark ? '#1e293b' : '#cbd5e1',
        opacity: 0.35,
        strokeWidth: 1.5,
        badgeBg: isDark ? '#1e293b' : '#e2e8f0',
        badgeText: isDark ? '#64748b' : '#94a3b8',
        titleColor: isDark ? '#64748b' : '#94a3b8',
      };
    }

    if (isMyRoom) {
      return {
        fill: isDark ? '#042f2e' : '#f0fdfa',
        stroke: isSelected ? (isDark ? '#2dd4bf' : '#0d9488') : '#14b8a6',
        opacity: 1,
        strokeWidth: isSelected ? 3.5 : 2.5,
        badgeBg: '#0d9488',
        badgeText: '#ffffff',
        titleColor: isDark ? '#5eead4' : '#0f766e',
        accentGlow: 'rgba(20, 184, 166, 0.4)',
      };
    }

    switch (room.status) {
      case 'Available':
        return {
          fill: isDark ? '#022c22' : '#f0fdf4',
          stroke: isSelected ? (isDark ? '#34d399' : '#059669') : (isDark ? '#10b981' : '#16a34a'),
          opacity: 1,
          strokeWidth: isSelected ? 3.5 : 2,
          badgeBg: isDark ? '#059669' : '#16a34a',
          badgeText: '#ffffff',
          titleColor: isDark ? '#6ee7b7' : '#15803d',
          accentGlow: 'rgba(16, 185, 129, 0.3)',
        };
      case 'Partially Occupied':
        return {
          fill: isDark ? '#082f49' : '#f0f9ff',
          stroke: isSelected ? (isDark ? '#38bdf8' : '#0284c7') : (isDark ? '#0284c7' : '#0369a1'),
          opacity: 1,
          strokeWidth: isSelected ? 3.5 : 2,
          badgeBg: isDark ? '#0369a1' : '#0284c7',
          badgeText: '#ffffff',
          titleColor: isDark ? '#7dd3fc' : '#0369a1',
          accentGlow: 'rgba(2, 132, 199, 0.3)',
        };
      case 'Fully Occupied':
        return {
          fill: isDark ? '#1e1b4b' : '#faf5ff',
          stroke: isSelected ? (isDark ? '#818cf8' : '#6366f1') : (isDark ? '#4338ca' : '#4f46e5'),
          opacity: 1,
          strokeWidth: isSelected ? 3.5 : 2,
          badgeBg: isDark ? '#3730a3' : '#4f46e5',
          badgeText: isDark ? '#c7d2fe' : '#ffffff',
          titleColor: isDark ? '#a5b4fc' : '#4338ca',
          accentGlow: 'rgba(99, 102, 241, 0.25)',
        };
      case 'Maintenance':
        return {
          fill: isDark ? '#451a03' : '#fffbeb',
          stroke: isSelected ? (isDark ? '#fbbf24' : '#d97706') : (isDark ? '#d97706' : '#b45309'),
          opacity: 1,
          strokeWidth: isSelected ? 3.5 : 2,
          badgeBg: isDark ? '#b45309' : '#d97706',
          badgeText: '#ffffff',
          titleColor: isDark ? '#fcd34d' : '#b45309',
          accentGlow: 'rgba(217, 119, 6, 0.3)',
        };
      default:
        return {
          fill: isDark ? '#0f172a' : '#f8fafc',
          stroke: isSelected ? '#94a3b8' : (isDark ? '#334155' : '#cbd5e1'),
          opacity: 1,
          strokeWidth: isSelected ? 3.5 : 1.5,
          badgeBg: isDark ? '#334155' : '#e2e8f0',
          badgeText: isDark ? '#cbd5e1' : '#475569',
          titleColor: isDark ? '#cbd5e1' : '#334155',
          accentGlow: 'transparent',
        };
    }
  };

  // Helper to render architectural beds inside room SVG
  const renderBedsInRoom = (
    room: Room,
    roomX: number,
    roomY: number,
    roomW: number,
    roomH: number,
    isTopWing: boolean,
    isMyRoom: boolean
  ) => {
    const totalBeds = room.capacity;
    const occupiedCount = room.currentOccupancy;
    const bedWidth = 36;
    const bedHeight = 60;
    const bedPadding = 16;

    // Calculate bed positions based on room capacity (Single, Double, Triple)
    const bedPositions: { x: number; y: number }[] = [];

    if (totalBeds === 1) {
      // Single room: 1 bed on West wall
      const yPos = isTopWing ? roomY + 36 : roomY + roomH - bedHeight - 36;
      bedPositions.push({ x: roomX + bedPadding, y: yPos });
    } else if (totalBeds === 2) {
      // Double room: 2 beds (left & right)
      const yPos = isTopWing ? roomY + 36 : roomY + roomH - bedHeight - 36;
      bedPositions.push({ x: roomX + bedPadding + 8, y: yPos });
      bedPositions.push({ x: roomX + roomW - bedWidth - bedPadding - 8, y: yPos });
    } else {
      // Triple room: 3 beds (West, Center, East)
      const yPos = isTopWing ? roomY + 36 : roomY + roomH - bedHeight - 36;
      const spacing = (roomW - bedPadding * 2 - bedWidth * 3) / 2;
      bedPositions.push({ x: roomX + bedPadding, y: yPos });
      bedPositions.push({ x: roomX + bedPadding + bedWidth + spacing, y: yPos });
      bedPositions.push({ x: roomX + roomW - bedWidth - bedPadding, y: yPos });
    }

    return (
      <g className="room-beds">
        {bedPositions.map((pos, idx) => {
          const bedIndex = idx + 1;
          const isOccupied = bedIndex <= occupiedCount;
          const isUserAssignedBed = isMyRoom && bedIndex === 1; // Highlight user bed

          return (
            <g key={`bed-${room.roomId}-${idx}`}>
              {/* Bed Outer Frame */}
              <rect
                x={pos.x}
                y={pos.y}
                width={bedWidth}
                height={bedHeight}
                rx={4}
                fill={
                  isUserAssignedBed
                    ? '#0d9488'
                    : isOccupied
                    ? '#1e293b'
                    : 'rgba(16, 185, 129, 0.08)'
                }
                stroke={
                  isUserAssignedBed
                    ? '#2dd4bf'
                    : isOccupied
                    ? '#475569'
                    : '#10b981'
                }
                strokeWidth={isUserAssignedBed ? 2 : 1.2}
                strokeDasharray={isOccupied || isUserAssignedBed ? 'none' : '3 2'}
              />

              {/* Pillow representation */}
              <rect
                x={pos.x + 4}
                y={isTopWing ? pos.y + 4 : pos.y + bedHeight - 16}
                width={bedWidth - 8}
                height={12}
                rx={2.5}
                fill={
                  isUserAssignedBed
                    ? '#14b8a6'
                    : isOccupied
                    ? '#334155'
                    : 'rgba(16, 185, 129, 0.15)'
                }
                stroke={
                  isUserAssignedBed
                    ? '#5eead4'
                    : isOccupied
                    ? '#64748b'
                    : '#10b981'
                }
                strokeWidth={0.8}
              />

              {/* Bed Sheet crease fold */}
              <line
                x1={pos.x + 3}
                y1={isTopWing ? pos.y + 22 : pos.y + bedHeight - 22}
                x2={pos.x + bedWidth - 3}
                y2={isTopWing ? pos.y + 22 : pos.y + bedHeight - 22}
                stroke={
                  isUserAssignedBed
                    ? '#5eead4'
                    : isOccupied
                    ? '#475569'
                    : 'rgba(16, 185, 129, 0.3)'
                }
                strokeWidth={1}
                strokeDasharray="2 2"
              />

              {/* Bed Label / Tag */}
              <text
                x={pos.x + bedWidth / 2}
                y={isTopWing ? pos.y + 42 : pos.y + 28}
                textAnchor="middle"
                fontSize={9}
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                fontWeight="700"
                fill={
                  isUserAssignedBed
                    ? '#ffffff'
                    : isOccupied
                    ? '#94a3b8'
                    : '#34d399'
                }
              >
                {isUserAssignedBed ? 'YOU' : `B${bedIndex}`}
              </text>
            </g>
          );
        })}

        {/* Study Table & Lamp architectural symbol */}
        <rect
          x={roomX + (isTopWing ? 14 : roomW - 48)}
          y={isTopWing ? roomY + roomH - 42 : roomY + 14}
          width={34}
          height={20}
          rx={2}
          fill="#172033"
          stroke="#334155"
          strokeWidth={1}
        />
        <circle
          cx={roomX + (isTopWing ? 22 : roomW - 40)}
          cy={isTopWing ? roomY + roomH - 32 : roomY + 24}
          r={3}
          fill="#38bdf8"
          opacity={0.8}
        />
        <text
          x={roomX + (isTopWing ? 31 : roomW - 31)}
          y={isTopWing ? roomY + roomH - 29 : roomY + 27}
          fontSize={7}
          fill="#64748b"
          fontFamily="ui-monospace, monospace"
        >
          DESK
        </text>

        {/* Wardrobe Storage Cabinet symbol */}
        <rect
          x={roomX + (isTopWing ? roomW - 48 : 14)}
          y={isTopWing ? roomY + roomH - 42 : roomY + 14}
          width={34}
          height={20}
          rx={2}
          fill="#172033"
          stroke="#334155"
          strokeWidth={1}
        />
        {/* Wardrobe double door line */}
        <line
          x1={roomX + (isTopWing ? roomW - 31 : 31)}
          y1={isTopWing ? roomY + roomH - 42 : roomY + 14}
          x2={roomX + (isTopWing ? roomW - 31 : 31)}
          y2={isTopWing ? roomY + roomH - 22 : roomY + 34}
          stroke="#475569"
          strokeWidth={1}
        />
        <text
          x={roomX + (isTopWing ? roomW - 31 : 31)}
          y={isTopWing ? roomY + roomH - 28 : roomY + 28}
          textAnchor="middle"
          fontSize={7}
          fill="#64748b"
          fontFamily="ui-monospace, monospace"
        >
          ALMIRAH
        </text>
      </g>
    );
  };

  // Helper to render authentic architectural door swing
  const renderDoorSwing = (
    doorX: number,
    doorY: number,
    doorWidth: number,
    orientation: 'top-room' | 'bottom-room'
  ) => {
    if (orientation === 'top-room') {
      // Door opens inward into top room from corridor (swings up-right)
      const hingeX = doorX;
      const hingeY = doorY;
      const openEndX = doorX + doorWidth * 0.707;
      const openEndY = doorY - doorWidth * 0.707;

      return (
        <g className="door-symbol">
          {/* Wall gap line cleared by door */}
          <line x1={doorX} y1={doorY} x2={doorX + doorWidth} y2={doorY} stroke="#090d16" strokeWidth={5} />
          {/* Door leaf line */}
          <line x1={hingeX} y1={hingeY} x2={openEndX} y2={openEndY} stroke="#e2e8f0" strokeWidth={2} />
          {/* Door swing arc (dashed) */}
          <path
            d={`M ${doorX + doorWidth} ${doorY} A ${doorWidth} ${doorWidth} 0 0 0 ${openEndX} ${openEndY}`}
            fill="none"
            stroke="#94a3b8"
            strokeWidth={1.2}
            strokeDasharray="2 2"
          />
          {/* Door hinge dot */}
          <circle cx={hingeX} cy={hingeY} r={2} fill="#38bdf8" />
        </g>
      );
    } else {
      // Door opens inward into bottom room from corridor (swings down-right)
      const hingeX = doorX;
      const hingeY = doorY;
      const openEndX = doorX + doorWidth * 0.707;
      const openEndY = doorY + doorWidth * 0.707;

      return (
        <g className="door-symbol">
          {/* Wall gap line cleared by door */}
          <line x1={doorX} y1={doorY} x2={doorX + doorWidth} y2={doorY} stroke="#090d16" strokeWidth={5} />
          {/* Door leaf line */}
          <line x1={hingeX} y1={hingeY} x2={openEndX} y2={openEndY} stroke="#e2e8f0" strokeWidth={2} />
          {/* Door swing arc (dashed) */}
          <path
            d={`M ${doorX + doorWidth} ${doorY} A ${doorWidth} ${doorWidth} 0 0 1 ${openEndX} ${openEndY}`}
            fill="none"
            stroke="#94a3b8"
            strokeWidth={1.2}
            strokeDasharray="2 2"
          />
          {/* Door hinge dot */}
          <circle cx={hingeX} cy={hingeY} r={2} fill="#38bdf8" />
        </g>
      );
    }
  };

  // Helper to render architectural windows along exterior perimeter
  const renderArchitecturalWindow = (x: number, y: number, width: number, isTop: boolean) => {
    return (
      <g className="window-symbol">
        {/* Exterior window opening */}
        <rect
          x={x}
          y={isTop ? y - 3 : y - 2}
          width={width}
          height={6}
          fill="#0c4a6e"
          stroke="#38bdf8"
          strokeWidth={1.5}
        />
        {/* Double glass panes line */}
        <line
          x1={x + 4}
          y1={y}
          x2={x + width - 4}
          y2={y}
          stroke="#7dd3fc"
          strokeWidth={1.5}
          strokeDasharray="8 3"
        />
      </g>
    );
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* 1. Header & Controls Console */}
      <div className="bg-[#0f172a] rounded-3xl p-5 border border-slate-800 shadow-xl space-y-4">
        {/* Title, Badge & Hostel Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
                <MapPin className="w-4 h-4" />
              </span>
              <h2 className="text-base font-bold text-slate-100 font-mono tracking-wide flex items-center gap-2">
                <span>{portal === 'admin' ? 'Interactive 2D Hostel Floor Plan' : 'Interactive 2D Hostel Floor Map'}</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  {portal === 'admin' ? 'Administrative Operations' : 'Architectural Blueprint v2.0'}
                </span>
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              {portal === 'admin'
                ? 'Hostel-wide room occupancy, availability, and maintenance overview across residential blocks'
                : 'High-fidelity spatial floor plan with live berth allocations, corridor navigation, and resident telemetry'}
            </p>
          </div>

          {/* Quick Actions & Block Selector */}
          <div className="flex items-center flex-wrap gap-2">
            {portal === 'student' && currentUserRoom && (
              <button
                onClick={handleLocateMyRoom}
                className="px-3 py-1.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                title="Jump directly to your room on this floor plan"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Locate My Room ({currentUserRoom})</span>
              </button>
            )}

            {/* Block Selector Tabs - Girls Hostel Blocks A-E exclusively */}
            <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800">
              {activeGirlsHostels.map((hostel) => (
                <button
                  key={hostel.id}
                  onClick={() => {
                    setSelectedBlockId(hostel.id);
                    setSelectedRoomNumber(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all ${
                    selectedBlockId === hostel.id
                      ? 'bg-teal-500 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {hostel.code || (hostel.blockId ? `BLOCK ${hostel.blockId}` : hostel.name)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Floor Selection & Search Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          {/* Floor Level Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <span className="text-slate-400 font-mono text-[11px] font-semibold shrink-0">
              FLOOR LEVEL:
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {[
                { level: 0, label: 'GROUND' },
                { level: 1, label: 'FIRST' },
                { level: 2, label: 'SECOND' },
                { level: 3, label: 'THIRD' },
              ].map((f) => (
                <button
                  key={f.level}
                  onClick={() => {
                    setSelectedFloor(f.level);
                    setSelectedRoomNumber(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold transition-all ${
                    selectedFloor === f.level
                      ? 'bg-teal-500 text-white shadow-xs'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search, Status & Type Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search room (e.g. 203)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-700 bg-slate-900 text-slate-100 outline-none w-44 focus:ring-1 focus:ring-teal-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-1.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 outline-none font-mono text-[11px]"
            >
              <option value="ALL">All Statuses</option>
              <option value="Available">Available Only</option>
              <option value="Partially Occupied">Partially Occupied</option>
              <option value="Fully Occupied">Full Only</option>
              <option value="Maintenance">Under Maintenance</option>
            </select>

            {/* Room Type Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="p-1.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 outline-none font-mono text-[11px]"
            >
              <option value="ALL">All Layouts</option>
              <option value="Single">Single Bed</option>
              <option value="Double">Double Sharing</option>
              <option value="Triple">Triple Sharing</option>
            </select>

            {/* Zoom & Pan Controls */}
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
              <button
                onClick={() => handleZoom('out')}
                className="p-1 text-slate-400 hover:text-slate-200 rounded"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleZoom('reset')}
                className="px-1.5 py-0.5 text-[10px] font-mono text-slate-300 hover:text-white"
                title="Reset Zoom & Pan"
              >
                {Math.round(zoomLevel * 100)}%
              </button>
              <button
                onClick={() => handleZoom('in')}
                className="p-1 text-slate-400 hover:text-slate-200 rounded"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* MAP ARCHITECTURAL LEGEND & CENSUS */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono font-semibold text-slate-300">BLUEPRINT KEY:</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              <span>Available Berth</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" />
              <span>Partially Occupied</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
              <span>Fully Occupied</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
              <span>Maintenance Flag</span>
            </div>
            {portal === 'student' && currentUserRoom && (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-teal-400" />
                <span>My Room ({currentUserRoom})</span>
              </div>
            )}
            {portal === 'admin' && (
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm border border-teal-400 bg-teal-500/20" />
                <span>Selected Room</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="text-slate-400">
              Occupancy: <strong className="text-slate-200">{floorStats.occupiedBeds}</strong> / {floorStats.totalBeds} Berths ({floorStats.totalBeds > 0 ? Math.round((floorStats.occupiedBeds / floorStats.totalBeds) * 100) : 0}%)
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main 2D Floor Plan Canvas + Slide-Over Room Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 2D Canvas Viewport */}
        <div className={`transition-all duration-200 ${selectedRoom && isInspectorOpen ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
          <div className="bg-[#090d16] rounded-3xl border border-slate-800 shadow-2xl overflow-hidden relative">
            {/* Blueprint Header Bar */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#0f172a]/90 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
                <span className="font-bold text-slate-100 font-mono tracking-wide">
                  {activeHostel.name} · Floor {selectedFloor} Plan
                </span>
                <span className="text-slate-400 hidden sm:inline">· Spatial Scale 1:100 Metric</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1">
                  <Move className="w-3 h-3 text-slate-500" /> Drag to Pan
                </span>
                <span className="text-teal-400 font-semibold">Click room to inspect</span>
              </div>
            </div>

            {/* Scrollable / Draggable SVG Blueprint Container */}
            <div
              ref={svgContainerRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className={`p-4 sm:p-6 overflow-auto cursor-grab ${isDragging ? 'cursor-grabbing select-none' : ''}`}
              style={{ minHeight: '600px' }}
            >
              <div
                style={{
                  transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                  transformOrigin: 'top center',
                  transition: isDragging ? 'none' : 'transform 0.15s ease-out',
                }}
                className="w-full flex justify-center"
              >
                {/* Genuine 2D Architectural SVG Floor Plan */}
                <svg
                  viewBox="0 0 1200 700"
                  className="w-full max-w-[1100px] h-auto drop-shadow-2xl"
                  style={{ minWidth: '850px' }}
                >
                  <defs>
                    {/* Architectural Floor Grid Pattern */}
                    <pattern id="archGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                      <rect width="20" height="20" fill="none" />
                      <path d="M 20 0 L 0 0 0 20" fill="none" stroke={isDark ? "#1e293b" : "#e2e8f0"} strokeWidth="0.5" opacity="0.6" />
                    </pattern>

                    {/* Corridor Tile Pattern */}
                    <pattern id="corridorHatch" width="40" height="40" patternUnits="userSpaceOnUse">
                      <line x1="0" y1="0" x2="40" y2="40" stroke={isDark ? "#1e293b" : "#e2e8f0"} strokeWidth="0.8" opacity="0.5" />
                      <line x1="40" y1="0" x2="0" y2="40" stroke={isDark ? "#1e293b" : "#e2e8f0"} strokeWidth="0.8" opacity="0.5" />
                    </pattern>

                    {/* Atrium Garden Skylight Hatch */}
                    <pattern id="atriumHatch" width="24" height="24" patternUnits="userSpaceOnUse">
                      <rect width="24" height="24" fill={isDark ? "#042f2e" : "#f0fdfa"} opacity="0.4" />
                      <path d="M 0 12 L 12 0 L 24 12 L 12 24 Z" fill="none" stroke="#0d9488" strokeWidth="0.75" opacity="0.4" />
                    </pattern>

                    {/* Staircase Hatch */}
                    <pattern id="stairLines" width="10" height="14" patternUnits="userSpaceOnUse">
                      <line x1="0" y1="0" x2="10" y2="0" stroke={isDark ? "#475569" : "#94a3b8"} strokeWidth="1.2" />
                    </pattern>

                    {/* Glow filter for selected & my room */}
                    <filter id="tealGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="6" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* 1. BUILDING FOUNDATION & BACKGROUND SLAB */}
                  <rect x="20" y="20" width="1160" height="660" rx="16" fill={isDark ? "#090d16" : "#f8fafc"} />
                  <rect x="40" y="40" width="1120" height="620" rx="8" fill="url(#archGrid)" />

                  {/* Exterior Perimeter Concrete Walls (Thick double line standard) */}
                  <rect
                    x="40"
                    y="40"
                    width="1120"
                    height="620"
                    rx="6"
                    fill="none"
                    stroke={isDark ? "#1e293b" : "#cbd5e1"}
                    strokeWidth="8"
                  />
                  <rect
                    x="37"
                    y="37"
                    width="1126"
                    height="626"
                    rx="8"
                    fill="none"
                    stroke={isDark ? "#334155" : "#94a3b8"}
                    strokeWidth="2"
                  />

                  {/* 2. WEST SERVICE CORE (Staircase + Emergency Exit) */}
                  <g id="west-service-core">
                    <rect x="44" y="44" width="132" height="212" fill="#0f172a" stroke="#334155" strokeWidth="2.5" />
                    {/* Stair Treads */}
                    {Array.from({ length: 12 }).map((_, sIdx) => (
                      <line
                        key={`w-stair-${sIdx}`}
                        x1="52"
                        y1={58 + sIdx * 15}
                        x2="168"
                        y2={58 + sIdx * 15}
                        stroke="#475569"
                        strokeWidth="1.5"
                      />
                    ))}
                    {/* Stair flight dividing line */}
                    <line x1="110" y1="52" x2="110" y2="242" stroke="#64748b" strokeWidth="2" strokeDasharray="4 2" />
                    {/* Direction Arrow */}
                    <path d="M 80 230 L 80 70 L 74 80 M 80 70 L 86 80" fill="none" stroke="#38bdf8" strokeWidth="2" />
                    <text x="110" y="248" textAnchor="middle" fontSize={10} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#94a3b8">
                      FIRE STAIRS A
                    </text>
                  </g>

                  {/* 3. EAST SERVICE CORE (Elevators + Service Stairs) */}
                  <g id="east-service-core">
                    {/* Elevator 1 */}
                    <rect x="1024" y="44" width="62" height="98" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                    <line x1="1024" y1="44" x2="1086" y2="142" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="1086" y1="44" x2="1024" y2="142" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="1055" y="98" textAnchor="middle" fontSize={9} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#38bdf8">
                      LIFT 01
                    </text>

                    {/* Elevator 2 */}
                    <rect x="1092" y="44" width="64" height="98" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                    <line x1="1092" y1="44" x2="1156" y2="142" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="1156" y1="44" x2="1092" y2="142" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="1124" y="98" textAnchor="middle" fontSize={9} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#38bdf8">
                      LIFT 02
                    </text>

                    {/* East Fire Stairs */}
                    <rect x="1024" y="148" width="132" height="108" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                    {Array.from({ length: 6 }).map((_, sIdx) => (
                      <line
                        key={`e-stair-${sIdx}`}
                        x1="1032"
                        y1={160 + sIdx * 14}
                        x2="1148"
                        y2={160 + sIdx * 14}
                        stroke="#475569"
                        strokeWidth="1.5"
                      />
                    ))}
                    <text x="1090" y="248" textAnchor="middle" fontSize={10} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#94a3b8">
                      FIRE STAIRS B
                    </text>
                  </g>

                  {/* 4. NORTH WING RESIDENTIAL ROOMS (Top Corridor) */}
                  <g id="north-wing-rooms">
                    {topRooms.map((room, idx) => {
                      const roomCount = topRooms.length || 3;
                      const availableWidth = 840;
                      const roomW = availableWidth / roomCount;
                      const roomX = 180 + idx * roomW;
                      const roomY = 44;
                      const roomH = 212;

                      const isMyRoom = portal === 'student' && Boolean(currentUserRoom) && room.roomNumber === currentUserRoom;
                      const isSelected = selectedRoomNumber === room.roomNumber;
                      const isHighlighted = highlightedRoomNumber === room.roomNumber;
                      const isDimmed = searchQuery || statusFilter !== 'ALL' || typeFilter !== 'ALL'
                        ? !filteredRoomNumbers.has(room.roomNumber)
                        : false;

                      const visuals = getRoomVisuals(room, isMyRoom, isSelected, isHighlighted, isDimmed);
                      const roomIssues = complaints.filter(
                        (c) => c.roomNumber === room.roomNumber && c.status !== 'RESOLVED'
                      );

                      // Door position on South wall (facing corridor at y: 256)
                      const doorW = 34;
                      const doorX = roomX + roomW - doorW - 14;

                      return (
                        <g
                          key={room.roomId}
                          onClick={() => {
                            setSelectedRoomNumber(room.roomNumber);
                            setIsInspectorOpen(true);
                          }}
                          onMouseEnter={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top - 12 });
                            setHoveredRoom(room);
                          }}
                          onMouseLeave={() => setHoveredRoom(null)}
                          className="cursor-pointer transition-all duration-150"
                        >
                          {/* Pulsing Beacon Ring if Highlighted */}
                          {isHighlighted && (
                            <rect
                              x={roomX - 3}
                              y={roomY - 3}
                              width={roomW + 6}
                              height={roomH + 6}
                              rx={6}
                              fill="none"
                              stroke="#2dd4bf"
                              strokeWidth={4}
                              className="animate-pulse"
                            />
                          )}

                          {/* Room Base Floor Slab */}
                          <rect
                            x={roomX}
                            y={roomY}
                            width={roomW}
                            height={roomH}
                            fill={visuals.fill}
                            stroke={visuals.stroke}
                            strokeWidth={visuals.strokeWidth}
                            opacity={visuals.opacity}
                          />

                          {/* Architectural Exterior Window on North Wall */}
                          {renderArchitecturalWindow(roomX + 30, roomY, roomW - 60, true)}

                          {/* Architectural Beds Inside Room */}
                          {renderBedsInRoom(room, roomX, roomY, roomW, roomH, true, isMyRoom)}

                          {/* Door Swing into Room from Corridor */}
                          {renderDoorSwing(doorX, roomY + roomH, doorW, 'top-room')}

                          {/* Room Metadata Plate */}
                          <rect
                            x={roomX + 14}
                            y={roomY + roomH - 46}
                            width={roomW - 70}
                            height={34}
                            rx={4}
                            fill="#090d16"
                            stroke="#334155"
                            strokeWidth={1}
                            opacity={0.9}
                          />

                          {/* Room Number */}
                          <text
                            x={roomX + 22}
                            y={roomY + roomH - 28}
                            fontFamily="ui-monospace, SFMono-Regular, monospace"
                            fontWeight="800"
                            fontSize={13}
                            fill={visuals.titleColor}
                          >
                            RM {room.roomNumber}
                          </text>

                          {/* Capacity Tag */}
                          <text
                            x={roomX + 22}
                            y={roomY + roomH - 16}
                            fontFamily="ui-monospace, monospace"
                            fontSize={8.5}
                            fontWeight="600"
                            fill="#94a3b8"
                          >
                            {room.roomType.toUpperCase()} · {room.currentOccupancy}/{room.capacity} OCC
                          </text>

                          {/* Status Badge Pill */}
                          <rect
                            x={roomX + roomW - 64}
                            y={roomY + 12}
                            width={54}
                            height={15}
                            rx={3}
                            fill={visuals.badgeBg}
                          />
                          <text
                            x={roomX + roomW - 37}
                            y={roomY + 22.5}
                            textAnchor="middle"
                            fontFamily="ui-monospace, monospace"
                            fontWeight="800"
                            fontSize={7.5}
                            fill={visuals.badgeText}
                          >
                            {room.status === 'Partially Occupied'
                              ? 'PARTIAL'
                              : room.status === 'Fully Occupied'
                              ? 'FULL'
                              : room.status.toUpperCase()}
                          </text>

                          {/* Maintenance Alert Indicator */}
                          {roomIssues.length > 0 && (
                            <g>
                              <circle cx={roomX + 22} cy={roomY + 20} r={7} fill="#b45309" />
                              <text
                                x={roomX + 22}
                                y={roomY + 23}
                                textAnchor="middle"
                                fontSize={8}
                                fontWeight="bold"
                                fill="#ffffff"
                              >
                                !
                              </text>
                            </g>
                          )}

                          {/* "MY ROOM" Indicator */}
                          {isMyRoom && (
                            <g>
                              <rect
                                x={roomX + roomW / 2 - 34}
                                y={roomY + 12}
                                width={68}
                                height={16}
                                rx={4}
                                fill="#0d9488"
                                stroke="#2dd4bf"
                                strokeWidth={1}
                              />
                              <text
                                x={roomX + roomW / 2}
                                y={roomY + 23}
                                textAnchor="middle"
                                fontFamily="ui-monospace, monospace"
                                fontWeight="800"
                                fontSize={8}
                                fill="#ffffff"
                              >
                                ★ MY ROOM
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </g>

                  {/* 5. CENTRAL CORRIDOR SPINE & COMMON CORE FACILITIES */}
                  <g id="central-corridor-spine">
                    {/* Corridor Walkway Base with Texture */}
                    <rect x="44" y="258" width="1112" height="182" fill={isDark ? "#090d16" : "#f1f5f9"} />
                    <rect x="44" y="258" width="1112" height="182" fill="url(#corridorHatch)" />

                    {/* Corridor Center Walkway Guide Lines */}
                    <line x1="50" y1="280" x2="1150" y2="280" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="6 6" />
                    <line x1="50" y1="418" x2="1150" y2="418" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="6 6" />

                    {/* West Egress Door */}
                    <line x1="178" y1="264" x2="178" y2="304" stroke="#10b981" strokeWidth="3" />
                    <text x="160" y="296" textAnchor="end" fontSize={8} fontFamily="ui-monospace, monospace" fill="#10b981">
                      EXIT ◄
                    </text>

                    {/* East Egress Door */}
                    <line x1="1022" y1="394" x2="1022" y2="434" stroke="#10b981" strokeWidth="3" />
                    <text x="1038" y="426" fontSize={8} fontFamily="ui-monospace, monospace" fill="#10b981">
                      ► EXIT
                    </text>

                    {/* CENTRAL ISLAND 1: WASHROOMS / ABLUTION COMPLEX (x: 184 to 384) */}
                    <g id="washroom-complex">
                      <rect x="184" y="296" width="194" height="106" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                      {/* Sub-divider Men / Women */}
                      <line x1="281" y1="296" x2="281" y2="402" stroke="#334155" strokeWidth="1.5" strokeDasharray="2 2" />

                      {/* WC Cubicles (Men's side) */}
                      <rect x="190" y="302" width="26" height="30" fill="#172033" stroke="#475569" strokeWidth="1" />
                      <circle cx="203" cy="317" r="7" fill="none" stroke="#64748b" strokeWidth="1" />

                      <rect x="190" y="336" width="26" height="30" fill="#172033" stroke="#475569" strokeWidth="1" />
                      <circle cx="203" cy="351" r="7" fill="none" stroke="#64748b" strokeWidth="1" />

                      {/* Basins */}
                      <ellipse cx="255" cy="316" rx="6" ry="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <ellipse cx="255" cy="342" rx="6" ry="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />

                      {/* WC Cubicles (Women's side) */}
                      <rect x="346" y="302" width="26" height="30" fill="#172033" stroke="#475569" strokeWidth="1" />
                      <circle cx="359" cy="317" r="7" fill="none" stroke="#64748b" strokeWidth="1" />

                      <rect x="346" y="336" width="26" height="30" fill="#172033" stroke="#475569" strokeWidth="1" />
                      <circle cx="359" cy="351" r="7" fill="none" stroke="#64748b" strokeWidth="1" />

                      <ellipse cx="308" cy="316" rx="6" ry="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                      <ellipse cx="308" cy="342" rx="6" ry="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />

                      <text x="281" y="388" textAnchor="middle" fontSize={9} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#7dd3fc">
                        RESTROOMS & WASHROOMS
                      </text>
                    </g>

                    {/* CENTRAL ISLAND 2: OPEN COURTYARD / ATRIUM & STUDY COMMONS (x: 400 to 790) */}
                    <g id="atrium-study-commons">
                      {/* Atrium Ground & Skylight */}
                      <rect x="400" y="296" width="390" height="106" rx="4" fill="url(#atriumHatch)" stroke="#0d9488" strokeWidth="1.5" />

                      {/* Central Communal Study Table */}
                      <rect x="490" y="332" width="180" height="34" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                      <text x="580" y="353" textAnchor="middle" fontSize={9} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#5eead4">
                        COMMUNAL STUDY TABLE
                      </text>

                      {/* 6 Study Stools / Chairs */}
                      {[-70, -28, 14, 56].map((offset, idx) => (
                        <g key={`stool-${idx}`}>
                          <circle cx={580 + offset} cy={323} r={5} fill="#1e293b" stroke="#5eead4" strokeWidth="1" />
                          <circle cx={580 + offset} cy={375} r={5} fill="#1e293b" stroke="#5eead4" strokeWidth="1" />
                        </g>
                      ))}

                      {/* Planters / Architectural Greenery Pots */}
                      <circle cx="430" cy="349" r="14" fill="#064e3b" stroke="#10b981" strokeWidth="1.2" />
                      <circle cx="430" cy="349" r="6" fill="#10b981" />
                      <text x="430" y="386" textAnchor="middle" fontSize={7.5} fontFamily="ui-monospace, monospace" fill="#6ee7b7">
                        PLANTER
                      </text>

                      <circle cx="760" cy="349" r="14" fill="#064e3b" stroke="#10b981" strokeWidth="1.2" />
                      <circle cx="760" cy="349" r="6" fill="#10b981" />
                      <text x="760" y="386" textAnchor="middle" fontSize={7.5} fontFamily="ui-monospace, monospace" fill="#6ee7b7">
                        PLANTER
                      </text>

                      {/* Main Title of Zone */}
                      <text x="580" y="316" textAnchor="middle" fontSize={10} fontFamily="ui-monospace, monospace" fontWeight="800" fill="#2dd4bf" letterSpacing="1">
                        CENTRAL ATRIUM & STUDY COMMONS
                      </text>
                    </g>

                    {/* CENTRAL ISLAND 3: HYDRATION & VENDING STATION (x: 808 to 918) */}
                    <g id="hydration-station">
                      <rect x="808" y="296" width="108" height="106" rx="4" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                      {/* Water Dispenser Graphic */}
                      <rect x="822" y="312" width="28" height="34" rx="3" fill="#0284c7" stroke="#38bdf8" strokeWidth="1" />
                      <circle cx="836" cy="326" r="4" fill="#e0f2fe" />
                      {/* Vending Machine Graphic */}
                      <rect x="864" y="312" width="36" height="40" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
                      <rect x="869" y="316" width="26" height="16" fill="#38bdf8" opacity="0.4" />
                      <text x="862" y="386" textAnchor="middle" fontSize={8} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#38bdf8">
                        RO WATER & SNACKS
                      </text>
                    </g>

                    {/* CENTRAL ISLAND 4: ELECTRICAL & NETWORK RISER DUCT (x: 932 to 1014) */}
                    <g id="electrical-riser">
                      <rect x="932" y="296" width="82" height="106" rx="4" fill="#1e1b4b" stroke="#4338ca" strokeWidth="1.5" />
                      <line x1="932" y1="296" x2="1014" y2="402" stroke="#6366f1" strokeWidth="0.75" />
                      <line x1="1014" y1="296" x2="932" y2="402" stroke="#6366f1" strokeWidth="0.75" />
                      <rect x="948" y="342" width="50" height="18" fill="#0f172a" stroke="#6366f1" strokeWidth="1" />
                      <text x="973" y="355" textAnchor="middle" fontSize={7.5} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#a5b4fc">
                        E-PANEL
                      </text>
                    </g>

                    {/* Corridor Navigation Labels & Directional Arrows */}
                    <text x="110" y="274" fontSize={9} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#475569">
                      ◄ NORTH RESIDENTIAL CORRIDOR
                    </text>
                    <text x="1080" y="432" textAnchor="end" fontSize={9} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#475569">
                      SOUTH RESIDENTIAL CORRIDOR ►
                    </text>
                  </g>

                  {/* 6. SOUTH WING SERVICE UTILITIES (Laundry & Linen Store) */}
                  <g id="south-west-utility">
                    <rect x="44" y="442" width="132" height="214" fill="#0f172a" stroke="#334155" strokeWidth="2.5" />
                    {/* Washing Machine Icons */}
                    <rect x="56" y="460" width="34" height="34" rx="4" fill="#172033" stroke="#475569" strokeWidth="1" />
                    <circle cx="73" cy="477" r="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />

                    <rect x="100" y="460" width="34" height="34" rx="4" fill="#172033" stroke="#475569" strokeWidth="1" />
                    <circle cx="117" cy="477" r="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />

                    <rect x="56" y="506" width="34" height="34" rx="4" fill="#172033" stroke="#475569" strokeWidth="1" />
                    <circle cx="73" cy="523" r="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />

                    <rect x="100" y="506" width="34" height="34" rx="4" fill="#172033" stroke="#475569" strokeWidth="1" />
                    <circle cx="117" cy="523" r="10" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />

                    {/* Linen counter */}
                    <rect x="56" y="560" width="108" height="42" fill="#1e293b" stroke="#475569" strokeWidth="1" />
                    <text x="110" y="585" textAnchor="middle" fontSize={8} fontFamily="ui-monospace, monospace" fill="#94a3b8">
                      LINEN SUPPLY COUNTER
                    </text>

                    <text x="110" y="632" textAnchor="middle" fontSize={10} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#94a3b8">
                      LAUNDRY ROOM
                    </text>
                  </g>

                  {/* 7. SOUTH WING EAST EXIT / RECREATION DUCT */}
                  <g id="south-east-utility">
                    <rect x="1024" y="442" width="132" height="214" fill="#0f172a" stroke="#334155" strokeWidth="2.5" />
                    {/* Ping Pong / Table Tennis table layout */}
                    <rect x="1046" y="470" width="88" height="54" rx="3" fill="#042f2e" stroke="#10b981" strokeWidth="1.5" />
                    <line x1="1090" y1="470" x2="1090" y2="524" stroke="#ffffff" strokeWidth="1" />
                    <text x="1090" y="544" textAnchor="middle" fontSize={8} fontFamily="ui-monospace, monospace" fill="#6ee7b7">
                      TABLE TENNIS
                    </text>

                    <text x="1090" y="632" textAnchor="middle" fontSize={10} fontFamily="ui-monospace, monospace" fontWeight="700" fill="#94a3b8">
                      RECREATION BAY
                    </text>
                  </g>

                  {/* 8. SOUTH WING RESIDENTIAL ROOMS (Bottom Corridor) */}
                  <g id="south-wing-rooms">
                    {bottomRooms.map((room, idx) => {
                      const roomCount = bottomRooms.length || 3;
                      const availableWidth = 840;
                      const roomW = availableWidth / roomCount;
                      const roomX = 180 + idx * roomW;
                      const roomY = 442;
                      const roomH = 214;

                      const isMyRoom = portal === 'student' && Boolean(currentUserRoom) && room.roomNumber === currentUserRoom;
                      const isSelected = selectedRoomNumber === room.roomNumber;
                      const isHighlighted = highlightedRoomNumber === room.roomNumber;
                      const isDimmed = searchQuery || statusFilter !== 'ALL' || typeFilter !== 'ALL'
                        ? !filteredRoomNumbers.has(room.roomNumber)
                        : false;

                      const visuals = getRoomVisuals(room, isMyRoom, isSelected, isHighlighted, isDimmed);
                      const roomIssues = complaints.filter(
                        (c) => c.roomNumber === room.roomNumber && c.status !== 'RESOLVED'
                      );

                      // Door position on North wall (facing corridor at y: 442)
                      const doorW = 34;
                      const doorX = roomX + 16;

                      return (
                        <g
                          key={room.roomId}
                          onClick={() => {
                            setSelectedRoomNumber(room.roomNumber);
                            setIsInspectorOpen(true);
                          }}
                          onMouseEnter={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top - 12 });
                            setHoveredRoom(room);
                          }}
                          onMouseLeave={() => setHoveredRoom(null)}
                          className="cursor-pointer transition-all duration-150"
                        >
                          {/* Pulsing Beacon Ring if Highlighted */}
                          {isHighlighted && (
                            <rect
                              x={roomX - 3}
                              y={roomY - 3}
                              width={roomW + 6}
                              height={roomH + 6}
                              rx={6}
                              fill="none"
                              stroke="#2dd4bf"
                              strokeWidth={4}
                              className="animate-pulse"
                            />
                          )}

                          {/* Room Base Floor Slab */}
                          <rect
                            x={roomX}
                            y={roomY}
                            width={roomW}
                            height={roomH}
                            fill={visuals.fill}
                            stroke={visuals.stroke}
                            strokeWidth={visuals.strokeWidth}
                            opacity={visuals.opacity}
                          />

                          {/* Architectural Exterior Window on South Wall */}
                          {renderArchitecturalWindow(roomX + 30, roomY + roomH, roomW - 60, false)}

                          {/* Architectural Beds Inside Room */}
                          {renderBedsInRoom(room, roomX, roomY, roomW, roomH, false, isMyRoom)}

                          {/* Door Swing into Room from Corridor */}
                          {renderDoorSwing(doorX, roomY, doorW, 'bottom-room')}

                          {/* Room Metadata Plate */}
                          <rect
                            x={roomX + 14}
                            y={roomY + 12}
                            width={roomW - 70}
                            height={34}
                            rx={4}
                            fill="#090d16"
                            stroke="#334155"
                            strokeWidth={1}
                            opacity={0.9}
                          />

                          {/* Room Number */}
                          <text
                            x={roomX + 22}
                            y={roomY + 30}
                            fontFamily="ui-monospace, SFMono-Regular, monospace"
                            fontWeight="800"
                            fontSize={13}
                            fill={visuals.titleColor}
                          >
                            RM {room.roomNumber}
                          </text>

                          {/* Capacity Tag */}
                          <text
                            x={roomX + 22}
                            y={roomY + 42}
                            fontFamily="ui-monospace, monospace"
                            fontSize={8.5}
                            fontWeight="600"
                            fill="#94a3b8"
                          >
                            {room.roomType.toUpperCase()} · {room.currentOccupancy}/{room.capacity} OCC
                          </text>

                          {/* Status Badge Pill */}
                          <rect
                            x={roomX + roomW - 64}
                            y={roomY + roomH - 26}
                            width={54}
                            height={15}
                            rx={3}
                            fill={visuals.badgeBg}
                          />
                          <text
                            x={roomX + roomW - 37}
                            y={roomY + roomH - 15.5}
                            textAnchor="middle"
                            fontFamily="ui-monospace, monospace"
                            fontWeight="800"
                            fontSize={7.5}
                            fill={visuals.badgeText}
                          >
                            {room.status === 'Partially Occupied'
                              ? 'PARTIAL'
                              : room.status === 'Fully Occupied'
                              ? 'FULL'
                              : room.status.toUpperCase()}
                          </text>

                          {/* Maintenance Alert Indicator */}
                          {roomIssues.length > 0 && (
                            <g>
                              <circle cx={roomX + roomW - 20} cy={roomY + 24} r={7} fill="#b45309" />
                              <text
                                x={roomX + roomW - 20}
                                y={roomY + 27}
                                textAnchor="middle"
                                fontSize={8}
                                fontWeight="bold"
                                fill="#ffffff"
                              >
                                !
                              </text>
                            </g>
                          )}

                          {/* "MY ROOM" Indicator */}
                          {isMyRoom && (
                            <g>
                              <rect
                                x={roomX + roomW / 2 - 34}
                                y={roomY + roomH - 28}
                                width={68}
                                height={16}
                                rx={4}
                                fill="#0d9488"
                                stroke="#2dd4bf"
                                strokeWidth={1}
                              />
                              <text
                                x={roomX + roomW / 2}
                                y={roomY + roomH - 17}
                                textAnchor="middle"
                                fontFamily="ui-monospace, monospace"
                                fontWeight="800"
                                fontSize={8}
                                fill="#ffffff"
                              >
                                ★ MY ROOM
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </g>

                  {/* 9. ARCHITECTURAL NORTH ARROW & METRIC SCALE BAR */}
                  <g id="architectural-compass" transform="translate(1120, 70)">
                    <circle cx="0" cy="0" r="16" fill="#090d16" stroke="#334155" strokeWidth="1.5" />
                    {/* Compass North pointer */}
                    <polygon points="0,-13 4,0 0,-3 -4,0" fill="#38bdf8" />
                    <polygon points="0,13 4,0 0,3 -4,0" fill="#64748b" />
                    <text x="0" y="-18" textAnchor="middle" fontSize={8} fontFamily="ui-monospace, monospace" fontWeight="900" fill="#38bdf8">
                      N
                    </text>
                  </g>

                  {/* Scale Bar (10m) */}
                  <g id="scale-bar" transform="translate(48, 646)">
                    <line x1="0" y1="0" x2="80" y2="0" stroke="#64748b" strokeWidth="2" />
                    <line x1="0" y1="-4" x2="0" y2="4" stroke="#64748b" strokeWidth="2" />
                    <line x1="40" y1="-2" x2="40" y2="2" stroke="#64748b" strokeWidth="1.5" />
                    <line x1="80" y1="-4" x2="80" y2="4" stroke="#64748b" strokeWidth="2" />
                    <text x="40" y="-6" textAnchor="middle" fontSize={7} fontFamily="ui-monospace, monospace" fill="#94a3b8">
                      10 METERS
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Bottom Status Ticker */}
            <div className="px-5 py-2.5 bg-[#0f172a] border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Showing Floor {selectedFloor} Architecture: {topRooms.length + bottomRooms.length} Rooms Loaded</span>
              </div>
              <div className="flex items-center gap-3">
                <span>Dual Egress Stairwells Active</span>
                <span>·</span>
                <span>Both Elevator Hoists Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Responsive Slide-Over Room Details Inspector Drawer */}
        {selectedRoom && isInspectorOpen && (
          <div className="lg:col-span-4 bg-[#0f172a] rounded-3xl p-5 border border-slate-800 shadow-2xl space-y-4 animate-in slide-in-from-right-4 duration-200">
            {/* Header with Close */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold font-mono text-slate-100">
                    Room {selectedRoom.roomNumber}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                      selectedRoom.status === 'Available'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : selectedRoom.status === 'Partially Occupied'
                        ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                        : selectedRoom.status === 'Fully Occupied'
                        ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {selectedRoom.status}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {activeHostel.name.split(' ')[0]} · Floor {selectedRoom.floor} · {selectedRoom.roomType}
                </div>
              </div>

              <button
                onClick={() => setIsInspectorOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                title="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Metrics pills: Occupancy & Available Beds */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">OCCUPANCY</span>
                <span className="font-bold text-slate-100">
                  {selectedRoom.currentOccupancy} / {selectedRoom.capacity} Beds
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block text-[10px]">AVAILABLE BEDS</span>
                <span className="font-bold text-emerald-400">
                  {selectedRoom.capacity - selectedRoom.currentOccupancy} Vacant
                </span>
              </div>
            </div>

            {/* Inspector Navigation Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl text-xs">
              <button
                onClick={() => setActiveTabInInspector('occupants')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${
                  activeTabInInspector === 'occupants'
                    ? 'bg-slate-800 text-slate-100 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Occupants ({roomOccupants.length})
              </button>
              <button
                onClick={() => setActiveTabInInspector('amenities')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${
                  activeTabInInspector === 'amenities'
                    ? 'bg-slate-800 text-slate-100 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Amenities
              </button>
              <button
                onClick={() => setActiveTabInInspector('tickets')}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${
                  activeTabInInspector === 'tickets'
                    ? 'bg-slate-800 text-slate-100 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tickets ({roomComplaints.length})
              </button>
            </div>

            {/* TAB CONTENT: Occupants */}
            {activeTabInInspector === 'occupants' && (
              <div className="space-y-3 text-xs">
                {/* Visual Bed Grid */}
                <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <span className="text-[11px] font-semibold text-slate-400 block font-mono">
                    Berth Assignment Layout ({selectedRoom.currentOccupancy} of {selectedRoom.capacity} Occupied)
                  </span>

                  <div className="grid grid-cols-2 gap-2">
                    {Array.from({ length: selectedRoom.capacity }).map((_, bIdx) => {
                      const bedNum = bIdx + 1;
                      const resident = roomOccupants.find((o) => o.bedNumber === bedNum);

                      return (
                        <div
                          key={bedNum}
                          className={`p-2.5 rounded-xl border ${
                            resident
                              ? 'border-slate-700 bg-slate-800'
                              : 'border-dashed border-emerald-500/40 bg-emerald-950/20'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="font-mono font-bold text-slate-200">
                              Bed {bedNum}
                            </span>
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                resident
                                  ? 'bg-slate-700 text-slate-300'
                                  : 'bg-emerald-500/20 text-emerald-400'
                              }`}
                            >
                              {resident ? 'Occupied' : 'Vacant'}
                            </span>
                          </div>

                          {resident ? (
                            <div>
                              <div className="font-semibold text-slate-100 truncate">
                                {resident.name}
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono">
                                {resident.studentId}
                              </div>
                            </div>
                          ) : (
                            <div className="text-[10px] text-emerald-400 font-medium">
                              Ready for allocation
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Occupant Profiles List */}
                {roomOccupants.length > 0 ? (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {roomOccupants.map((student) => (
                      <div
                        key={student.studentId}
                        className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-3"
                      >
                        <img
                          src={student.photo}
                          alt={student.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-700"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-slate-100 truncate">
                            {student.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {student.course} · Sem {student.semester}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {student.phone}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No residents currently assigned to this room.
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: Amenities */}
            {activeTabInInspector === 'amenities' && (
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-teal-400" />
                    <div>
                      <div className="font-bold text-slate-100">Campus Wi-Fi 6</div>
                      <div className="text-[10px] text-slate-400">SSID: Campus_Hostel_5G (250 Mbps)</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">
                    Connected
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wind className="w-4 h-4 text-sky-400" />
                    <div>
                      <div className="font-bold text-slate-100">Climate Control</div>
                      <div className="text-[10px] text-slate-400">Inverter Split AC (22°C Optimal)</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">
                    Operational
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="font-bold text-slate-100">Power Backup</div>
                      <div className="text-[10px] text-slate-400">24/7 DG Inverter redundant line</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">
                    Active
                  </span>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Tickets */}
            {activeTabInInspector === 'tickets' && (
              <div className="space-y-2 text-xs max-h-56 overflow-y-auto pr-1">
                {roomComplaints.length > 0 ? (
                  roomComplaints.map((c) => (
                    <div
                      key={c.complaintId}
                      className="p-3 rounded-xl bg-slate-900 border border-slate-800"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono font-bold text-teal-400">
                          {c.complaintId}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-slate-800 text-slate-300">
                          {c.status}
                        </span>
                      </div>
                      <div className="font-semibold text-slate-100">
                        {c.category}: {c.description}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        Reported on {c.date} by {c.studentName}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No active maintenance tickets for this room.
                  </div>
                )}
              </div>
            )}

            {/* Actions Footer */}
            <div className="pt-3 border-t border-slate-800 space-y-2 text-xs">
              {onNavigateToRoom && (
                <button
                  onClick={() => onNavigateToRoom(selectedRoom.roomNumber)}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center justify-center gap-2 transition-colors border border-slate-700"
                >
                  <Eye className="w-4 h-4 text-teal-400" />
                  <span>View Full Room Details</span>
                </button>
              )}

              {portal === 'admin' && selectedRoom.currentOccupancy < selectedRoom.capacity && onAllocateBed && (
                <button
                  onClick={() => onAllocateBed(selectedRoom)}
                  className="w-full py-2.5 px-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Allocate Bed in Room {selectedRoom.roomNumber}</span>
                </button>
              )}

              {onReportIssue && (
                <button
                  onClick={() => onReportIssue(selectedRoom.roomNumber)}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-semibold flex items-center justify-center gap-2 transition-colors border border-slate-700"
                >
                  <Wrench className="w-4 h-4" />
                  <span>Report Maintenance Issue</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Floating Hover Tooltip for Desktop */}
      {hoveredRoom && (
        <div
          className="hidden md:block fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2 bg-[#090d16] text-white p-3 rounded-2xl border border-teal-500/40 shadow-2xl backdrop-blur-md text-xs space-y-1 w-52 animate-in fade-in zoom-in-95 duration-100"
          style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
        >
          <div className="flex items-center justify-between font-mono font-bold text-slate-100">
            <span>ROOM {hoveredRoom.roomNumber}</span>
            <span
              className={`text-[9px] px-1.5 py-0.5 rounded ${
                hoveredRoom.status === 'Available'
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : hoveredRoom.status === 'Partially Occupied'
                  ? 'bg-sky-500/20 text-sky-400'
                  : hoveredRoom.status === 'Fully Occupied'
                  ? 'bg-indigo-500/20 text-indigo-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              {hoveredRoom.status}
            </span>
          </div>
          <div className="text-[11px] text-slate-400">{hoveredRoom.roomType} Layout</div>
          <div className="text-[11px] font-mono font-semibold text-slate-200">
            {hoveredRoom.currentOccupancy}/{hoveredRoom.capacity} Berths Occupied
          </div>
          <div className="text-[10px] text-teal-400 font-mono">
            {hoveredRoom.capacity - hoveredRoom.currentOccupancy} Bed(s) Available
          </div>
          <div className="text-[9px] text-slate-500 italic pt-1 border-t border-slate-800">
            Click to inspect occupants & amenities
          </div>
        </div>
      )}
    </div>
  );
};

export default HostelMap2D;
