import React, { useState, useMemo } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Filter,
  FileSpreadsheet,
  ArrowRight,
  ShieldAlert,
  Search,
} from 'lucide-react';
import {
  ReferenceData,
  ImportShipment,
  ExportShipment,
  SystemAlert,
} from '../types/pccl';
import { calculateTenderSummary, generateSystemAlerts } from '../lib/calculations';

interface Sheet5Props {
  referenceData: ReferenceData;
  imports: ImportShipment[];
  exports: ExportShipment[];
  onSelectTender: (tenderNo: string) => void;
}

export const Sheet5ShipmentSummaryAlerts: React.FC<Sheet5Props> = ({
  referenceData,
  imports,
  exports,
  onSelectTender,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [alertSeverityFilter, setAlertSeverityFilter] = useState<'ALL' | 'high' | 'medium' | 'low'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate summaries for each tender
  const summaries = useMemo(() => {
    return referenceData.tenders.map((t) =>
      calculateTenderSummary(t, imports, exports)
    );
  }, [referenceData.tenders, imports, exports]);

  // Generate system-wide alerts
  const allAlerts = useMemo(() => {
    return generateSystemAlerts(referenceData.tenders, imports, exports);
  }, [referenceData.tenders, imports, exports]);

  const filteredSummaries = useMemo(() => {
    return summaries.filter((s) => {
      if (filterStatus !== 'ALL') {
        if (filterStatus === 'Completed' && s.overallStatus !== 'Completed') return false;
        if (filterStatus === 'In Progress' && s.overallStatus !== 'In Progress') return false;
        if (filterStatus === 'Action Needed' && s.validationStatus === 'Reconciled') return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          s.tenderNo.toLowerCase().includes(q) ||
          s.supplier.toLowerCase().includes(q) ||
          s.lcNo.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [summaries, filterStatus, searchQuery]);

  const filteredAlerts = useMemo(() => {
    return allAlerts.filter((a) => {
      if (alertSeverityFilter !== 'ALL' && a.severity !== alertSeverityFilter) return false;
      return true;
    });
  }, [allAlerts, alertSeverityFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                Sheet 5 · Master Summary Matrix & Automated Alerts
              </span>
              <span className="text-xs text-slate-500">Paranthan Chemicals Company Limited</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1 flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 text-amber-600" />
              Shipment Summary and Alerts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Consolidated tender-wise aggregation table summarizing every tender in one row, paired with real-time audit alerts for supplies oversight.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-900 font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>{allAlerts.length} Active System Alerts</span>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tender summary..."
              className="px-3 py-1 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-[11px] font-medium">Filter Status:</span>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
              <button
                onClick={() => setFilterStatus('ALL')}
                className={`px-2.5 py-1 rounded text-xs transition ${
                  filterStatus === 'ALL' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
                }`}
              >
                All ({summaries.length})
              </button>
              <button
                onClick={() => setFilterStatus('In Progress')}
                className={`px-2.5 py-1 rounded text-xs transition ${
                  filterStatus === 'In Progress' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
                }`}
              >
                In Progress
              </button>
              <button
                onClick={() => setFilterStatus('Completed')}
                className={`px-2.5 py-1 rounded text-xs transition ${
                  filterStatus === 'Completed' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
                }`}
              >
                Completed
              </button>
              <button
                onClick={() => setFilterStatus('Action Needed')}
                className={`px-2.5 py-1 rounded text-xs transition ${
                  filterStatus === 'Action Needed' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
                }`}
              >
                Discrepancies / Alerts
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. TENDER-WISE MASTER SUMMARY TABLE (1 ROW PER TENDER) */}
      {/* ========================================================= */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-blue-600" />
              Tender-Wise Reconciliation Matrix
            </h3>
            <p className="text-[11px] text-slate-500">
              Aggregated across all valid shipment records for each tender.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono">
            1 Container = 14 Cylinders = 12.6 MT
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-semibold text-[11px] border-b border-slate-200">
                <th className="py-2.5 px-3 border-r border-slate-200">Tender Number</th>
                <th className="py-2.5 px-3 border-r border-slate-200">LC Number</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Supplier</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Tender Type</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right">Tender MT</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right">Tender Cyl</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-blue-50/50">Imported MT</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-blue-50/50">Imported Cont</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-blue-50/50">Imported Cyl</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-emerald-50/50">Exported Cont</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-emerald-50/50">Exported Cyl</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right">Remaining MT</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right">Remaining Cyl</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right bg-amber-50/50">Outstanding Company Export</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right">Outstanding Supplier Return</th>
                <th className="py-2.5 px-3 border-r border-slate-200 text-right">Import %</th>
                <th className="py-2.5 px-3 border-r border-slate-200">Validation Status</th>
                <th className="py-2.5 px-3 text-center">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredSummaries.map((s) => {
                const isCompany = s.tenderType === 'Company Cylinders';

                return (
                  <tr key={s.tenderNo} className="hover:bg-slate-50/80 transition">
                    <td className="py-2.5 px-3 border-r border-slate-200 font-mono font-bold text-slate-900">
                      {s.tenderNo}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 font-mono text-slate-700">
                      {s.lcNo || '-'}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 font-medium text-slate-900">
                      {s.supplier}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          isCompany
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {s.tenderType}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono font-semibold text-slate-900">
                      {s.tenderMT.toFixed(1)} MT
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono text-slate-700">
                      {s.tenderCylinders}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono font-bold text-blue-800 bg-blue-50/20">
                      {s.importedMT.toFixed(1)} MT
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono font-semibold text-blue-900 bg-blue-50/20">
                      {s.importedContainers}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono text-slate-700 bg-blue-50/20">
                      {s.importedCylinders}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono font-bold text-emerald-800 bg-emerald-50/20">
                      {s.exportedContainers}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono text-slate-700 bg-emerald-50/20">
                      {s.exportedCylinders}
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono font-semibold text-slate-800">
                      {s.remainingImportMT.toFixed(1)} MT
                    </td>

                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono text-slate-700">
                      {s.remainingImportCylinders}
                    </td>

                    {/* Outstanding Company Export */}
                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono bg-amber-50/20">
                      {isCompany ? (
                        <span
                          className={`font-bold ${
                            (s.outstandingEmptyExportContainers ?? 0) <= 0
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {s.outstandingEmptyExportContainers} cont ({s.outstandingEmptyExportCylinders} cyl)
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">N/A (Supplier-Owned)</span>
                      )}
                    </td>

                    {/* Outstanding Supplier Return */}
                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono">
                      {!isCompany ? (
                        <span className="font-semibold text-slate-800">
                          {s.outstandingSupplierReturnContainers || 0} cont ({s.outstandingSupplierReturnCylinders || 0} cyl)
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">N/A</span>
                      )}
                    </td>

                    {/* Import % */}
                    <td className="py-2.5 px-3 border-r border-slate-200 text-right font-mono font-bold text-slate-900">
                      {s.importCompletionPct}%
                    </td>

                    {/* Validation Status */}
                    <td className="py-2.5 px-3 border-r border-slate-200">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                          s.validationStatus === 'Reconciled'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : s.validationStatus === 'Quantity Mismatch'
                            ? 'bg-red-50 text-red-800 border border-red-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {s.validationStatus}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={() => onSelectTender(s.tenderNo)}
                        className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition"
                        title="View Tender in Main Dashboard"
                      >
                        <ArrowRight className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredSummaries.length === 0 && (
                <tr>
                  <td colSpan={18} className="py-12 text-center text-slate-500 bg-slate-50/60">
                    <FileSpreadsheet className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                    <p className="font-semibold text-slate-800">No tender summaries found</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      All sample tenders have been cleared. Once you register your contracts in Sheet 1, their real-time reconciliation and alert metrics will appear here.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. DEDICATED ALERTS & AUDIT EXCEPTIONS SECTION */}
      {/* ========================================================= */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              Automated Discrepancy & Audit Alerts ({filteredAlerts.length})
            </h3>
            <p className="text-xs text-slate-500">
              Flags missing LC/Cusdecs, duplicate container numbers, container-MT discrepancies, and outstanding empty-cylinder balances.
            </p>
          </div>

          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg text-xs">
            <button
              onClick={() => setAlertSeverityFilter('ALL')}
              className={`px-2.5 py-1 rounded text-xs transition ${
                alertSeverityFilter === 'ALL' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              All Alerts ({allAlerts.length})
            </button>
            <button
              onClick={() => setAlertSeverityFilter('high')}
              className={`px-2.5 py-1 rounded text-xs transition ${
                alertSeverityFilter === 'high' ? 'bg-white text-red-700 shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              High Priority ({allAlerts.filter((a) => a.severity === 'high').length})
            </button>
            <button
              onClick={() => setAlertSeverityFilter('medium')}
              className={`px-2.5 py-1 rounded text-xs transition ${
                alertSeverityFilter === 'medium' ? 'bg-white text-amber-700 shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              Medium ({allAlerts.filter((a) => a.severity === 'medium').length})
            </button>
            <button
              onClick={() => setAlertSeverityFilter('low')}
              className={`px-2.5 py-1 rounded text-xs transition ${
                alertSeverityFilter === 'low' ? 'bg-white text-blue-700 shadow-xs font-bold' : 'text-slate-600'
              }`}
            >
              Low ({allAlerts.filter((a) => a.severity === 'low').length})
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex items-start justify-between p-3.5 rounded-lg border text-xs transition ${
                alert.severity === 'high'
                  ? 'bg-red-50/70 border-red-200 text-red-900'
                  : alert.severity === 'medium'
                  ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                  : 'bg-blue-50/70 border-blue-200 text-blue-900'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    alert.severity === 'high'
                      ? 'text-red-600'
                      : alert.severity === 'medium'
                      ? 'text-amber-600'
                      : 'text-blue-600'
                  }`}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{alert.title}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/70 border border-black/10">
                      Tender: {alert.tenderNo}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Sheet: {alert.sheetName}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-700 leading-relaxed">{alert.message}</p>
                </div>
              </div>

              <button
                onClick={() => onSelectTender(alert.tenderNo)}
                className="shrink-0 px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 font-medium rounded border border-slate-300 shadow-2xs text-[11px] transition flex items-center gap-1"
              >
                <span>Inspect</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}

          {filteredAlerts.length === 0 && (
            <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-lg border border-slate-200 text-xs">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
              All records for selected filter are reconciled with no exceptions detected.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
