import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  AlertCircle,
  CheckCircle,
  FileText,
  Clock,
  ArrowDownToLine,
  SlidersHorizontal,
  Ship,
} from 'lucide-react';
import { ImportShipment, ReferenceData } from '../types/pccl';
import { MT_PER_CONTAINER } from '../lib/calculations';
import { DateRangeFilter } from './DateRangeFilter';

interface Sheet2Props {
  isAdmin: boolean;
  imports: ImportShipment[];
  referenceData: ReferenceData;
  onUpdateImports: (updated: ImportShipment[]) => void;
  onOpenAddImportModal: (existing?: ImportShipment) => void;
  onNotify?: (message: string) => void;
}

export const Sheet2ImportData: React.FC<Sheet2Props> = ({
  isAdmin,
  imports,
  referenceData,
  onUpdateImports,
  onOpenAddImportModal,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTenderFilter, setSelectedTenderFilter] = useState('ALL');
  const [selectedSupplierFilter, setSelectedSupplierFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleDelete = (id: string, blNo: string) => {
    if (!isAdmin) return;
    onUpdateImports(imports.filter((imp) => imp.id !== id));
    onNotify?.(`✓ Import record (BL: ${blNo || id}) deleted successfully.`);
  };

  const filteredImports = useMemo(() => {
    return imports.filter((imp) => {
      if (selectedTenderFilter !== 'ALL' && imp.tenderNo !== selectedTenderFilter) return false;
      if (selectedSupplierFilter !== 'ALL' && imp.supplier !== selectedSupplierFilter) return false;
      if (startDate && imp.arrivalDate && imp.arrivalDate < startDate) return false;
      if (endDate && imp.arrivalDate && imp.arrivalDate > endDate) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const match =
          imp.tenderNo.toLowerCase().includes(query) ||
          imp.blNo.toLowerCase().includes(query) ||
          imp.vessel.toLowerCase().includes(query) ||
          imp.invoiceNo.toLowerCase().includes(query) ||
          imp.cusdecNo.toLowerCase().includes(query) ||
          imp.containerNumbers.toLowerCase().includes(query) ||
          (imp.clearancePayment && imp.clearancePayment.toLowerCase().includes(query)) ||
          (imp.shippingGuarantee && imp.shippingGuarantee.toLowerCase().includes(query)) ||
          (imp.originalDocsStatus && imp.originalDocsStatus.toLowerCase().includes(query));
        if (!match) return false;
      }
      return true;
    });
  }, [imports, selectedTenderFilter, selectedSupplierFilter, startDate, endDate, searchQuery]);

  // Aggregate totals
  const totalMT = Math.round(filteredImports.reduce((acc, cur) => acc + (Number(cur.quantityMT) || 0), 0) * 10) / 10;
  const totalContainers = filteredImports.reduce((acc, cur) => acc + (Number(cur.containersQuantity) || 0), 0);
  const totalCylinders = filteredImports.reduce((acc, cur) => acc + (Number(cur.cylindersQuantity) || 0), 0);
  const totalDutyLKR = filteredImports.reduce((acc, cur) => acc + (Number(cur.customsDutyLKR) || 0), 0);
  const totalDepositsLKR = filteredImports.reduce((acc, cur) => acc + (Number(cur.containerDepositAmountLKR) || 0), 0);
  const totalRefundedLKR = filteredImports.reduce((acc, cur) => acc + (Number(cur.containerDepositRefundAmountLKR) || 0), 0);

  return (
    <div className="space-y-4">
      {/* Top Controls Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                Sheet 5 · Import Data sheet
              </span>
              <span className="text-xs text-slate-500">Paranthan Chemicals Company Limited</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
              <ArrowDownToLine className="w-5 h-5 text-blue-600" />
              Import Data Sheet
            </h2>
            <p className="text-xs text-slate-500">
              Complete shipment-level records for liquid chlorine imports, vessel arrivals, customs clearance (Cusdec), and container deposits.
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => onOpenAddImportModal()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Import Shipment</span>
              </button>
            </div>
          )}
        </div>

        {/* Filters and Search Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-4 pt-3 border-t border-slate-100 text-xs">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search BL, Cusdec, Vessel, Container, Clearance..."
              className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Tender Filter */}
          <div>
            <select
              value={selectedTenderFilter}
              onChange={(e) => setSelectedTenderFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            >
              <option value="ALL">All Tenders ({imports.length} shipments)</option>
              {referenceData.tenders.map((t) => (
                <option key={t.tenderNo} value={t.tenderNo}>
                  {t.tenderNo} ({t.tenderType})
                </option>
              ))}
            </select>
          </div>

          {/* Supplier Filter */}
          <div>
            <select
              value={selectedSupplierFilter}
              onChange={(e) => setSelectedSupplierFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            >
              <option value="ALL">All Suppliers</option>
              {referenceData.suppliers.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Total Filtered Count */}
          <div className="flex items-center text-xs text-slate-500 px-2">
            Showing <strong className="text-slate-900 mx-1">{filteredImports.length}</strong> of {imports.length} shipments
          </div>
        </div>

        {/* Time Period Filter (Arrival Date Range) */}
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
            totalCount={imports.length}
            filteredCount={filteredImports.length}
            dateFieldLabel="Arrival Date"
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
                <th className="py-2.5 px-3 border-r border-slate-200">Tender Type</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Supplier</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Vessel & Voyage</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Arrival Date</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-blue-50/70">Quantity MT</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-blue-50/70">Containers</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-blue-50/70">Cylinders</th>
                <th className="py-2.5 px-3 border-r border-slate-200">BL No</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Cusdec No & Date</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right">Customs Duty (LKR)</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right">Deposit (LKR)</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right">Deposit Refund</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Shipping Line</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Clearance Type</th>
                <th className="py-2.5 px-3 border-r border-slate-200">GRR No & Date</th>
                <th className="py-2.5 px-3 border-r border-slate-200 bg-amber-50/70 text-slate-800">Clearence payment</th>
                <th className="py-2.5 px-3 border-r border-slate-200 bg-amber-50/70 text-slate-800">shipping gurantee</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-center">Lorry Trips</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Original Document</th>
                <th className="py-2.5 px-3">Validation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
              {filteredImports.map((imp) => {
                const expectedMT = Math.round(imp.containersQuantity * MT_PER_CONTAINER * 100) / 100;
                const hasMismatch = Math.abs(expectedMT - imp.quantityMT) > 0.05 && imp.containersQuantity > 0;
                const hasPendingDeposit = imp.containerDepositAmountLKR > 0 && imp.containerDepositRefundAmountLKR < imp.containerDepositAmountLKR;

                return (
                  <tr key={imp.id} className="hover:bg-blue-50/40 transition">
                    {/* Actions */}
                    {isAdmin && (
                      <td className="py-2 px-3 border-r border-slate-200 space-x-1">
                        <button
                          onClick={() => onOpenAddImportModal(imp)}
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit Record"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(imp.id, imp.blNo)}
                          className="p-1 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}

                    {/* Tender No */}
                    <td className="py-2 px-3 border-r border-slate-200 font-mono font-bold text-slate-900">
                      {imp.tenderNo}
                    </td>

                    {/* LC No */}
                    <td className="py-2 px-3 border-r border-slate-200 font-mono text-slate-700">
                      {imp.lcNo || '-'}
                    </td>

                    {/* Tender Type */}
                    <td className="py-2 px-3 border-r border-slate-200">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          imp.tenderType === 'Company Cylinders'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {imp.tenderType}
                      </span>
                    </td>

                    {/* Supplier */}
                    <td className="py-2 px-3 border-r border-slate-200 font-medium text-slate-900">
                      {imp.supplier}
                    </td>

                    {/* Vessel & Voyage */}
                    <td className="py-2 px-3 border-r border-slate-200">
                      <span className="font-semibold text-slate-800">{imp.vessel}</span>
                      <span className="text-slate-400 text-[10px] ml-1">({imp.voyage})</span>
                    </td>

                    {/* Arrival Date */}
                    <td className="py-2 px-3 border-r border-slate-200 text-slate-800">
                      {imp.arrivalDate || '-'}
                    </td>

                    {/* Quantity MT */}
                    <td className="py-2 px-3 border-r border-slate-200 text-right font-mono font-bold text-slate-900 bg-blue-50/30">
                      {imp.quantityMT.toFixed(1)} MT
                    </td>

                    {/* Containers */}
                    <td className="py-2 px-3 border-r border-slate-200 text-right font-mono font-semibold text-slate-800 bg-blue-50/30">
                      {imp.containersQuantity}
                    </td>

                    {/* Cylinders */}
                    <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-700 bg-blue-50/30">
                      {imp.cylindersQuantity}
                    </td>

                    {/* BL No */}
                    <td className="py-2 px-3 border-r border-slate-200 font-mono text-slate-900">
                      {imp.blNo || <span className="text-red-500 italic">Missing</span>}
                    </td>

                    {/* Cusdec */}
                    <td className="py-2 px-3 border-r border-slate-200">
                      {imp.cusdecNo ? (
                        <div>
                          <span className="font-mono text-slate-900 font-medium">{imp.cusdecNo}</span>
                          <span className="text-[10px] text-slate-400 block">{imp.cusdecDate}</span>
                        </div>
                      ) : (
                        <span className="text-amber-600 italic">Pending Cusdec</span>
                      )}
                    </td>

                    {/* Duty LKR */}
                    <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-800">
                      {imp.customsDutyLKR ? `LKR ${imp.customsDutyLKR.toLocaleString()}` : '-'}
                    </td>

                    {/* Deposit Amount LKR */}
                    <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-800">
                      {imp.containerDepositAmountLKR ? `LKR ${imp.containerDepositAmountLKR.toLocaleString()}` : '-'}
                    </td>

                    {/* Deposit Refund */}
                    <td className="py-2 px-3 border-r border-slate-200 text-right font-mono">
                      {hasPendingDeposit ? (
                        <span className="text-amber-600 font-semibold">
                          Refund Pending
                        </span>
                      ) : imp.containerDepositRefundAmountLKR > 0 ? (
                        <span className="text-emerald-700">Refunded</span>
                      ) : (
                        '-'
                      )}
                    </td>

                    {/* Shipping Line */}
                    <td className="py-2 px-3 border-r border-slate-200 text-slate-700">
                      {imp.shippingLine}
                    </td>

                    {/* Clearance Type */}
                    <td className="py-2 px-3 border-r border-slate-200 text-slate-600 text-[11px]">
                      {imp.clearanceType}
                    </td>

                    {/* GRR No & Date */}
                    <td className="py-2 px-3 border-r border-slate-200 font-mono text-[11px]">
                      {imp.grrNo ? `${imp.grrNo} (${imp.grrDate || '-'})` : '-'}
                    </td>

                    {/* Clearence payment */}
                    <td className="py-2 px-3 border-r border-slate-200">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          imp.clearancePayment === 'Done'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {imp.clearancePayment || 'Pending'}
                      </span>
                    </td>

                    {/* shipping gurantee */}
                    <td className="py-2 px-3 border-r border-slate-200">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                          imp.shippingGuarantee === 'Cancelled'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {imp.shippingGuarantee || 'Pending'}
                      </span>
                    </td>

                    {/* PCCL Lorry Trips */}
                    <td className="py-2 px-3 border-r border-slate-200 text-center font-mono">
                      {imp.pcclLorryTrips || '-'}
                    </td>

                    {/* Original Document with 30-Day Alert */}
                    <td className="py-2 px-3 border-r border-slate-200 text-[11px]">
                      {(() => {
                        const daysSinceArrival = imp.arrivalDate
                          ? Math.floor((Date.now() - new Date(imp.arrivalDate).getTime()) / (1000 * 60 * 60 * 24))
                          : 0;
                        const isOverdue = imp.originalDocsStatus === 'Pending' && !!imp.arrivalDate && daysSinceArrival >= 30;

                        if (isOverdue) {
                          return (
                            <div
                              className="inline-flex items-center gap-1 text-red-700 font-bold bg-red-100 px-2 py-0.5 rounded border border-red-300 animate-pulse"
                              title={`Arrival date: ${imp.arrivalDate}. Original document pending for ${daysSinceArrival} days (over 30-day limit)!`}
                            >
                              <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                              <span>Pending ({daysSinceArrival}d Alert!)</span>
                            </div>
                          );
                        }

                        return (
                          <span
                            className={`font-semibold px-2 py-0.5 rounded ${
                              imp.originalDocsStatus === 'Received'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {imp.originalDocsStatus || 'Pending'}
                          </span>
                        );
                      })()}
                    </td>

                    {/* Validation Status */}
                    <td className="py-2 px-3">
                      {hasMismatch ? (
                        <span className="text-red-700 font-semibold bg-red-50 px-2 py-0.5 rounded border border-red-200 text-[10px]">
                          MT / Cont Mismatch
                        </span>
                      ) : hasPendingDeposit ? (
                        <span className="text-amber-700 font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[10px]">
                          Deposit Pending
                        </span>
                      ) : (
                        <span className="text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
                          Reconciled OK
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredImports.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 23 : 22} className="py-12 text-center text-slate-500 bg-slate-50/60">
                    <Ship className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <p className="font-semibold text-slate-800">No import shipments recorded</p>
                    {isAdmin && (
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                        Click <strong className="text-blue-600 font-semibold cursor-pointer" onClick={() => onOpenAddImportModal()}>"+ Add Import Shipment"</strong> to log incoming shipments.
                      </p>
                    )}
                  </td>
                </tr>
              )}
            </tbody>

            {/* Aggregated Totals Footer */}
            <tfoot className="sticky bottom-0 bg-slate-900 text-white font-semibold text-xs border-t-2 border-slate-700">
              <tr>
                <td colSpan={isAdmin ? 7 : 6} className="py-2.5 px-3 text-right uppercase tracking-wider font-bold">
                  Total Active Records ({filteredImports.length}):
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-300">
                  {totalMT.toFixed(1)} MT
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-white">
                  {totalContainers} Cont
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-white">
                  {totalCylinders} Cyl
                </td>
                <td colSpan={2} className="py-2.5 px-3"></td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-200">
                  LKR {totalDutyLKR.toLocaleString()}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-200">
                  LKR {totalDepositsLKR.toLocaleString()}
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-emerald-400">
                  LKR {totalRefundedLKR.toLocaleString()}
                </td>
                <td colSpan={8} className="py-2.5 px-3"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
