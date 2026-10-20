import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Flame,
  Layers,
  Filter,
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Building,
  ChevronRight,
  TrendingUp,
  Info,
  RefreshCw,
  Search,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { Complaint, Hostel, Room } from '../types';
import { dataService } from '../services/dataService';

interface ComplaintHeatmapProps {
  complaints: Complaint[];
  hostels?: Hostel[];
  rooms?: Room[];
  onSelectComplaint?: (complaintId: string) => void;
  onRefresh?: () => void;
}

interface AreaStat {
  blockId: string;
  blockName: string;
  floor: number;
  areaKey: string;
  areaLabel: string;
  count: number;
  openCount: number;
  resolvedCount: number;
  categories: Record<string, number>;
  priorities: {
    urgent: number;
    high: number;
    medium: number;
    low: number;
  };
  complaints: Complaint[];
}

export default function ComplaintHeatmap({
  complaints,
  hostels: propHostels,
  rooms: propRooms,
  onSelectComplaint,
  onRefresh,
}: ComplaintHeatmapProps) {
  // Available Hostels & Rooms from props or fallback to dataService
  const hostels = useMemo(() => {
    return propHostels && propHostels.length > 0 ? propHostels : dataService.getHostels();
  }, [propHostels]);

  const rooms = useMemo(() => {
    return propRooms && propRooms.length > 0 ? propRooms : dataService.getRooms();
  }, [propRooms]);

  // Filters & State
  const [selectedBlockFilter, setSelectedBlockFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');
  const [sortBy, setSortBy] = useState<'FREQUENCY_DESC' | 'FLOOR_ASC' | 'URGENCY_DESC'>('FREQUENCY_DESC');
  const [selectedAreaKey, setSelectedAreaKey] = useState<string | null>(null);
  const [chartViewMode, setChartViewMode] = useState<'bars' | 'matrix' | 'category'>('bars');

  // Extract Floor from Room Number or Room Record
  const getFloorForComplaint = (c: Complaint): number => {
    const matchedRoom = rooms.find(
      (r) => r.roomNumber === c.roomNumber && (r.hostelId === c.hostelId || !c.hostelId)
    );
    if (matchedRoom && typeof matchedRoom.floor === 'number') {
      return matchedRoom.floor;
    }
    const num = parseInt(c.roomNumber, 10);
    if (!isNaN(num)) {
      if (num >= 100 && num < 1000) return Math.floor(num / 100);
      if (num >= 1000) return Math.floor(num / 1000);
      return 1;
    }
    return 1;
  };

  // Get Clean Hostel Name
  const getHostelName = (hostelId: string): string => {
    const h = hostels.find((hostel) => hostel.id === hostelId);
    if (h) return h.name;
    if (hostelId === 'HOSTEL_A' || hostelId === 'HOSTEL_BOYS_A') return 'Block A (Boys)';
    if (hostelId === 'HOSTEL_B' || hostelId === 'HOSTEL_GIRLS_B') return 'Block B (Girls)';
    if (hostelId === 'HOSTEL_C') return 'Block C (PG Wing)';
    return hostelId || 'Main Hostel Block';
  };

  // Filter complaints based on status
  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      if (statusFilter === 'OPEN') return c.status !== 'RESOLVED' && c.status !== 'CLOSED';
      if (statusFilter === 'RESOLVED') return c.status === 'RESOLVED' || c.status === 'CLOSED';
      return true;
    });
  }, [complaints, statusFilter]);

  // Aggregate Complaints by Block and Floor
  const areaStats = useMemo<AreaStat[]>(() => {
    const statsMap: Record<string, AreaStat> = {};

    filteredComplaints.forEach((c) => {
      let blockId = c.hostelId || 'HOSTEL_BOYS_A';
      if (selectedBlockFilter !== 'ALL' && blockId !== selectedBlockFilter) {
        return;
      }

      const floor = getFloorForComplaint(c);
      const key = `${blockId}_F${floor}`;

      if (!statsMap[key]) {
        statsMap[key] = {
          blockId,
          blockName: getHostelName(blockId),
          floor,
          areaKey: key,
          areaLabel: `${getHostelName(blockId)} • Floor ${floor}`,
          count: 0,
          openCount: 0,
          resolvedCount: 0,
          categories: {},
          priorities: { urgent: 0, high: 0, medium: 0, low: 0 },
          complaints: [],
        };
      }

      const area = statsMap[key];
      area.count += 1;
      if (c.status === 'RESOLVED' || c.status === 'CLOSED') {
        area.resolvedCount += 1;
      } else {
        area.openCount += 1;
      }

      area.categories[c.category] = (area.categories[c.category] || 0) + 1;

      if (c.priority === 'Urgent') area.priorities.urgent += 1;
      else if (c.priority === 'High') area.priorities.high += 1;
      else if (c.priority === 'Medium') area.priorities.medium += 1;
      else area.priorities.low += 1;

      area.complaints.push(c);
    });

    const result = Object.values(statsMap);

    // Apply Sorting
    if (sortBy === 'FREQUENCY_DESC') {
      result.sort((a, b) => b.count - a.count);
    } else if (sortBy === 'FLOOR_ASC') {
      result.sort((a, b) => {
        if (a.blockId === b.blockId) return a.floor - b.floor;
        return a.blockName.localeCompare(b.blockName);
      });
    } else if (sortBy === 'URGENCY_DESC') {
      result.sort((a, b) => {
        const scoreA = a.priorities.urgent * 4 + a.priorities.high * 2 + a.priorities.medium;
        const scoreB = b.priorities.urgent * 4 + b.priorities.high * 2 + b.priorities.medium;
        return scoreB - scoreA;
      });
    }

    return result;
  }, [filteredComplaints, hostels, rooms, selectedBlockFilter, sortBy]);

  // Max count for relative bar scaling
  const maxCount = useMemo(() => {
    return Math.max(...areaStats.map((s) => s.count), 1);
  }, [areaStats]);

  // Summary Metrics
  const totalReported = filteredComplaints.length;
  const totalOpen = filteredComplaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length;
  const hotspotArea = areaStats.length > 0 ? areaStats[0] : null;

  // Selected Area Details
  const activeArea = useMemo(() => {
    if (!selectedAreaKey) return areaStats[0] || null;
    return areaStats.find((a) => a.areaKey === selectedAreaKey) || areaStats[0] || null;
  }, [selectedAreaKey, areaStats]);

  // Heat intensity color palette
  const getBarColorClass = (count: number, max: number) => {
    const ratio = count / max;
    if (ratio >= 0.75) return 'bg-rose-500 text-rose-500';
    if (ratio >= 0.5) return 'bg-amber-500 text-amber-500';
    if (ratio >= 0.25) return 'bg-sky-500 text-sky-500';
    return 'bg-teal-500 text-teal-500';
  };

  const getHeatBgColor = (count: number, max: number) => {
    const ratio = count / max;
    if (ratio >= 0.75) return 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300';
    if (ratio >= 0.5) return 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60 text-amber-700 dark:text-amber-300';
    if (ratio >= 0.25) return 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900/60 text-sky-700 dark:text-sky-300';
    return 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/60 text-teal-700 dark:text-teal-300';
  };

  // Export CSV summary
  const handleExportCSV = () => {
    const headers = ['Block', 'Floor', 'Total Complaints', 'Open', 'Resolved', 'Urgent', 'Top Category'];
    const rows = areaStats.map((stat) => {
      const topCat = Object.entries(stat.categories).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';
      return [
        `"${stat.blockName}"`,
        stat.floor,
        stat.count,
        stat.openCount,
        stat.resolvedCount,
        stat.priorities.urgent,
        `"${topCat}"`,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `hostel_complaints_heatmap_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner & Control Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-2xl">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Hostel Complaint Heatmap & Hotspot Analysis
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Spatial frequency distribution of maintenance and residential grievances aggregated by block and floor
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            {onRefresh && (
              <button
                onClick={onRefresh}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            )}

            {/* View Mode Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              <button
                onClick={() => setChartViewMode('bars')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  chartViewMode === 'bars'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Bar Chart
              </button>
              <button
                onClick={() => setChartViewMode('matrix')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  chartViewMode === 'matrix'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                2D Matrix
              </button>
              <button
                onClick={() => setChartViewMode('category')}
                className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                  chartViewMode === 'category'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                By Category
              </button>
            </div>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-xs">
          <div>
            <label className="text-slate-500 block mb-1 font-semibold">Filter by Hostel Wing</label>
            <select
              value={selectedBlockFilter}
              onChange={(e) => setSelectedBlockFilter(e.target.value)}
              className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
            >
              <option value="ALL">All Residential Wings</option>
              {hostels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-500 block mb-1 font-semibold">Resolution Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
            >
              <option value="ALL">All Complaints ({complaints.length})</option>
              <option value="OPEN">Open Only ({complaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length})</option>
              <option value="RESOLVED">Resolved Only ({complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length})</option>
            </select>
          </div>

          <div>
            <label className="text-slate-500 block mb-1 font-semibold">Sort Aggregated Areas</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none"
            >
              <option value="FREQUENCY_DESC">Highest Complaint Frequency First</option>
              <option value="FLOOR_ASC">Floor Number Ascending</option>
              <option value="URGENCY_DESC">Highest Priority / Urgency Score</option>
            </select>
          </div>
        </div>
      </div>

      {/* Metric Highlights */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs text-slate-400">Total Filtered Tickets</div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1">
            {totalReported}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs text-slate-400">Active Unresolved</div>
          <div className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
            {totalOpen}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs text-slate-400">Primary Incident Hotspot</div>
          <div className="text-xs font-bold text-rose-600 dark:text-rose-400 mt-1 truncate">
            {hotspotArea ? hotspotArea.areaLabel : 'None'}
          </div>
          <div className="text-[11px] text-slate-400">
            {hotspotArea ? `${hotspotArea.count} complaints (${hotspotArea.openCount} open)` : ''}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="text-xs text-slate-400">Aggregated Zones</div>
          <div className="text-2xl font-bold font-mono text-teal-600 dark:text-teal-400 mt-1">
            {areaStats.length} Floors
          </div>
        </div>
      </div>

      {/* Main Charts & Drilldown Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Spatial Bar Chart or 2D Matrix */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Complaint Frequency Bar Chart by Block & Floor
              </h3>
              <span className="text-[10px] font-mono text-slate-400">
                Max {maxCount} tickets/zone
              </span>
            </div>

            {areaStats.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No complaint records found matching the active filters.
              </div>
            ) : chartViewMode === 'bars' ? (
              <div className="space-y-3">
                {areaStats.map((stat) => {
                  const widthPct = Math.max((stat.count / maxCount) * 100, 8);
                  const isSelected = activeArea?.areaKey === stat.areaKey;

                  return (
                    <div
                      key={stat.areaKey}
                      onClick={() => setSelectedAreaKey(stat.areaKey)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/30 shadow-xs'
                          : 'border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <span>{stat.areaLabel}</span>
                          {stat.priorities.urgent > 0 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-mono">
                              {stat.priorities.urgent} Urgent
                            </span>
                          )}
                        </div>
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          {stat.count} {stat.count === 1 ? 'ticket' : 'tickets'}
                        </span>
                      </div>

                      {/* Visual Bar representation */}
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-3 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${getBarColorClass(stat.count, maxCount).split(' ')[0]}`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                        <span>{stat.openCount} Open • {stat.resolvedCount} Resolved</span>
                        <span className="text-teal-600 dark:text-teal-400 font-medium">Click to inspect breakdown →</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : chartViewMode === 'matrix' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {areaStats.map((stat) => (
                  <button
                    key={stat.areaKey}
                    onClick={() => setSelectedAreaKey(stat.areaKey)}
                    className={`p-4 rounded-xl border text-left transition-all ${getHeatBgColor(stat.count, maxCount)}`}
                  >
                    <div className="text-xs font-bold truncate">{stat.areaLabel}</div>
                    <div className="text-xl font-bold font-mono mt-2">{stat.count}</div>
                    <div className="text-[10px] opacity-80 mt-1">{stat.openCount} unresolved</div>
                  </button>
                ))}
              </div>
            ) : (
              /* Category distribution across all floors */
              <div className="space-y-3">
                {['Electrical', 'Plumbing', 'Cleaning', 'Internet', 'Furniture'].map((cat) => {
                  const catCount = filteredComplaints.filter((c) => c.category === cat).length;
                  const catPct = totalReported > 0 ? Math.round((catCount / totalReported) * 100) : 0;
                  return (
                    <div key={cat} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex justify-between font-semibold mb-1">
                        <span>{cat} Issues</span>
                        <span className="font-mono">{catCount} ({catPct}%)</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                        <div className="bg-teal-500 h-full rounded-full" style={{ width: `${catPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Floor Drilldown Inspector */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
              Area Drilldown Inspector
            </h3>

            {activeArea ? (
              <div className="space-y-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                    {activeArea.areaLabel}
                  </div>
                  <div className="text-slate-500 mt-1">
                    {activeArea.count} complaints logged on this floor ({activeArea.openCount} open, {activeArea.resolvedCount} resolved)
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Issue Categories on Floor {activeArea.floor}
                  </h4>
                  <div className="space-y-1.5">
                    {Object.entries(activeArea.categories).map(([cat, cnt]) => (
                      <div key={cat} className="flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-800/30">
                        <span>{cat}</span>
                        <span className="font-mono font-bold">{cnt}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Floor Complaints List
                  </h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {activeArea.complaints.map((c) => (
                      <div
                        key={c.complaintId}
                        className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900"
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                            Room {c.roomNumber}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                            {c.status}
                          </span>
                        </div>
                        <div className="text-slate-900 dark:text-slate-100 font-medium">
                          {c.category}: {c.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-slate-400">
                Select an area on the left to inspect floor tickets.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
