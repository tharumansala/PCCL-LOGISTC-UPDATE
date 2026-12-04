import React, { useState, useMemo } from 'react';
import {
  CalendarClock,
  Plus,
  Search,
  Filter,
  ArrowDownToLine,
  ArrowUpFromLine,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  Edit2,
  Trash2,
  Download,
  Calendar,
  Ship,
  Layers,
  Check,
  X,
  FileSpreadsheet,
  Loader2,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  UpcomingShipment,
  ShipmentType,
  ShipmentStatus,
} from '../types/upcomingShipment';
import { TenderMaster } from '../types/pccl';
import { UpcomingShipmentModal } from './UpcomingShipmentModal';

interface Sheet6UpcomingShipmentsProps {
  isAdmin: boolean;
  isLoading?: boolean;
  shipments: UpcomingShipment[];
  onSaveShipment: (shipment: UpcomingShipment) => Promise<void>;
  onDeleteShipment: (id: string) => Promise<void>;
  onUpdateStatus: (id: string, status: ShipmentStatus) => Promise<void>;
  tenders?: TenderMaster[];
}

export const Sheet6UpcomingShipments: React.FC<Sheet6UpcomingShipmentsProps> = ({
  isAdmin,
  isLoading = false,
  shipments,
  onSaveShipment,
  onDeleteShipment,
  onUpdateStatus,
  tenders = [],
}) => {
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] = useState<UpcomingShipment | undefined>(undefined);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'All' | ShipmentType>('All');
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'all'>('active');
  const [statusFilter, setStatusFilter] = useState<'All' | ShipmentStatus>('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Today for overdue comparison
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Filtered & Sorted Shipments
  const filteredShipments = useMemo(() => {
    return shipments
      .filter((item) => {
        // Tab Filter: Active vs Completed
        if (activeTab === 'active' && item.status === 'Completed') return false;
        if (activeTab === 'completed' && item.status !== 'Completed') return false;

        // Specific Status Filter
        if (statusFilter !== 'All' && item.status !== statusFilter) return false;

        // Shipment Type Filter
        if (selectedType !== 'All' && item.shipmentType !== selectedType) return false;

        // Date Range Filter (based on shipmentDate)
        if (startDate && item.shipmentDate < startDate) return false;
        if (endDate && item.shipmentDate > endDate) return false;

        // Text Search (Tender No, Supplier, Vessel, Voyage)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchTender = item.tenderNo.toLowerCase().includes(q);
          const matchSupplier = item.supplier.toLowerCase().includes(q);
          const matchVessel = item.vessel.toLowerCase().includes(q);
          const matchVoyage = item.voyage.toLowerCase().includes(q);
          if (!matchTender && !matchSupplier && !matchVessel && !matchVoyage) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        // Active shipments sorted earliest date first
        const dateA = a.shipmentDate || '9999-99-99';
        const dateB = b.shipmentDate || '9999-99-99';
        return dateA.localeCompare(dateB);
      });
  }, [shipments, activeTab, statusFilter, selectedType, startDate, endDate, searchQuery]);

  // Overall KPI metrics
  const metrics = useMemo(() => {
    const total = shipments.length;
    const active = shipments.filter((s) => s.status !== 'Completed');
    const upcoming = shipments.filter((s) => s.status === 'Upcoming').length;
    const inTransit = shipments.filter((s) => s.status === 'In Transit').length;
    const overdue = shipments.filter(
      (s) => s.status === 'Overdue' || (s.status !== 'Completed' && s.shipmentDate < todayStr)
    ).length;
    const completed = shipments.filter((s) => s.status === 'Completed').length;
    const totalMT = active.reduce((sum, s) => sum + (Number(s.quantityMT) || 0), 0);
    const totalCylinders = active.reduce((sum, s) => sum + (Number(s.cylindersCount) || 0), 0);

    return { total, activeCount: active.length, upcoming, inTransit, overdue, completed, totalMT, totalCylinders };
  }, [shipments, todayStr]);

  const handleOpenAdd = () => {
    if (!isAdmin) return;
    setEditingShipment(undefined);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (shipment: UpcomingShipment) => {
    if (!isAdmin) return;
    setEditingShipment(shipment);
    setIsModalOpen(true);
  };

  const handleDeleteRow = async (shipment: UpcomingShipment, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!isAdmin) return;
    try {
      await onDeleteShipment(shipment.id);
    } catch (err) {
      console.error('Delete shipment error:', err);
    }
  };

  const handleRequestStatusUpdate = async (shipment: UpcomingShipment, newStatus: ShipmentStatus) => {
    if (!isAdmin) return;
    await onUpdateStatus(shipment.id, newStatus);
  };

  // Export Sheet 6 to XLSX
  const handleExportSheet6Excel = () => {
    const rows = filteredShipments.map((s, idx) => ({
      'Row #': idx + 1,
      'Tender No.': s.tenderNo,
      'Supplier': s.supplier,
      'Tender Type': s.tenderType,
      'Shipment Type': s.shipmentType,
      'Quantity (MT)': s.quantityMT,
      'Number of Cylinders': s.cylindersCount,
      'Number of Containers': s.containersCount,
      'Vessel': s.vessel,
      'Voyage': s.voyage,
      'Date (Arrival/Departure)': s.shipmentDate,
      'MOD Approval': s.modApproval,
      'OBL Sent': s.oblSent,
      'Expected Delivery Date to Stores': s.expectedDeliveryDate,
      'Status': s.status,
      'Notes': s.notes || '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet 6 Upcoming Shipments');
    XLSX.writeFile(workbook, `PCCL_Sheet6_Upcoming_Shipments_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedType('All');
    setStatusFilter('All');
    setStartDate('');
    setEndDate('');
  };

  const hasActiveFilters = searchQuery || selectedType !== 'All' || statusFilter !== 'All' || startDate || endDate;

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* 1. Header Banner & Action Bar */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white shadow-sm ring-4 ring-indigo-50">
              <CalendarClock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-indigo-100 text-indigo-800 border border-indigo-200">
                  Sheet 6
                </span>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  Upcoming Shipments Register
                </h1>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Independent register tracking upcoming, in-transit, overdue, and completed liquid chlorine movements.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto">
            <button
              onClick={handleExportSheet6Excel}
              type="button"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-2xs hover:shadow-xs transition cursor-pointer"
              title="Download Sheet 6 records as Excel"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Export Sheet (.xlsx)</span>
            </button>

            {isAdmin && (
              <button
                onClick={handleOpenAdd}
                type="button"
                className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm hover:shadow transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Upcoming Shipment</span>
              </button>
            )}
          </div>
        </div>

        {/* 2. Top KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-5 pt-4 border-t border-slate-100">
          {/* Active Pipeline */}
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Active Shipments</span>
              <Layers className="w-4 h-4 text-blue-500" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900 font-mono">
                {metrics.activeCount}
              </span>
              <span className="text-[11px] text-slate-500">records</span>
            </div>
          </div>

          {/* Upcoming */}
          <div className="bg-blue-50/60 rounded-lg p-3 border border-blue-200/80">
            <div className="flex items-center justify-between text-blue-800 text-xs font-medium">
              <span>Upcoming</span>
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-blue-900 font-mono">
                {metrics.upcoming}
              </span>
              <span className="text-[11px] text-blue-700">scheduled</span>
            </div>
          </div>

          {/* In Transit */}
          <div className="bg-cyan-50/60 rounded-lg p-3 border border-cyan-200/80">
            <div className="flex items-center justify-between text-cyan-800 text-xs font-medium">
              <span>In Transit</span>
              <Ship className="w-4 h-4 text-cyan-600" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-cyan-900 font-mono">
                {metrics.inTransit}
              </span>
              <span className="text-[11px] text-cyan-700">on vessel</span>
            </div>
          </div>

          {/* Overdue */}
          <div
            className={`rounded-lg p-3 border ${
              metrics.overdue > 0
                ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-200/60'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-rose-800 text-xs font-medium">
              <span>Overdue</span>
              <AlertTriangle className={`w-4 h-4 ${metrics.overdue > 0 ? 'text-rose-600 animate-pulse' : 'text-slate-400'}`} />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className={`text-2xl font-bold font-mono ${metrics.overdue > 0 ? 'text-rose-700' : 'text-slate-700'}`}>
                {metrics.overdue}
              </span>
              <span className={`text-[11px] ${metrics.overdue > 0 ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>
                {metrics.overdue > 0 ? 'Needs attention' : 'All on track'}
              </span>
            </div>
          </div>

          {/* Total Active MT */}
          <div className="bg-emerald-50/60 rounded-lg p-3 border border-emerald-200/80 col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-emerald-800 text-xs font-medium">
              <span>Pipeline Volume</span>
              <span className="text-[10px] font-mono uppercase bg-emerald-200 text-emerald-900 px-1.5 py-0.2 rounded">
                Active MT
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-900 font-mono">
                {metrics.totalMT.toFixed(1)}
              </span>
              <span className="text-[11px] text-emerald-700 font-mono">
                MT ({metrics.totalCylinders} Cyl)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Search and Multi-Dimensional Filter Bar */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 space-y-3">
        {/* Status Tabs (Active vs Completed vs All) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center p-1 bg-slate-100 rounded-lg text-xs font-medium">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                activeTab === 'active'
                  ? 'bg-white text-blue-900 font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active Shipments ({metrics.activeCount})
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                activeTab === 'completed'
                  ? 'bg-white text-emerald-900 font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Completed Shipments ({metrics.completed})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-white text-slate-900 font-bold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Records ({metrics.total})
            </button>
          </div>

          {/* Quick Shipment Type Pills */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-500 font-medium mr-1">Type:</span>
            {(['All', 'Import', 'Export'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                  selectedType === type
                    ? type === 'Import'
                      ? 'bg-blue-600 text-white'
                      : type === 'Export'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type === 'All' ? 'All Types' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Search, Status Dropdown, and Date Range */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search Tender No., Supplier, Vessel, or Voyage..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | ShipmentStatus)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-hidden bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Upcoming">Upcoming</option>
              <option value="In Transit">In Transit</option>
              <option value="Overdue">Overdue</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Date Range */}
          <div className="md:col-span-3 flex items-center gap-1.5 text-xs">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="From"
              className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md font-mono"
            />
            <span className="text-slate-400 text-[11px]">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="To"
              className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-md font-mono"
            />
          </div>

          {/* Reset Filters */}
          <div className="md:col-span-1 flex justify-end">
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-600 font-semibold px-2 py-1 rounded transition cursor-pointer"
                title="Reset all search & filter parameters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Upcoming Shipments 13-Column Register */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Upcoming Shipments Register
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold">
              {filteredShipments.length} {filteredShipments.length === 1 ? 'record' : 'records'}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
            Active records automatically sorted earliest date first
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white uppercase text-[10px] font-bold tracking-wider">
                <th className="px-3 py-3 border-r border-slate-800 whitespace-nowrap">#</th>
                <th className="px-3.5 py-3 border-r border-slate-800 whitespace-nowrap">
                  1. Tender No.
                </th>
                <th className="px-3.5 py-3 border-r border-slate-800 whitespace-nowrap">
                  2. Supplier
                </th>
                <th className="px-3 py-3 border-r border-slate-800 whitespace-nowrap">
                  3. Tender Type
                </th>
                <th className="px-3 py-3 border-r border-slate-800 whitespace-nowrap text-center">
                  4. Shipment Type
                </th>
                <th className="px-3 py-3 border-r border-slate-800 whitespace-nowrap text-right">
                  5. Quantity (MT)
                </th>
                <th className="px-3 py-3 border-r border-slate-800 whitespace-nowrap text-center">
                  6. No. Cylinders
                </th>
                <th className="px-3 py-3 border-r border-slate-800 whitespace-nowrap text-center">
                  7. No. Containers
                </th>
                <th className="px-3.5 py-3 border-r border-slate-800 whitespace-nowrap">
                  8. Vessel
                </th>
                <th className="px-3 py-3 border-r border-slate-800 whitespace-nowrap font-mono">
                  9. Voyage
                </th>
                <th className="px-3.5 py-3 border-r border-slate-800 whitespace-nowrap">
                  10. Date (Arr / Dep)
                </th>
                <th className="px-3 py-3 border-r border-slate-800 whitespace-nowrap text-center">
                  11. MOD Approval
                </th>
                <th className="px-3 py-3 border-r border-slate-800 whitespace-nowrap text-center">
                  12. OBL Sent
                </th>
                <th className="px-3.5 py-3 border-r border-slate-800 whitespace-nowrap">
                  13. Expected Delivery Date
                </th>
                <th className={`px-3 py-3 whitespace-nowrap text-center ${isAdmin ? 'border-r border-slate-800' : ''}`}>
                  Status
                </th>
                {isAdmin && <th className="px-3.5 py-3 whitespace-nowrap text-center">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading && shipments.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 16 : 15} className="px-6 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                      <p className="font-semibold text-slate-700 text-sm">
                        Loading upcoming shipments from Cloud Firestore...
                      </p>
                      <p className="text-xs text-slate-400">
                        Restoring your saved vessel schedules and consignment records.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : filteredShipments.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 16 : 15} className="px-6 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <CalendarClock className="w-10 h-10 text-slate-300" />
                      <p className="font-semibold text-slate-700 text-sm">
                        No upcoming shipments found matching filters
                      </p>
                      <p className="text-xs text-slate-400 max-w-sm">
                        {isAdmin
                          ? 'Adjust your search parameters or click "Add Upcoming Shipment" to register a new shipment into Sheet 6.'
                          : 'Adjust your search parameters to view scheduled shipments.'}
                      </p>
                      {isAdmin && (
                        <button
                          onClick={handleOpenAdd}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Upcoming Shipment</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredShipments.map((shipment, index) => {
                  const isOverdue =
                    shipment.status === 'Overdue' ||
                    (shipment.status !== 'Completed' && shipment.shipmentDate < todayStr);
                  const isCompleted = shipment.status === 'Completed';

                  return (
                    <tr
                      key={shipment.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isCompleted
                          ? 'bg-slate-50/50 opacity-80'
                          : isOverdue
                          ? 'bg-rose-50/40'
                          : index % 2 === 0
                          ? 'bg-white'
                          : 'bg-slate-50/30'
                      }`}
                    >
                      {/* Row Index */}
                      <td className="px-3 py-3 border-r border-slate-200 font-mono text-[11px] text-slate-400">
                        {index + 1}
                      </td>

                      {/* 1. Tender No. */}
                      <td className="px-3.5 py-3 border-r border-slate-200 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {shipment.tenderNo}
                      </td>

                      {/* 2. Supplier */}
                      <td className="px-3.5 py-3 border-r border-slate-200 font-medium text-slate-800 max-w-[200px] truncate" title={shipment.supplier}>
                        {shipment.supplier}
                      </td>

                      {/* 3. Tender Type */}
                      <td className="px-3 py-3 border-r border-slate-200 whitespace-nowrap text-slate-700 text-[11px]">
                        {shipment.tenderType}
                      </td>

                      {/* 4. Shipment Type */}
                      <td className="px-3 py-3 border-r border-slate-200 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            shipment.shipmentType === 'Import'
                              ? 'bg-blue-100 text-blue-800 border border-blue-200'
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {shipment.shipmentType === 'Import' ? (
                            <ArrowDownToLine className="w-3 h-3" />
                          ) : (
                            <ArrowUpFromLine className="w-3 h-3" />
                          )}
                          <span>{shipment.shipmentType}</span>
                        </span>
                      </td>

                      {/* 5. Quantity (MT) */}
                      <td className="px-3 py-3 border-r border-slate-200 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {Number(shipment.quantityMT).toFixed(1)} MT
                      </td>

                      {/* 6. No. Cylinders */}
                      <td className="px-3 py-3 border-r border-slate-200 text-center font-mono text-slate-800 whitespace-nowrap">
                        {shipment.cylindersCount}
                      </td>

                      {/* 7. No. Containers */}
                      <td className="px-3 py-3 border-r border-slate-200 text-center font-mono text-slate-800 whitespace-nowrap">
                        {shipment.containersCount}
                      </td>

                      {/* 8. Vessel */}
                      <td className="px-3.5 py-3 border-r border-slate-200 text-slate-800 whitespace-nowrap font-medium">
                        {shipment.vessel}
                      </td>

                      {/* 9. Voyage */}
                      <td className="px-3 py-3 border-r border-slate-200 font-mono text-slate-600 whitespace-nowrap text-[11px]">
                        {shipment.voyage}
                      </td>

                      {/* 10. Date (Arrival / Departure) */}
                      <td className="px-3.5 py-3 border-r border-slate-200 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-mono font-semibold text-slate-900">
                            {shipment.shipmentDate || '—'}
                          </span>
                          <span className="text-[10px] text-slate-500 font-sans">
                            {shipment.shipmentType === 'Import' ? 'Arrival' : 'Departure'}
                          </span>
                        </div>
                      </td>

                      {/* 11. MOD Approval (Import only, Export = N/A) */}
                      <td className="px-3 py-3 border-r border-slate-200 text-center whitespace-nowrap">
                        {shipment.shipmentType === 'Export' ? (
                          <span className="text-slate-400 font-mono text-[11px]">N/A</span>
                        ) : shipment.modApproval === 'Done' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <Check className="w-3 h-3" />
                            <span>Done</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            <Clock className="w-3 h-3" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>

                      {/* 12. OBL Sent (Export only, Import = N/A) */}
                      <td className="px-3 py-3 border-r border-slate-200 text-center whitespace-nowrap">
                        {shipment.shipmentType === 'Import' ? (
                          <span className="text-slate-400 font-mono text-[11px]">N/A</span>
                        ) : shipment.oblSent === 'Yes' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <Check className="w-3 h-3" />
                            <span>Yes</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                            <X className="w-3 h-3" />
                            <span>No</span>
                          </span>
                        )}
                      </td>

                      {/* 13. Expected Delivery Date to Stores */}
                      <td className="px-3.5 py-3 border-r border-slate-200 whitespace-nowrap">
                        {shipment.shipmentType === 'Export' ? (
                          <span className="text-slate-400 font-mono text-[11px]">N/A</span>
                        ) : (
                          <span className="font-mono text-slate-800">
                            {shipment.expectedDeliveryDate || '—'}
                          </span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className={`px-3 py-3 text-center whitespace-nowrap ${isAdmin ? 'border-r border-slate-200' : ''}`}>
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Completed</span>
                          </span>
                        ) : isOverdue ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300 animate-pulse">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            <span>Overdue</span>
                          </span>
                        ) : shipment.status === 'In Transit' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-300">
                            <Ship className="w-3 h-3 text-cyan-600" />
                            <span>In Transit</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
                            <Clock className="w-3 h-3 text-blue-600" />
                            <span>Upcoming</span>
                          </span>
                        )}
                      </td>

                      {/* Actions (Admin Only) */}
                      {isAdmin && (
                        <td className="px-3.5 py-3 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-1">
                            {/* Mark Complete or Reopen */}
                            {isCompleted ? (
                              <button
                                onClick={() => void handleRequestStatusUpdate(shipment, 'Upcoming')}
                                className="p-1 text-slate-500 hover:text-blue-600 rounded hover:bg-slate-200/60 transition cursor-pointer"
                                title="Reopen shipment as active"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                onClick={() => void handleRequestStatusUpdate(shipment, 'Completed')}
                                className="p-1 text-slate-500 hover:text-emerald-600 rounded hover:bg-emerald-50 transition cursor-pointer"
                                title="Mark shipment as completed"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              </button>
                            )}

                            {/* Edit */}
                            <button
                              onClick={() => handleOpenEdit(shipment)}
                              className="p-1 text-slate-500 hover:text-blue-600 rounded hover:bg-blue-50 transition cursor-pointer"
                              title="Edit shipment"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={(e) => void handleDeleteRow(shipment, e)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50 transition cursor-pointer"
                              title={`Delete ${shipment.shipmentType} shipment (${shipment.tenderNo})`}
                              aria-label={`Delete shipment ${shipment.tenderNo}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Shipment Modal (Admin Only) */}
      {isAdmin && (
        <UpcomingShipmentModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingShipment(undefined);
          }}
          onSave={async (saved) => {
            await onSaveShipment(saved);
          }}
          onDelete={async (id) => {
            await onDeleteShipment(id);
            setIsModalOpen(false);
            setEditingShipment(undefined);
          }}
          existingShipment={editingShipment}
          tenders={tenders}
        />
      )}
    </div>
  );
};
