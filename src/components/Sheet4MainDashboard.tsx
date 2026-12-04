import React, { useMemo } from 'react';
import {
  FileText,
  Ship,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  Percent,
  Calendar,
  Layers,
  ChevronRight,
  ExternalLink,
  Plus,
} from 'lucide-react';
import {
  TenderMaster,
  ImportShipment,
  ExportShipment,
  ReferenceData,
} from '../types/pccl';
import {
  calculateTenderSummary,
  MT_PER_CONTAINER,
  CYLINDERS_PER_CONTAINER,
  CYLINDER_CAPACITY_MT,
  isTenderFulfilled,
} from '../lib/calculations';
import { generateTenderPdfReport } from '../lib/pdfReport';

interface Sheet4Props {
  isAdmin: boolean;
  referenceData: ReferenceData;
  imports: ImportShipment[];
  exports: ExportShipment[];
  selectedTenderNo: string;
  onSelectTenderNo: (tenderNo: string) => void;
  onOpenAddImportModal: (existing?: ImportShipment) => void;
  onOpenAddExportModal: (existing?: ExportShipment) => void;
  onOpenAddTenderModal?: () => void;
}

export const Sheet4MainDashboard: React.FC<Sheet4Props> = ({
  isAdmin,
  referenceData,
  imports,
  exports,
  selectedTenderNo,
  onSelectTenderNo,
  onOpenAddImportModal,
  onOpenAddExportModal,
  onOpenAddTenderModal,
}) => {
  // Ensure selected tender is valid
  const currentTender = useMemo(() => {
    return (
      referenceData.tenders.find((t) => t.tenderNo === selectedTenderNo) ||
      referenceData.tenders[0]
    );
  }, [referenceData.tenders, selectedTenderNo]);

  const summary = useMemo(() => {
    if (!currentTender) return null;
    return calculateTenderSummary(currentTender, imports, exports);
  }, [currentTender, imports, exports]);

  const tenderImports = useMemo(() => {
    if (!currentTender) return [];
    return imports
      .filter((imp) => imp.tenderNo === currentTender.tenderNo)
      .sort((a, b) => (a.arrivalDate || '').localeCompare(b.arrivalDate || ''));
  }, [currentTender, imports]);

  const tenderExports = useMemo(() => {
    if (!currentTender) return [];
    return exports
      .filter((exp) => exp.tenderNo === currentTender.tenderNo)
      .sort((a, b) => (a.departureDate || '').localeCompare(b.departureDate || ''));
  }, [currentTender, exports]);

  const categorizedTenders = useMemo(() => {
    const active: TenderMaster[] = [];
    const fulfilled: TenderMaster[] = [];
    referenceData.tenders.forEach((t) => {
      const s = calculateTenderSummary(t, imports, exports);
      if (isTenderFulfilled(s)) {
        fulfilled.push(t);
      } else {
        active.push(t);
      }
    });
    return { active, fulfilled };
  }, [referenceData.tenders, imports, exports]);

  if (!currentTender || !summary) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs max-w-2xl mx-auto my-8">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-100 shadow-2xs">
          <Boxes className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">
          Ready for Real Chlorine Logistics Data
        </h3>
        <p className="text-xs text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
          All sample datasets have been cleared. To begin tracking chlorine shipments, packaging ratios, and cylinder balances, register your active tender contracts.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {isAdmin && onOpenAddTenderModal && (
            <button
              onClick={onOpenAddTenderModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-xs transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>+ Register First Tender Contract</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const isCompanyCylinders = currentTender.tenderType === 'Company Cylinders';

  const handleDownloadPdf = () => {
    generateTenderPdfReport(summary, tenderImports, tenderExports);
  };

  return (
    <div className="space-y-6">
      {/* ========================================================= */}
      {/* 1. TOP TENDER SELECTOR & IDENTITY BANNER */}
      {/* ========================================================= */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                Sheet 1 · Main Dashboard
              </span>
              <span className="text-xs text-slate-500">Paranthan Chemicals Company Limited</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Liquid Chlorine Logistics & Tender Reconciliation
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any tender below to calculate import fulfillment, empty-cylinder export balances, and container tracking in real time.
            </p>
          </div>

          {/* Prominent Tender Selector */}
          <div className="w-full lg:w-96 bg-slate-50 p-2.5 rounded-xl border border-slate-300 shadow-2xs">
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Select Tender to Inspect:
              </label>
              {isAdmin && onOpenAddTenderModal && (
                <button
                  onClick={onOpenAddTenderModal}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" />
                  <span>New Tender</span>
                </button>
              )}
            </div>
            <select
              value={currentTender.tenderNo}
              onChange={(e) => onSelectTenderNo(e.target.value)}
              className="w-full font-mono font-bold text-sm bg-white text-slate-900 border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <optgroup label={`Active Tenders (${categorizedTenders.active.length})`}>
                {categorizedTenders.active.map((t) => (
                  <option key={t.tenderNo} value={t.tenderNo}>
                    {t.tenderNo} · {t.tenderType} ({t.totalQuantityMT} MT)
                  </option>
                ))}
              </optgroup>
              {categorizedTenders.fulfilled.length > 0 && (
                <optgroup label={`Fulfilled Tenders (${categorizedTenders.fulfilled.length})`}>
                  {categorizedTenders.fulfilled.map((t) => (
                    <option key={t.tenderNo} value={t.tenderNo}>
                      ✓ {t.tenderNo} · Fulfilled ({t.totalQuantityMT} MT)
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
        </div>

        {/* Selected Tender Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
          <div>
            <span className="text-slate-500 text-[11px] block">Tender Number</span>
            <span className="font-mono font-bold text-slate-900">{currentTender.tenderNo}</span>
          </div>
          <div>
            <span className="text-slate-500 text-[11px] block">LC Number</span>
            <span className="font-mono font-semibold text-slate-800">{currentTender.lcNo || 'Missing'}</span>
          </div>
          <div>
            <span className="text-slate-500 text-[11px] block">Foreign Supplier</span>
            <span className="font-semibold text-slate-800 truncate block">{currentTender.supplier}</span>
          </div>
          <div>
            <span className="text-slate-500 text-[11px] block">Tender Type</span>
            <span
              className={`inline-block font-semibold px-2 py-0.5 rounded text-[11px] mt-0.5 ${
                isCompanyCylinders
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {currentTender.tenderType}
            </span>
          </div>
          <div>
            <span className="text-slate-500 text-[11px] block">Overall Status</span>
            <span
              className={`inline-flex items-center gap-1 font-semibold text-[11px] mt-0.5 ${
                isTenderFulfilled(summary)
                  ? 'text-emerald-700'
                  : summary.overallStatus === 'Over-Imported'
                  ? 'text-red-600'
                  : 'text-amber-600'
              }`}
            >
              {isTenderFulfilled(summary) ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Clock className="w-3.5 h-3.5 text-amber-600" />
              )}
              {isTenderFulfilled(summary) ? 'Fulfilled (100%)' : summary.overallStatus}
            </span>
          </div>
          <div className="flex items-center justify-end">
            <button
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs transition"
            >
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              <span>Print / PDF Report</span>
            </button>
          </div>
        </div>

        {/* Notice If Selected Tender Is Fulfilled */}
        {isTenderFulfilled(summary) && (
          <div className="mt-3.5 bg-emerald-50/80 border border-emerald-200 rounded-lg px-3.5 py-2 text-xs text-emerald-900 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Tender Fulfilled:</strong> Contract import requirement 100% fulfilled ({summary.tenderMT} MT / {summary.tenderContainers} containers). This tender is removed from the active dashboard.
              </span>
            </span>
            <span className="text-[10px] font-semibold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200 shrink-0 ml-2">
              Fulfilled Archive
            </span>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* 2. CORE KPI CARDS (TENDER, IMPORTED, REMAINING) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tender Quantity */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[11px]">1. Total Tender Quantity</span>
            <Boxes className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {summary.tenderMT.toFixed(1)} <span className="text-sm font-sans font-normal text-slate-500">MT</span>
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600 space-y-0.5 font-mono">
            <div>= <strong className="text-slate-900">{summary.tenderCylinders}</strong> Cylinders (900 kg)</div>
            <div>= <strong className="text-slate-900">{summary.tenderContainers}</strong> Containers (14/cont)</div>
          </div>
          {summary.isFractionalContainers && (
            <div className="mt-2 text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Fractional requirement ({Math.ceil(summary.tenderContainers)} operational containers)
            </div>
          )}
        </div>

        {/* Card 2: Total Imported Quantity */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[11px] text-blue-700">2. Imported Liquid Chlorine</span>
            <ArrowDownToLine className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold font-mono text-blue-700">
              {summary.importedMT.toFixed(1)} <span className="text-sm font-sans font-normal text-slate-500">MT</span>
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600 space-y-0.5 font-mono">
            <div>= <strong className="text-slate-900">{summary.importedContainers}</strong> Containers arrived</div>
            <div>= <strong className="text-slate-900">{summary.importedCylinders}</strong> Filled cylinders received</div>
          </div>
          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
              <span>Import Fulfillment:</span>
              <span className="text-blue-700 font-mono">{summary.importCompletionPct}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  summary.importCompletionPct >= 100 ? 'bg-emerald-600' : 'bg-blue-600'
                }`}
                style={{ width: `${Math.min(summary.importCompletionPct, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Remaining Quantity to Import */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[11px]">3. Remaining to Import</span>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2">
            <span
              className={`text-2xl font-bold font-mono ${
                summary.remainingImportMT <= 0 ? 'text-emerald-600' : 'text-slate-900'
              }`}
            >
              {summary.remainingImportMT.toFixed(1)} <span className="text-sm font-sans font-normal text-slate-500">MT</span>
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600 space-y-0.5 font-mono">
            <div>
              = <strong className="text-slate-900">{summary.remainingImportCylinders}</strong> Cylinders remaining
            </div>
            <div>
              = <strong className="text-slate-900">
                {Math.max(0, Math.round((summary.remainingImportMT / MT_PER_CONTAINER) * 10) / 10)}
              </strong> Containers remaining
            </div>
          </div>
          <div className="mt-3 text-[11px]">
            {summary.remainingImportMT <= 0 ? (
              <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Contract import quantity 100% fulfilled
              </span>
            ) : (
              <span className="text-slate-500">
                {tenderImports.length} partial consignment(s) received to date
              </span>
            )}
          </div>
        </div>

        {/* Card 4: Empty Cylinder Movement Indicator */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[11px] text-emerald-700">
              {isCompanyCylinders ? '4. Empty Cylinders Dispatched' : '4. Empty Cylinders Returned'}
            </span>
            <ArrowUpFromLine className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold font-mono text-emerald-700">
              {summary.exportedContainers} <span className="text-sm font-sans font-normal text-slate-500">Containers</span>
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600 space-y-0.5 font-mono">
            <div>= <strong className="text-slate-900">{summary.exportedCylinders}</strong> Cylinders exported</div>
            <div>Across <strong className="text-slate-900">{tenderExports.length}</strong> export shipment(s)</div>
          </div>
          <div className="mt-3 text-[11px]">
            {isCompanyCylinders ? (
              <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                PCCL Empty Dispatch ({summary.companyExportCompletionPct}%)
              </span>
            ) : (
              <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Supplier Cylinders Returned
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. TENDER-TYPE SPECIFIC CYLINDER TRACKING MODULE */}
      {/* ========================================================= */}
      {isCompanyCylinders ? (
        // COMPANY CYLINDERS TRACKING PANEL
        <div className="bg-gradient-to-r from-blue-50/80 via-white to-blue-50/40 rounded-xl border-2 border-blue-200 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-blue-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                Tender Type: Company Cylinders (PCCL-Owned)
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">
                PCCL Empty-Cylinder Export Tracking & Reconciliation
              </h3>
              <p className="text-xs text-slate-600">
                PCCL owns the 900 kg cylinders. Empty cylinders must be exported to {currentTender.supplier} according to the tender quantity.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Export Progress</span>
              <span className="text-lg font-bold font-mono text-blue-700">
                {summary.companyExportCompletionPct}% Complete
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            <div className="bg-white p-3.5 rounded-lg border border-slate-200">
              <span className="text-slate-500 text-[11px] block">Total Empty Export Required</span>
              <span className="text-lg font-bold font-mono text-slate-900">
                {summary.requiredEmptyExportContainers} Cont
              </span>
              <span className="text-xs text-slate-500 block mt-0.5 font-mono">
                ({summary.requiredEmptyExportCylinders} Cylinders total)
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200">
              <span className="text-slate-500 text-[11px] block">Actual Containers Exported</span>
              <span className="text-lg font-bold font-mono text-blue-700">
                {summary.exportedContainers} Cont
              </span>
              <span className="text-xs text-slate-500 block mt-0.5 font-mono">
                ({summary.exportedCylinders} Cylinders dispatched)
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border-2 border-amber-300 bg-amber-50/40">
              <span className="text-amber-800 text-[11px] font-semibold block">Outstanding Export in Containers</span>
              <span
                className={`text-xl font-bold font-mono ${
                  (summary.outstandingEmptyExportContainers ?? 0) <= 0 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {summary.outstandingEmptyExportContainers} Cont
              </span>
              <span className="text-xs text-slate-600 block mt-0.5">
                {(summary.outstandingEmptyExportContainers ?? 0) <= 0 ? 'Requirement met' : 'Still required to dispatch'}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border-2 border-amber-300 bg-amber-50/40">
              <span className="text-amber-800 text-[11px] font-semibold block">Outstanding Export in Cylinders</span>
              <span
                className={`text-xl font-bold font-mono ${
                  (summary.outstandingEmptyExportCylinders ?? 0) <= 0 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {summary.outstandingEmptyExportCylinders} Cyl
              </span>
              <span className="text-xs text-slate-600 block mt-0.5 font-mono">
                = {(summary.outstandingEmptyExportCylinders ?? 0) * 0.9} MT capacity
              </span>
            </div>
          </div>
        </div>
      ) : (
        // SUPPLIERS CYLINDERS TRACKING PANEL
        <div className="bg-gradient-to-r from-emerald-50/80 via-white to-emerald-50/40 rounded-xl border-2 border-emerald-200 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-emerald-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                Tender Type: Suppliers Cylinders (Supplier-Owned)
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">
                Supplier-Owned Cylinder Import & Return Tracking
              </h3>
              <p className="text-xs text-slate-600">
                Cylinders belong to foreign supplier ({currentTender.supplier}). No initial PCCL cylinder dispatch is required. Empty cylinders are returned after use.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-emerald-700 font-semibold block">PCCL Cylinders Required: 0 (Supplier-Owned)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            <div className="bg-white p-3.5 rounded-lg border border-slate-200">
              <span className="text-slate-500 text-[11px] block">Imported Filled Containers</span>
              <span className="text-lg font-bold font-mono text-slate-900">
                {summary.importedContainers} Cont
              </span>
              <span className="text-xs text-slate-500 block mt-0.5 font-mono">
                ({summary.importedCylinders} Cylinders received)
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200">
              <span className="text-slate-500 text-[11px] block">Returned Empty Containers</span>
              <span className="text-lg font-bold font-mono text-emerald-700">
                {summary.supplierReturnedContainers || 0} Cont
              </span>
              <span className="text-xs text-slate-500 block mt-0.5 font-mono">
                ({summary.supplierReturnedCylinders || 0} Cylinders returned)
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200">
              <span className="text-slate-500 text-[11px] block">Outstanding Cylinders to Return</span>
              <span className="text-lg font-bold font-mono text-slate-900">
                {summary.outstandingSupplierReturnContainers || 0} Cont
              </span>
              <span className="text-xs text-slate-500 block mt-0.5 font-mono">
                ({summary.outstandingSupplierReturnCylinders || 0} Cylinders currently in factory/transit)
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200">
              <span className="text-slate-500 text-[11px] block">Return Status</span>
              <span className="text-sm font-semibold text-emerald-800 block mt-1">
                {(summary.outstandingSupplierReturnContainers || 0) === 0 && summary.importedContainers > 0
                  ? 'All Received Cylinders Returned'
                  : `${summary.outstandingSupplierReturnContainers || 0} Cont in circulation`}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. VISUAL COMPARISON AND CONTAINER MOVEMENT CHARTS */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Progress Comparison */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
            <span>Tender vs. Imported vs. Remaining Balance (MT)</span>
            <span className="text-xs font-mono font-normal text-slate-500">Unit: Metric Tons</span>
          </h4>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-slate-700">Total Contracted:</span>
                <span className="font-mono font-bold text-slate-900">{summary.tenderMT} MT (100%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3">
                <div className="bg-slate-700 h-3 rounded-full w-full" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-blue-700">Total Imported to Date:</span>
                <span className="font-mono font-bold text-blue-700">
                  {summary.importedMT} MT ({summary.importCompletionPct}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all"
                  style={{ width: `${Math.min(summary.importCompletionPct, 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-slate-500">Remaining to Import:</span>
                <span className="font-mono font-bold text-slate-700">
                  {summary.remainingImportMT} MT ({Math.max(0, Math.round(100 - summary.importCompletionPct))}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3">
                <div
                  className="bg-amber-400 h-3 rounded-full transition-all"
                  style={{ width: `${Math.max(0, 100 - summary.importCompletionPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Movement Flow (Imports vs Exports Breakdown) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
            <span>Container Logistics Summary</span>
            <span className="text-xs text-slate-500">Total Movements</span>
          </h4>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-blue-50/60 p-4 rounded-xl border border-blue-200">
              <ArrowDownToLine className="w-5 h-5 text-blue-600 mx-auto mb-1" />
              <span className="text-xs text-slate-600 block">Import Shipments</span>
              <span className="text-xl font-bold font-mono text-blue-900 block mt-1">
                {tenderImports.length} Consignments
              </span>
              <span className="text-xs font-mono text-blue-700 block mt-0.5">
                {summary.importedContainers} Containers / {summary.importedCylinders} Cyl
              </span>
            </div>

            <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200">
              <ArrowUpFromLine className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <span className="text-xs text-slate-600 block">Export Shipments</span>
              <span className="text-xl font-bold font-mono text-emerald-900 block mt-1">
                {tenderExports.length} Consignments
              </span>
              <span className="text-xs font-mono text-emerald-700 block mt-0.5">
                {summary.exportedContainers} Containers / {summary.exportedCylinders} Cyl
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Port: Colombo Port / Normal Customs Clearance</span>
            <span>Plant: Paranthan Chemicals, Northern Province</span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. SHIPMENT HISTORY TABLE FOR SELECTED TENDER */}
      {/* ========================================================= */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Shipment Consignments History for {currentTender.tenderNo}
            </h3>
            <p className="text-xs text-slate-500">
              All import partial shipments and export cylinder dispatches linked to this tender.
            </p>
          </div>
          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAddImportModal()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Import</span>
              </button>
              <button
                onClick={() => onOpenAddExportModal()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Export</span>
              </button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/90 text-slate-700 font-semibold border-b border-slate-200">
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Vessel & Voyage</th>
                <th className="py-2.5 px-3">BL Number</th>
                <th className="py-2.5 px-3 text-right">Quantity MT</th>
                <th className="py-2.5 px-3 text-right">Containers</th>
                <th className="py-2.5 px-3 text-right">Cylinders</th>
                <th className="py-2.5 px-3">Customs Cusdec</th>
                <th className="py-2.5 px-3">Shipping Line</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
              {/* Import records */}
              {tenderImports.map((imp) => (
                <tr key={imp.id} className="hover:bg-slate-50 transition">
                  <td className="py-2.5 px-3 font-semibold text-blue-700">
                    <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-[10px]">
                      IMPORT
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-800">{imp.arrivalDate || '-'}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-900">
                    {imp.vessel} <span className="text-slate-400 text-[10px]">({imp.voyage})</span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-900">{imp.blNo || '-'}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                    {imp.quantityMT.toFixed(1)} MT
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-800">
                    {imp.containersQuantity} cont
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                    {imp.cylindersQuantity} cyl
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">
                    {imp.cusdecNo || <span className="text-amber-600 italic">Pending</span>}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 text-[11px]">{imp.shippingLine}</td>
                  <td className="py-2.5 px-3">
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-[10px]">
                      Cleared & Received
                    </span>
                  </td>
                </tr>
              ))}

              {/* Export records */}
              {tenderExports.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50 transition">
                  <td className="py-2.5 px-3 font-semibold text-emerald-700">
                    <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px]">
                      EXPORT
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-800">{exp.departureDate || '-'}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-900">
                    {exp.vessel} <span className="text-slate-400 text-[10px]">({exp.voyage})</span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-900">{exp.blNo || '-'}</td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-400">
                    - (Empty)
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700">
                    {exp.containersQuantity} cont
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-800">
                    {exp.cylindersQuantity} cyl
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                    {exp.invoiceNo || '-'}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 text-[11px]">{exp.shippingLine}</td>
                  <td className="py-2.5 px-3">
                    <span className="text-blue-700 font-medium bg-blue-50 px-2 py-0.5 rounded text-[10px]">
                      Dispatched
                    </span>
                  </td>
                </tr>
              ))}

              {tenderImports.length === 0 && tenderExports.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-6 text-center text-slate-400 italic">
                    No shipments logged yet for Tender {currentTender.tenderNo}.{isAdmin ? ' Use buttons above to log import or export.' : ''}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 6. EXCEPTIONS & ACTIVE ALERTS PANEL FOR THIS TENDER */}
      {/* ========================================================= */}
      {summary.alerts.length > 0 && (
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 shadow-xs">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Operational Exceptions & Audit Alerts for {currentTender.tenderNo}</span>
          </div>
          <ul className="space-y-1.5 text-xs text-amber-900 pl-5 list-disc">
            {summary.alerts.map((alert, idx) => (
              <li key={idx} className="leading-relaxed">
                {alert}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
