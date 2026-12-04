import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Edit2,
  ArrowUpFromLine,
  AlertTriangle,
  CheckCircle,
  FileSpreadsheet,
  Ship,
} from 'lucide-react';
import { ExportShipment, ReferenceData } from '../types/pccl';
import { DateRangeFilter } from './DateRangeFilter';

interface Sheet3Props {
  isAdmin: boolean;
  exports: ExportShipment[];
  referenceData: ReferenceData;
  onUpdateExports: (updated: ExportShipment[]) => void;
  onOpenAddExportModal: (existing?: ExportShipment) => void;
  onNotify?: (message: string) => void;
}

export const Sheet3ExportData: React.FC<Sheet3Props> = ({
  isAdmin,
  exports,
  referenceData,
  onUpdateExports,
  onOpenAddExportModal,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTenderFilter, setSelectedTenderFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleDelete = (id: string, blNo: string) => {
    if (!isAdmin) return;
    onUpdateExports(exports.filter((exp) => exp.id !== id));
    onNotify?.(`✓ Export record (BL: ${blNo || id}) deleted successfully.`);
  };

  const filteredExports = useMemo(() => {
    return exports.filter((exp) => {
      if (selectedTenderFilter !== 'ALL' && exp.tenderNo !== selectedTenderFilter) return false;
      if (startDate && exp.departureDate && exp.departureDate < startDate) return false;
      if (endDate && exp.departureDate && exp.departureDate > endDate) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const match =
          exp.tenderNo.toLowerCase().includes(query) ||
          exp.blNo.toLowerCase().includes(query) ||
          exp.vessel.toLowerCase().includes(query) ||
          exp.invoiceNo.toLowerCase().includes(query) ||
          exp.containerNumbers.toLowerCase().includes(query) ||
          (exp.clearancePayment && exp.clearancePayment.toLowerCase().includes(query)) ||
          (exp.fricStatus && exp.fricStatus.toLowerCase().includes(query));
        if (!match) return false;
      }
      return true;
    });
  }, [exports, selectedTenderFilter, startDate, endDate, searchQuery]);

  const totalContainers = filteredExports.reduce((acc, cur) => acc + (Number(cur.containersQuantity) || 0), 0);
  const totalCylinders = filteredExports.reduce((acc, cur) => acc + (Number(cur.cylindersQuantity) || 0), 0);
  const totalLorryTrips = filteredExports.reduce((acc, cur) => acc + (Number(cur.pcclLorryTrips) || 0), 0);

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Sheet 4 · Export Data sheet
              </span>
              <span className="text-xs text-slate-500">Paranthan Chemicals Company Limited</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
              <ArrowUpFromLine className="w-5 h-5 text-emerald-600" />
              Export Data Sheet
            </h2>
            <p className="text-xs text-slate-500">
              Tracks empty-cylinder dispatches (Company Cylinders) and empty-cylinder returns (Suppliers Cylinders) with 14 cylinders per container.
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => onOpenAddExportModal()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Export Shipment</span>
              </button>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-3 border-t border-slate-100 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search BL, Vessel, Container No, Clearance..."
              className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <select
              value={selectedTenderFilter}
              onChange={(e) => setSelectedTenderFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
            >
              <option value="ALL">All Tenders ({exports.length} records)</option>
              {referenceData.tenders.map((t) => (
                <option key={t.tenderNo} value={t.tenderNo}>
                  {t.tenderNo} ({t.tenderType})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center text-xs text-slate-500 px-2">
            Showing <strong className="text-slate-900 mx-1">{filteredExports.length}</strong> of {exports.length} export shipments
          </div>
        </div>

        {/* Time Period Filter (Departure Date Range) */}
        <div className="mt-3 pt-3 border-t border-slate-100">
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onClear={() => {
              setStartDate('');
              setEndDate('');
            }}
            totalCount={exports.length}
            filteredCount={filteredExports.length}
            dateFieldLabel="Departure Date"
          />
        </div>
      </div>

      {/* Spreadsheet Table View */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse whitespace-nowrap">
            <thead className="sticky top-0 bg-slate-100 z-10 border-b border-slate-200 shadow-2xs">
              <tr className="text-slate-700 font-semibold text-[11px]">
                {isAdmin && <th className="py-2.5 px-3 border-r border-slate-200">Actions</th>}
                <th className="py-2.5 px-3 border-r border-slate-200">Tender No</th>
                <th className="py-2.5 px-3 border-r border-slate-200">LC No</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Supplier</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Tender Type</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Movement Purpose</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Vessel & Voyage</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Departure Date</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-emerald-50/70">Containers Qty</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-emerald-50/70">Cylinders (×14)</th>
                <th className="py-2.5 px-3 border-r border-slate-200">BL No</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Invoice No</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Shipping Line</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Bill Received Date</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Bill Submit Date</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-center">Lorry Trips</th>
                <th className="py-2.5 px-3 border-r border-slate-200">FRIC Status</th>
                <th className="py-2.5 px-3 border-r border-slate-200 bg-emerald-50/70 text-slate-800">Clearence payment</th>
                <th className="py-2.5 px-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
              {filteredExports.map((exp) => {
                const isCompany = exp.tenderType === 'Company Cylinders';

                return (
                  <tr key={exp.id} className="hover:bg-emerald-50/40 transition">
                    {isAdmin && (
                      <td className="py-2 px-3 border-r border-slate-200 space-x-1">
                        <button
                          onClick={() => onOpenAddExportModal(exp)}
                          className="p-1 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded"
                          title="Edit Record"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(exp.id, exp.blNo)}
                          className="p-1 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}

                    <td className="py-2 px-3 border-r border-slate-200 font-mono font-bold text-slate-900">
                      {exp.tenderNo}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 font-mono text-slate-700">
                      {exp.lcNo || '-'}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 font-medium text-slate-900">
                      {exp.supplier}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          isCompany
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {exp.tenderType}
                      </span>
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 text-[11px] text-slate-600 max-w-[200px] truncate" title={exp.movementDescription}>
                      {exp.movementDescription || (isCompany ? 'PCCL Empty Cylinders Dispatched' : 'Supplier Empty Cylinders Returned')}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200">
                      <span className="font-semibold text-slate-800">{exp.vessel}</span>
                      <span className="text-slate-400 text-[10px] ml-1">({exp.voyage})</span>
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 text-slate-800">
                      {exp.departureDate || '-'}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 text-right font-mono font-bold text-slate-900 bg-emerald-50/30">
                      {exp.containersQuantity}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 text-right font-mono font-bold text-emerald-800 bg-emerald-50/30">
                      {exp.cylindersQuantity}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 font-mono text-slate-900">
                      {exp.blNo || '-'}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 font-mono text-slate-700">
                      {exp.invoiceNo || '-'}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 text-slate-700">
                      {exp.shippingLine}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 text-slate-500 text-[11px]">
                      {exp.clearingBillReceivedDate || '-'}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 text-slate-500 text-[11px]">
                      {exp.clearingBillSubmitDate || '-'}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200 text-center font-mono">
                      {exp.pcclLorryTrips || '-'}
                    </td>

                    <td className="py-2 px-3 border-r border-slate-200">
                      <span className="text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded text-[10px]">
                        {exp.fricStatus || 'Completed'}
                      </span>
                    </td>

                    {/* Clearence payment */}
                    <td className="py-2 px-3 border-r border-slate-200">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          exp.clearancePayment === 'Pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {exp.clearancePayment || 'Done'}
                      </span>
                    </td>

                    <td className="py-2 px-3 text-slate-500 text-[11px] max-w-xs truncate" title={exp.remarks}>
                      {exp.remarks || '-'}
                    </td>
                  </tr>
                );
              })}
              {filteredExports.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 19 : 18} className="py-12 text-center text-slate-500 bg-slate-50/60">
                    <Ship className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                    <p className="font-semibold text-slate-800">No export movements recorded</p>
                    {isAdmin && (
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                        Click <strong className="text-emerald-600 font-semibold cursor-pointer" onClick={() => onOpenAddExportModal()}>"+ Add Export Shipment"</strong> to log empty cylinder movements.
                      </p>
                    )}
                  </td>
                </tr>
              )}
            </tbody>

            {/* Aggregated Totals Footer */}
            <tfoot className="sticky bottom-0 bg-slate-900 text-white font-semibold text-xs border-t-2 border-slate-700">
              <tr>
                <td colSpan={isAdmin ? 8 : 7} className="py-2.5 px-3 text-right uppercase tracking-wider font-bold">
                  Total Export Records ({filteredExports.length}):
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-300">
                  {totalContainers} Cont
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-300">
                  {totalCylinders} Cyl
                </td>
                <td colSpan={5} className="py-2.5 px-3"></td>
                <td className="py-2.5 px-3 text-center font-mono text-slate-200">
                  {totalLorryTrips} Trips
                </td>
                <td colSpan={3} className="py-2.5 px-3"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
