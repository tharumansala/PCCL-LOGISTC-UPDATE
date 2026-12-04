import React, { useState, useMemo } from 'react';
import {
  Boxes,
  PieChart as PieIcon,
  ArrowRight,
  TrendingUp,
  Ship,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  FileSpreadsheet,
  Archive,
  CheckCheck,
  Filter,
} from 'lucide-react';
import { ReferenceData, ImportShipment, ExportShipment, TenderMaster, TenderSummary } from '../types/pccl';
import { calculateTenderSummary, MT_PER_CONTAINER, isTenderFulfilled } from '../lib/calculations';

interface SheetAllTenderSummaryProps {
  isAdmin: boolean;
  referenceData: ReferenceData;
  imports: ImportShipment[];
  exports: ExportShipment[];
  onSelectTender: (tenderNo: string) => void;
  onOpenAddTenderModal: () => void;
}

interface TenderPieProps {
  importedContainers: number;
  pendingContainers: number;
  totalContainers: number;
  completionPct: number;
}

const TenderPieChart: React.FC<TenderPieProps> = ({
  importedContainers,
  pendingContainers,
  totalContainers,
  completionPct,
}) => {
  const size = 160;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Percentage imported
  const pct = totalContainers > 0 ? Math.min(importedContainers / totalContainers, 1) : 0;
  const strokeDashoffset = circumference - pct * circumference;

  return (
    <div className="relative flex items-center justify-center w-40 h-40 shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
        {/* Background Track: Pending to Import Containers */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#f1f5f9"
          strokeWidth={strokeWidth}
        />
        {/* Pending Slices Ring */}
        {pendingContainers > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#f59e0b"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={0}
            opacity={0.3}
          />
        )}
        {/* Imported Slices Ring */}
        {importedContainers > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#0284c7"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        )}
      </svg>
      {/* Center Label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-black font-mono tracking-tight text-slate-900">
          {completionPct.toFixed(1)}%
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Fulfilled
        </span>
      </div>
    </div>
  );
};

export const SheetAllTenderSummary: React.FC<SheetAllTenderSummaryProps> = ({
  isAdmin,
  referenceData,
  imports,
  exports,
  onSelectTender,
  onOpenAddTenderModal,
}) => {
  // View mode: 'active' (default) shows ONLY active unfulfilled tenders; 'fulfilled' shows archived completed tenders
  const [viewMode, setViewMode] = useState<'active' | 'fulfilled'>('active');

  // Compute and split tender summaries into active vs fulfilled
  const { activeSummaries, fulfilledSummaries } = useMemo(() => {
    const active: Array<{ tender: TenderMaster; summary: TenderSummary }> = [];
    const fulfilled: Array<{ tender: TenderMaster; summary: TenderSummary }> = [];

    referenceData.tenders.forEach((tender) => {
      const summary = calculateTenderSummary(tender, imports, exports);
      if (isTenderFulfilled(summary)) {
        fulfilled.push({ tender, summary });
      } else {
        active.push({ tender, summary });
      }
    });

    return { activeSummaries: active, fulfilledSummaries: fulfilled };
  }, [referenceData.tenders, imports, exports]);

  // Aggregate active fleet totals - fulfilled tenders are excluded from active fleet metrics!
  const aggregate = useMemo(() => {
    let totalContractedMT = 0;
    let totalContractedCont = 0;
    let totalImportedMT = 0;
    let totalImportedCont = 0;
    let totalPendingCont = 0;

    activeSummaries.forEach(({ tender, summary }) => {
      totalContractedMT += tender.totalQuantityMT || 0;
      totalContractedCont += summary.tenderContainers || 0;
      totalImportedMT += summary.importedMT || 0;
      totalImportedCont += summary.importedContainers || 0;
      totalPendingCont += summary.pendingContainers || 0;
    });

    const overallPct =
      totalContractedMT > 0 ? (totalImportedMT / totalContractedMT) * 100 : 0;

    return {
      totalActiveTenders: activeSummaries.length,
      totalContractedMT: Math.round(totalContractedMT * 10) / 10,
      totalContractedCont: Math.round(totalContractedCont * 10) / 10,
      totalImportedMT: Math.round(totalImportedMT * 10) / 10,
      totalImportedCont: Math.round(totalImportedCont * 10) / 10,
      totalPendingCont: Math.round(totalPendingCont * 10) / 10,
      overallPct: Math.round(overallPct * 10) / 10,
    };
  }, [activeSummaries]);

  // Active cards to display according to viewMode
  const displayedCards = viewMode === 'active' ? activeSummaries : fulfilledSummaries;

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                Sheet 2 · Master Overview
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-xs text-slate-500">Paranthan Chemicals Company Limited</span>
              <span className="text-slate-400">·</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Active Tenders Only
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              All Tender Summary & Container Fulfillment Dashboard
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Visual fleet status across active tenders with pending container fulfillment. Fulfilled tenders (100% completed) are excluded from the active dashboard.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={onOpenAddTenderModal}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-xs transition flex items-center gap-1.5 self-start lg:self-auto shrink-0"
            >
              <span>+ Add New Tender</span>
            </button>
          )}
        </div>

        {/* 2. Top Fleet KPI Summary Strip (Active Tenders Only) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5 pt-5 border-t border-slate-100">
          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Active Tenders
            </span>
            <span className="text-lg font-bold font-mono text-slate-900 mt-0.5 block tabular-nums">
              {aggregate.totalActiveTenders}
            </span>
            <span className="text-[10px] text-slate-500">
              {fulfilledSummaries.length > 0
                ? `${fulfilledSummaries.length} fulfilled removed`
                : 'In-progress contracts'}
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Contracted Volume
            </span>
            <span className="text-lg font-bold font-mono text-slate-900 mt-0.5 block tabular-nums">
              {aggregate.totalContractedMT.toLocaleString()} MT
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              ~{aggregate.totalContractedCont} Containers
            </span>
          </div>

          <div className="bg-blue-50/60 p-3 rounded-lg border border-blue-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">
              Imported Containers
            </span>
            <span className="text-lg font-bold font-mono text-blue-900 mt-0.5 block tabular-nums">
              {aggregate.totalImportedCont} Cont
            </span>
            <span className="text-[10px] text-blue-600 font-mono">
              {aggregate.totalImportedMT.toLocaleString()} MT received
            </span>
          </div>

          <div className="bg-amber-50/60 p-3 rounded-lg border border-amber-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
              Pending Containers
            </span>
            <span className="text-lg font-bold font-mono text-amber-900 mt-0.5 block tabular-nums">
              {aggregate.totalPendingCont} Cont
            </span>
            <span className="text-[10px] text-amber-600 font-mono">
              Awaiting shipment
            </span>
          </div>

          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Import Volume Left
            </span>
            <span className="text-lg font-bold font-mono text-slate-900 mt-0.5 block tabular-nums">
              {(Math.round((aggregate.totalContractedMT - aggregate.totalImportedMT) * 10) / 10).toLocaleString()} MT
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Remaining quota</span>
          </div>

          <div className="bg-emerald-50/60 p-3 rounded-lg border border-emerald-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
              Active Fulfillment
            </span>
            <span className="text-lg font-bold font-mono text-emerald-900 mt-0.5 block tabular-nums">
              {aggregate.overallPct.toFixed(1)}%
            </span>
            <span className="text-[10px] text-emerald-600 font-medium">Weighted active rate</span>
          </div>
        </div>
      </div>

      {/* 3. Section Controls & View Filter */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <PieIcon className="w-4 h-4 text-blue-600 shrink-0" />
          <h3 className="text-sm font-bold text-slate-900">
            {viewMode === 'active' ? (
              <span>Active Tender Container Fulfillment ({activeSummaries.length})</span>
            ) : (
              <span>Archived Fulfilled Tenders ({fulfilledSummaries.length})</span>
            )}
          </h3>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs text-slate-500 hidden md:inline">
            {viewMode === 'active'
              ? 'Showing active contracts requiring import fulfillment'
              : '100% fulfilled contracts removed from active dashboard'}
          </span>
        </div>

        {/* View Switcher: Active (default) vs Fulfilled Archive */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0 bg-white p-1 rounded-lg border border-slate-200 shadow-2xs">
          <button
            onClick={() => setViewMode('active')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition flex items-center gap-1.5 ${
              viewMode === 'active'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Active Tenders ({activeSummaries.length})</span>
          </button>

          {fulfilledSummaries.length > 0 && (
            <button
              onClick={() => setViewMode('fulfilled')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition flex items-center gap-1.5 ${
                viewMode === 'fulfilled'
                  ? 'bg-slate-800 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Fulfilled ({fulfilledSummaries.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Notice Pill When Fulfilled Tenders Are Removed */}
      {viewMode === 'active' && fulfilledSummaries.length > 0 && (
        <div className="flex items-center justify-between text-xs text-slate-600 bg-blue-50/50 border border-blue-200/60 rounded-lg px-3.5 py-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Note:</strong> {fulfilledSummaries.length} fulfilled tender(s) (100% import completed) have been removed from this active view to focus on pending logistics.
            </span>
          </div>
          <button
            onClick={() => setViewMode('fulfilled')}
            className="text-blue-700 hover:text-blue-900 font-semibold underline text-[11px] shrink-0 ml-3"
          >
            View Fulfilled Archive
          </button>
        </div>
      )}

      {/* 4. Grid of Tender Cards with Individual Pie Charts */}
      {displayedCards.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          {referenceData.tenders.length === 0 ? (
            <>
              <Boxes className="w-12 h-12 text-blue-500 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-800">
                No Tenders Registered Yet
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                The database is cleared and ready for your original real data. Register your first liquid chlorine tender contract to start monitoring fleet fulfillment.
              </p>
              {isAdmin && (
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    onClick={onOpenAddTenderModal}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-xs transition"
                  >
                    + Add New Tender
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-800">
                {viewMode === 'active'
                  ? 'All Tenders Are Fulfilled!'
                  : 'No Fulfilled Tenders Found'}
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                {viewMode === 'active'
                  ? 'There are currently no active tenders awaiting fulfillment. All registered contracts have met their 100% import quotas.'
                  : 'No completed contracts currently in the archive.'}
              </p>
              {viewMode === 'active' && (isAdmin || fulfilledSummaries.length > 0) && (
                <div className="mt-4 flex items-center justify-center gap-3">
                  {isAdmin && (
                    <button
                      onClick={onOpenAddTenderModal}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition"
                    >
                      + Register New Tender
                    </button>
                  )}
                  {fulfilledSummaries.length > 0 && (
                    <button
                      onClick={() => setViewMode('fulfilled')}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition"
                    >
                      View Fulfilled Contracts ({fulfilledSummaries.length})
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {displayedCards.map(({ tender, summary }) => {
            const isCompleted = isTenderFulfilled(summary);
            const isOverImported = summary.overallStatus === 'Over-Imported';

            return (
              <div
                key={tender.tenderNo}
                className={`bg-white rounded-xl border p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group ${
                  isCompleted
                    ? 'border-emerald-200/80 hover:border-emerald-300'
                    : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                {/* Card Header: Tender Heading */}
                <div>
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-slate-500">
                          {tender.tenderType}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {tender.lcNo || 'No LC'}
                        </span>
                      </div>
                      <h4 className="text-base font-bold font-mono text-slate-900 mt-0.5 group-hover:text-blue-600 transition-colors">
                        {tender.tenderNo}
                      </h4>
                    </div>

                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : isOverImported
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {isCompleted ? 'Fulfilled (100%)' : summary.overallStatus}
                    </span>
                  </div>

                  {/* Supplier & Contract Meta */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-2.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate font-medium">{tender.supplier}</span>
                  </div>

                  {/* Contract Volume Badge */}
                  <div className="mt-2 text-xs bg-slate-50 rounded-lg p-2.5 border border-slate-100 flex items-center justify-between">
                    <span className="text-slate-500">Total Contract Quantity:</span>
                    <span className="font-bold font-mono text-slate-900">
                      {tender.totalQuantityMT.toLocaleString()} MT ({summary.tenderContainers} Cont)
                    </span>
                  </div>

                  {/* Pie Chart & Container Metrics Section */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                    {/* Visual Pie Chart */}
                    <TenderPieChart
                      importedContainers={summary.importedContainers}
                      pendingContainers={summary.pendingContainers}
                      totalContainers={summary.tenderContainers}
                      completionPct={summary.importCompletionPct}
                    />

                    {/* Container Wise Breakdown */}
                    <div className="w-full sm:w-auto flex-1 space-y-2.5 text-xs">
                      {/* Imported Containers */}
                      <div className="p-2 rounded-lg bg-blue-50/70 border border-blue-200/80">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />
                            <span className="font-semibold text-sky-900">Total Import:</span>
                          </div>
                          <span className="font-black font-mono text-sky-950 tabular-nums">
                            {summary.importedContainers} Cont
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-sky-700 block mt-0.5 text-right">
                          ({summary.importedMT.toLocaleString()} MT / {summary.importedCylinders} Cylinders)
                        </span>
                      </div>

                      {/* Pending Containers */}
                      <div
                        className={`p-2 rounded-lg border ${
                          isCompleted
                            ? 'bg-emerald-50/70 border-emerald-200/80'
                            : 'bg-amber-50/70 border-amber-200/80'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2.5 h-2.5 rounded-full inline-block ${
                                isCompleted ? 'bg-emerald-500' : 'bg-amber-500'
                              }`}
                            />
                            <span
                              className={`font-semibold ${
                                isCompleted ? 'text-emerald-900' : 'text-amber-900'
                              }`}
                            >
                              Pending to Import:
                            </span>
                          </div>
                          <span
                            className={`font-black font-mono tabular-nums ${
                              isCompleted ? 'text-emerald-950' : 'text-amber-950'
                            }`}
                          >
                            {summary.pendingContainers} Cont
                          </span>
                        </div>
                        <span
                          className={`text-[11px] font-mono block mt-0.5 text-right ${
                            isCompleted ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {isCompleted
                            ? 'All contracted containers received'
                            : `(${summary.remainingImportMT.toLocaleString()} MT / ${summary.remainingImportCylinders} Cylinders)`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span>Fulfillment Progress</span>
                      <span>
                        {summary.importedContainers} / {summary.tenderContainers} Containers
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isCompleted
                            ? 'bg-emerald-500'
                            : isOverImported
                            ? 'bg-red-500'
                            : 'bg-blue-600'
                        }`}
                        style={{ width: `${Math.min(summary.importCompletionPct, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500">
                    {summary.shipmentsCount.imports} Import shipments logged
                  </span>
                  <button
                    onClick={() => onSelectTender(tender.tenderNo)}
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold text-xs group-hover:translate-x-0.5 transition"
                  >
                    <span>Inspect in Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
