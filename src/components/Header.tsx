import React from 'react';
import {
  Download,
  Upload,
  AlertTriangle,
  FileText,
  Ship,
  CheckCircle2,
  RotateCw,
  LogIn,
  LogOut,
  ShieldCheck,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { ReferenceData, ImportShipment, ExportShipment, SystemAlert } from '../types/pccl';
import { AuthUser } from '../types/auth';
import { PWAInstallButton } from './PWAInstallButton';
import pcclLogo from '../assets/pccl-logo.png';

interface HeaderProps {
  currentUser: AuthUser | null;
  onOpenAdminLogin: () => void;
  onLogout: () => void;
  referenceData: ReferenceData;
  imports: ImportShipment[];
  exports: ExportShipment[];
  alerts: SystemAlert[];
  isSaving?: boolean;
  isSyncing?: boolean;
  isHydrating?: boolean;
  lastSavedAt?: Date | null;
  lastSyncedAt?: Date | null;
  hasRemoteUpdate?: boolean;
  isConnected?: boolean;
  quotaExceeded?: boolean;
  hasUnsavedChanges?: boolean;
  onSaveLatestData?: () => void;
  onManualUpdate?: () => void;
  onRefreshCloud?: () => void;
  onExportExcel: () => void;
  onOpenUpload: () => void;
  onOpenPdfReport: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenAdminLogin,
  onLogout,
  referenceData,
  imports,
  exports,
  alerts,
  isSaving = false,
  isSyncing = false,
  isHydrating = false,
  lastSavedAt = null,
  lastSyncedAt = null,
  isConnected = true,
  quotaExceeded = false,
  hasUnsavedChanges = false,
  onSaveLatestData,
  onManualUpdate,
  onRefreshCloud,
  onExportExcel,
  onOpenUpload,
  onOpenPdfReport,
}) => {
  const isAdmin = currentUser?.role === 'ADMIN';
  const handleSave = isAdmin ? onSaveLatestData || onManualUpdate : undefined;
  const effectiveSaveTime = lastSavedAt || lastSyncedAt;
  const totalTenders = referenceData?.tenders?.length ?? 0;
  const totalImportMT =
    Math.round(
      (imports || []).reduce((acc, cur) => acc + (Number(cur?.quantityMT) || 0), 0) * 10
    ) / 10;
  const totalExportContainers = (exports || []).reduce(
    (acc, cur) => acc + (Number(cur?.containersQuantity) || 0),
    0
  );

  const formatSyncTime = (date: Date) => {
    try {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 text-white shadow-md">
      {/* Access Mode & Administrator Sign-In Strip */}
      <div className="bg-slate-950/90 border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {isAdmin ? (
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            )}
            <span className="text-slate-200 font-medium truncate">
              PCCL Liquid Chlorine Import &amp; Export Database |{' '}
              {isAdmin && currentUser ? (
                <>
                  Administrator:{' '}
                  <strong className="text-white font-semibold">{currentUser.username}</strong> |{' '}
                  <span className="text-emerald-400 font-semibold">Full Access</span>
                </>
              ) : (
                <span className="text-amber-300 font-semibold">View-Only Access</span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!isAdmin && (
              <span className="text-[11px] font-medium text-slate-400 hidden sm:inline">
                Open Read-Only Mode · Admin Sign-In for Edits
              </span>
            )}
            {isAdmin ? (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:text-white bg-slate-800 hover:bg-rose-600/90 border border-slate-700 hover:border-rose-500 rounded-md transition whitespace-nowrap shrink-0 cursor-pointer"
                title="Sign out of Administrator mode and return to View-Only access"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Admin Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 border border-blue-500 rounded-md transition whitespace-nowrap shrink-0 cursor-pointer"
                title="Sign in with Administrator credentials to edit or sync database records"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Admin Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3.5">
          {/* Logo & Company Title with Admin Save Button */}
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/5 ring-1 ring-slate-700/80 p-0.5 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
              <img
                src={pcclLogo}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const fallback = 'https://pccl.lk/wp-content/uploads/2026/01/PCC-Logo.png';
                  if (e.currentTarget.src !== fallback) {
                    e.currentTarget.src = fallback;
                  }
                }}
                alt="Paranthan Chemicals Company Limited (PCCL) Logo"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold tracking-wider uppercase text-blue-400">
                  Supplies Department · Database &amp; Dashboard
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="text-slate-400">900 kg Cylinders (12.6 MT/Cont)</span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span
                  className={`font-medium ${
                    quotaExceeded
                      ? 'text-amber-400'
                      : isConnected
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                >
                  {quotaExceeded
                    ? 'Cached Read-Only (Quota Limit)'
                    : isConnected
                    ? 'Cloud DB Active'
                    : 'Offline Mode'}
                </span>
              </div>

              {/* Main Heading & Admin Save Latest Data Button */}
              <div className="flex flex-wrap items-center gap-2.5 mt-0.5">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  Paranthan Chemicals Company Limited (PCCL)
                </h1>

                {isAdmin && handleSave && (
                  <button
                    onClick={handleSave}
                    disabled={isSaving || isHydrating}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition shadow-sm focus:outline-none focus:ring-2 active:scale-95 min-h-[36px] whitespace-nowrap shrink-0 ${
                      isSaving || isHydrating
                        ? 'bg-emerald-950/80 text-emerald-200 border-emerald-700/80 cursor-wait focus:ring-emerald-400'
                        : hasUnsavedChanges
                        ? 'bg-amber-600 hover:bg-amber-500 text-white border-amber-400 focus:ring-amber-300 ring-1 ring-amber-400/40 shadow-amber-900/30 cursor-pointer'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 focus:ring-emerald-400 cursor-pointer'
                    }`}
                    title={
                      isHydrating
                        ? 'Loading latest database records from cloud...'
                        : hasUnsavedChanges
                        ? 'You have unsaved changes. Click to save immediately to the cloud database.'
                        : 'Save all current records immediately to the cloud database'
                    }
                    aria-label="Save latest data to original database"
                  >
                    {isSaving || isHydrating ? (
                      <RotateCw className="w-3.5 h-3.5 animate-spin text-emerald-200 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                    )}
                    <span>
                      {isSaving
                        ? 'Saving to Database...'
                        : isHydrating
                        ? 'Loading Database...'
                        : hasUnsavedChanges
                        ? 'Update to Cloud'
                        : 'Save Latest Data'}
                    </span>
                    {hasUnsavedChanges && !isSaving && !isHydrating && (
                      <span className="text-[10px] bg-amber-700/90 text-amber-100 font-medium px-1.5 py-0.5 rounded border border-amber-300/30 tracking-tight">
                        Unsaved Edits
                      </span>
                    )}
                    {effectiveSaveTime && !isSaving && !isHydrating && !hasUnsavedChanges && (
                      <span className="text-[10px] text-emerald-100/90 font-normal border-l border-emerald-500/70 pl-1.5 ml-0.5 hidden sm:inline tabular-nums">
                        Saved {formatSyncTime(effectiveSaveTime)}
                      </span>
                    )}
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-400">
                Liquid Chlorine Import &amp; Export Database with Tender-Wise Cylinder Tracking
              </p>
            </div>
          </div>

          {/* Quick Metrics & Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Quick KPI summary */}
            <div className="hidden xl:flex items-center gap-3 text-xs text-slate-300 bg-slate-800/80 px-3 py-2 rounded-lg border border-slate-700 tabular-nums">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Tenders:</span>
                <span className="font-semibold text-white">{totalTenders}</span>
              </div>
              <span className="text-slate-600">|</span>
              <div className="flex items-center gap-1.5">
                <Ship className="w-3.5 h-3.5 text-blue-400" />
                <span className="text-slate-400">Imported:</span>
                <span className="font-semibold text-white">{totalImportMT} MT</span>
              </div>
              <span className="text-slate-600">|</span>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Exports:</span>
                <span className="font-semibold text-white">{totalExportContainers} Cont</span>
              </div>
              {alerts.length > 0 && (
                <>
                  <span className="text-slate-600">|</span>
                  <div className="flex items-center gap-1 text-amber-400">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{alerts.length} alerts</span>
                  </div>
                </>
              )}
              <span className="text-slate-600">|</span>
              <div
                className={`flex items-center gap-1 font-medium ${
                  quotaExceeded || hasUnsavedChanges ? 'text-amber-400' : 'text-emerald-400'
                }`}
                title={
                  quotaExceeded
                    ? 'Cloud Firestore daily free-tier read quota reached. Showing verified cached snapshot.'
                    : hasUnsavedChanges
                    ? 'You have local changes waiting. Click "Update to Cloud" to sync to the database.'
                    : 'Synchronized across mobile app and web views with cloud persistence.'
                }
              >
                {quotaExceeded || hasUnsavedChanges ? (
                  <AlertTriangle className="w-3.5 h-3.5" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {isSaving
                    ? 'Updating...'
                    : quotaExceeded
                    ? 'Cached View'
                    : hasUnsavedChanges
                    ? 'Pending Update'
                    : isSyncing
                    ? 'Refreshing...'
                    : 'Cloud Synced'}
                </span>
              </div>
            </div>

            {/* Actions */}
            <PWAInstallButton />

            {onRefreshCloud && (
              <button
                type="button"
                onClick={onRefreshCloud}
                disabled={isSyncing || isSaving}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-slate-200 border border-slate-700 rounded-lg transition whitespace-nowrap shrink-0 cursor-pointer"
                title="Refresh latest records directly from Cloud Firestore"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            )}

            <button
              onClick={onExportExcel}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
              title="Download Excel workbook (.xlsx) compatible with Google Sheets"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .xlsx</span>
            </button>

            {isAdmin && (
              <button
                onClick={onOpenUpload}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition whitespace-nowrap shrink-0 cursor-pointer"
                title="Upload existing Excel workbook"
              >
                <Upload className="w-3.5 h-3.5 text-blue-400" />
                <span>Upload Workbook</span>
              </button>
            )}

            <button
              onClick={onOpenPdfReport}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition whitespace-nowrap shrink-0 cursor-pointer"
              title="Print or download official Logistics Report (PDF)"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>PDF Report</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
