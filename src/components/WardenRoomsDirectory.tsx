import React, { useState, useMemo } from 'react';
import {
  Layers,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Users,
  BedDouble,
  X,
  MapPin,
  Eye,
  Building,
  Info,
  Clock,
  RotateCcw,
  Sparkles,
  Phone,
  GraduationCap,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { Room, Hostel, Student, Bed } from '../types';
import { formatCurrency } from '../utils/helpers';
import { getFloorName } from '../utils/hostelConfig';

interface WardenRoomsDirectoryProps {
  rooms: Room[];
  hostels: Hostel[];
  students: Student[];
  onViewOnMap?: (roomNumber: string) => void;
}

export const WardenRoomsDirectory: React.FC<WardenRoomsDirectoryProps> = ({
  rooms,
  hostels,
  students,
  onViewOnMap,
}) => {
  // Only Girls Hostel blocks (Blocks A to E) for this phase
  const activeGirlsHostels = useMemo(() => {
    const list = hostels.filter(
      (h) => h.id.startsWith('HOSTEL_GIRLS') || h.type === 'Girls'
    );
    return list.length > 0 ? list : hostels;
  }, [hostels]);

  // Block & Floor filters (Defaults to Block A, Ground Floor)
  const [selectedBlockId, setSelectedBlockId] = useState<string>(() => {
    return activeGirlsHostels.find((h) => h.id === 'HOSTEL_GIRLS_A')?.id || activeGirlsHostels[0]?.id || 'HOSTEL_GIRLS_A';
  });
  const [selectedFloor, setSelectedFloor] = useState<number>(0);

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchScope, setSearchScope] = useState<'floor' | 'all-blocks'>('floor');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  // Detailed Room Drawer
  const [inspectedRoom, setInspectedRoom] = useState<Room | null>(null);

  // Active hostel block metadata
  const currentHostel = useMemo(() => {
    return activeGirlsHostels.find((h) => h.id === selectedBlockId) || activeGirlsHostels[0];
  }, [activeGirlsHostels, selectedBlockId]);

  // Helper to calculate exact occupancy category strictly per prompt requirements
  const getDerivedOccupancyCategory = (
    room: Room
  ): 'Available' | 'Partially Occupied' | 'Fully Occupied' | 'Maintenance' => {
    if (room.status === 'Maintenance') {
      return 'Maintenance';
    }
    const usableBeds =
      room.beds && room.beds.length > 0
        ? room.beds.filter((b) => b.status !== 'Maintenance').length
        : room.capacity;
    const occupied = room.currentOccupancy;

    if (usableBeds === 0) return 'Maintenance';
    if (occupied === 0 && usableBeds > 0) return 'Available';
    if (occupied >= usableBeds) return 'Fully Occupied';
    return 'Partially Occupied';
  };

  // Filtered rooms logic
  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      // 1. Hostel / Block filtering
      if (searchScope === 'floor' || !searchQuery.trim()) {
        const matchesBlock = r.hostelId === selectedBlockId;
        const matchesFloor = r.floor === selectedFloor;
        if (!matchesBlock || !matchesFloor) return false;
      } else {
        // If searching across all blocks, restrict to Girls Hostel records only
        const isGirlsRoom =
          r.hostelId.startsWith('HOSTEL_GIRLS') ||
          r.hostelType === 'Girls' ||
          r.hostelType === 'girls';
        if (!isGirlsRoom) return false;
      }

      // 2. Search query (case-insensitive by room number or wing)
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesNum = r.roomNumber.toLowerCase().includes(q);
        const matchesWing = r.wing ? r.wing.toLowerCase().includes(q) : false;
        if (!matchesNum && !matchesWing) return false;
      }

      // 3. Status filter
      if (statusFilter !== 'ALL') {
        const category = getDerivedOccupancyCategory(r);
        if (category !== statusFilter) return false;
      }

      // 4. Room type filter
      if (typeFilter !== 'ALL') {
        if (r.roomType !== typeFilter) return false;
      }

      return true;
    });
  }, [rooms, selectedBlockId, selectedFloor, searchScope, searchQuery, statusFilter, typeFilter]);

  // Overall Statistics for current selection
  const stats = useMemo(() => {
    const total = filteredRooms.length;
    const totalBeds = filteredRooms.reduce((acc, r) => acc + r.capacity, 0);
    const occupiedBeds = filteredRooms.reduce((acc, r) => acc + r.currentOccupancy, 0);
    const availableBeds = totalBeds - occupiedBeds;
    const maintenanceCount = filteredRooms.filter((r) => r.status === 'Maintenance').length;
    return { total, totalBeds, occupiedBeds, availableBeds, maintenanceCount };
  }, [filteredRooms]);

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSearchScope('floor');
    setStatusFilter('ALL');
    setTypeFilter('ALL');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
                <Layers className="w-4 h-4" />
              </span>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Rooms Directory
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[11px] font-mono font-medium border border-slate-200 dark:border-slate-700">
                Provisional Numbers (400 Rooms)
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Manage room occupancy, availability and room details across the Girls Hostel.
            </p>
          </div>

          {/* Quick Context Pill */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1.5 font-medium">
              <Building className="w-3.5 h-3.5 text-teal-500" />
              <span>Girls Hostel:</span>
              <strong className="text-slate-900 dark:text-slate-100">
                {currentHostel?.name || 'Block A'}
              </strong>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono text-[11px]">
              {searchScope === 'all-blocks' && searchQuery.trim() ? (
                <span className="text-teal-600 dark:text-teal-400 font-semibold">
                  All Blocks (A–E) Scope
                </span>
              ) : (
                <span>
                  Floor: <strong>{getFloorName(selectedFloor)}</strong>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Primary Filtering Bar: Hostel, Block & Floor Selection */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        {/* Block & Floor Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          {/* Block Selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Girls Hostel Block Selection:
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {activeGirlsHostels.map((hostel) => {
                const isSelected = selectedBlockId === hostel.id;
                const blockLetter = hostel.blockId || hostel.code?.replace('BLOCK ', '') || hostel.id.slice(-1);
                return (
                  <button
                    key={hostel.id}
                    onClick={() => {
                      setSelectedBlockId(hostel.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-teal-500 text-white shadow-xs font-mono'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/80'
                    }`}
                  >
                    <span>Block {blockLetter}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Floor Level Selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Floor Level:
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { level: 0, label: 'Ground Floor', range: '101–120' },
                { level: 1, label: 'First Floor', range: '201–220' },
                { level: 2, label: 'Second Floor', range: '301–320' },
                { level: 3, label: 'Third Floor', range: '401–420' },
              ].map((fl) => {
                const isSelected = selectedFloor === fl.level;
                return (
                  <button
                    key={fl.level}
                    onClick={() => {
                      setSelectedFloor(fl.level);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/80'
                    }`}
                  >
                    <span>{fl.label}</span>
                    <span className="opacity-75 text-[10px] font-mono ml-1">({fl.range})</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Secondary Controls: Search, Search Scope, Occupancy Status & Room Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center text-xs">
          {/* Room Number Search */}
          <div className="lg:col-span-4 relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search room number (e.g. 101, 204)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 outline-none focus:ring-1 focus:ring-teal-500 text-xs font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Scope Switcher */}
          <div className="lg:col-span-3 flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setSearchScope('floor')}
              className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-medium transition-all ${
                searchScope === 'floor'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Current Floor
            </button>
            <button
              type="button"
              onClick={() => setSearchScope('all-blocks')}
              className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-medium transition-all ${
                searchScope === 'all-blocks'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              All Blocks (A–E)
            </button>
          </div>

          {/* Status Filter */}
          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 outline-none text-xs focus:ring-1 focus:ring-teal-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="Available">Available Only (0 occupied)</option>
              <option value="Partially Occupied">Partially Occupied</option>
              <option value="Fully Occupied">Fully Occupied</option>
              <option value="Maintenance">Under Maintenance</option>
            </select>
          </div>

          {/* Room Type Filter */}
          <div className="lg:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 outline-none text-xs focus:ring-1 focus:ring-teal-500"
            >
              <option value="ALL">All Room Types</option>
              <option value="Single">Single (1 Bed)</option>
              <option value="Double">Double (2 Beds)</option>
              <option value="Triple">Triple (3 Beds)</option>
              <option value="Four-Sharing">Four-Sharing (4 Beds)</option>
            </select>
          </div>
        </div>

        {/* Filter Summary Metrics */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              Displaying <strong className="text-slate-800 dark:text-slate-200">{stats.total}</strong> room records
            </span>
            <span>•</span>
            <span>
              Total Beds: <strong className="text-slate-800 dark:text-slate-200">{stats.totalBeds}</strong>
            </span>
            <span>•</span>
            <span className="text-teal-600 dark:text-teal-400">
              Occupied: <strong>{stats.occupiedBeds}</strong>
            </span>
            <span>•</span>
            <span className="text-emerald-600 dark:text-emerald-400">
              Available: <strong>{stats.availableBeds}</strong>
            </span>
            {stats.maintenanceCount > 0 && (
              <>
                <span>•</span>
                <span className="text-amber-600 dark:text-amber-400">
                  Maintenance: <strong>{stats.maintenanceCount}</strong>
                </span>
              </>
            )}
          </div>

          {(searchQuery || statusFilter !== 'ALL' || typeFilter !== 'ALL' || searchScope !== 'floor') && (
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 font-medium underline"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Results: Desktop Table & Mobile List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {filteredRooms.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No matching rooms found
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
              No room records matched your filter criteria in the selected scope. Try clearing search or switching block/floor.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-4 px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                  <th className="py-3 px-4">Room Number</th>
                  <th className="py-3 px-4">Block</th>
                  <th className="py-3 px-4">Floor</th>
                  <th className="py-3 px-4">Room Type</th>
                  <th className="py-3 px-4 text-center">Capacity</th>
                  <th className="py-3 px-4 text-center">Occupied</th>
                  <th className="py-3 px-4 text-center">Available</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                {filteredRooms.map((room) => {
                  const category = getDerivedOccupancyCategory(room);
                  const isMaintenance = room.status === 'Maintenance';
                  const blockLetter =
                    room.blockId ||
                    room.hostelId.replace('HOSTEL_GIRLS_', '').replace('HOSTEL_', '');

                  return (
                    <tr
                      key={room.roomId}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                      onClick={() => setInspectedRoom(room)}
                    >
                      {/* Room Number & Wing */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-sm">
                            {room.roomNumber}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                            {room.wing || 'Corridor'}
                          </span>
                        </div>
                      </td>

                      {/* Block */}
                      <td className="py-3 px-4 font-medium">
                        Block {blockLetter}
                      </td>

                      {/* Floor */}
                      <td className="py-3 px-4">
                        {getFloorName(room.floor)}
                      </td>

                      {/* Room Type */}
                      <td className="py-3 px-4">
                        <span className="text-slate-800 dark:text-slate-200 font-medium">
                          {room.roomType}
                        </span>
                        <span className="text-[11px] text-slate-400 block font-mono">
                          {formatCurrency(room.baseFee)}/sem
                        </span>
                      </td>

                      {/* Capacity */}
                      <td className="py-3 px-4 text-center font-mono font-semibold">
                        {room.capacity}
                      </td>

                      {/* Occupied */}
                      <td className="py-3 px-4 text-center font-mono font-semibold">
                        <span
                          className={
                            room.currentOccupancy > 0
                              ? 'text-teal-600 dark:text-teal-400'
                              : 'text-slate-400'
                          }
                        >
                          {room.currentOccupancy}
                        </span>
                      </td>

                      {/* Available */}
                      <td className="py-3 px-4 text-center font-mono font-semibold">
                        <span
                          className={
                            room.availableBeds && room.availableBeds > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400'
                          }
                        >
                          {room.availableBeds ?? Math.max(0, room.capacity - room.currentOccupancy)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        {category === 'Available' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Available
                          </span>
                        )}
                        {category === 'Partially Occupied' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                            Partially Occupied
                          </span>
                        )}
                        {category === 'Fully Occupied' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                            Fully Occupied
                          </span>
                        )}
                        {category === 'Maintenance' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                            <AlertTriangle className="w-3 h-3" />
                            Maintenance
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setInspectedRoom(room)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium transition-colors flex items-center gap-1"
                            title="Inspect room & bed records"
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-500" />
                            <span>Details</span>
                          </button>
                          {onViewOnMap && (
                            <button
                              onClick={() => onViewOnMap(room.roomNumber)}
                              className="px-2.5 py-1 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 dark:text-teal-400 font-medium transition-colors flex items-center gap-1 border border-teal-500/20"
                              title="Locate on 2D Hostel Map"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Map</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Room Details Slide-over Drawer / Panel */}
      {inspectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-lg h-full bg-white dark:bg-[#0c121e] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div>
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-[#0c121e] z-10">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 font-mono font-bold text-base">
                    {inspectedRoom.roomNumber}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <span>Room {inspectedRoom.roomNumber}</span>
                      <span className="text-xs font-normal text-slate-400">
                        (Block {inspectedRoom.blockId || 'A'})
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {getFloorName(inspectedRoom.floor)} • {inspectedRoom.wing || 'Corridor'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setInspectedRoom(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Provisional Configuration Notice */}
              <div className="p-3 mx-5 mt-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-blue-800 dark:text-blue-300 text-[11px] flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
                <div>
                  <strong>Provisional Test Numbering:</strong> This room record is part of the 400-room architectural test structure. Actual hostel physical numbering will be verified before final deployment.
                </div>
              </div>

              {/* Specifications Grid */}
              <div className="p-5 space-y-4">
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  Room Specifications
                </h3>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Hostel Complex</span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      Sarojini Naidu Girls Hostel
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Room Layout</span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {inspectedRoom.roomType}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Bed Capacity</span>
                    <strong className="text-slate-900 dark:text-slate-100 font-mono">
                      {inspectedRoom.capacity} Beds
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Semester Base Fee</span>
                    <strong className="text-slate-900 dark:text-slate-100 font-mono">
                      {formatCurrency(inspectedRoom.baseFee)}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Occupancy Status</span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {getDerivedOccupancyCategory(inspectedRoom)} ({inspectedRoom.currentOccupancy}/{inspectedRoom.capacity})
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Maintenance Status</span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {inspectedRoom.maintenanceStatus || 'Good Condition'}
                    </strong>
                  </div>
                </div>

                {/* Bed-by-Bed Allocation Breakdown */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Physical Bed & Resident Roster
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">
                      {inspectedRoom.beds?.length || inspectedRoom.capacity} Beds Configured
                    </span>
                  </div>

                  <div className="space-y-2">
                    {Array.from({ length: inspectedRoom.capacity }, (_, idx) => {
                      const bedNumber = idx + 1;
                      const bed = inspectedRoom.beds?.find((b) => b.bedNumber === bedNumber);
                      const isOccupied = bed?.isOccupied || false;
                      const isUnderMaint = bed?.status === 'Maintenance';

                      // Retrieve student resident if assigned
                      const resident = bed?.studentId
                        ? students.find((s) => s.studentId === bed.studentId)
                        : null;

                      return (
                        <div
                          key={`bed-${bedNumber}`}
                          className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-xs"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 font-mono font-bold text-[11px] text-slate-700 dark:text-slate-300">
                                Bed #{bedNumber}
                              </span>
                              <span className="font-mono text-[10px] text-slate-400">
                                {bed?.bedId || `${inspectedRoom.roomId}_B${bedNumber}`}
                              </span>
                            </div>

                            {isUnderMaint ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                                Maintenance
                              </span>
                            ) : isOccupied ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
                                Occupied
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                Vacant / Available
                              </span>
                            )}
                          </div>

                          {/* Resident Details if assigned */}
                          {isOccupied && resident ? (
                            <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 mt-2 space-y-1">
                              <div className="flex items-center gap-2">
                                <GraduationCap className="w-3.5 h-3.5 text-teal-500" />
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  {resident.name}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400">
                                  ({resident.studentId})
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {resident.course} • Semester {resident.semester}
                              </p>
                              {resident.phone && (
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-slate-400" />
                                  <span>{resident.phone}</span>
                                </p>
                              )}
                            </div>
                          ) : isOccupied && bed?.studentName ? (
                            <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 mt-2">
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {bed.studentName}
                              </span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-400 italic">
                              No resident assigned (Bed available)
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Amenities */}
                {inspectedRoom.amenities && inspectedRoom.amenities.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                      Room Amenities
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {inspectedRoom.amenities.map((item, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] border border-slate-200 dark:border-slate-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-3">
              {onViewOnMap && (
                <button
                  onClick={() => {
                    onViewOnMap(inspectedRoom.roomNumber);
                    setInspectedRoom(null);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold shadow-xs transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Locate Room on 2D Map</span>
                </button>
              )}
              <button
                onClick={() => setInspectedRoom(null)}
                className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
