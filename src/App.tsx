import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { SheetTabs, SheetTabId } from './components/SheetTabs';
import { LogisticsBackground } from './components/LogisticsBackground';
import { ColourfulDashboardTabs } from './components/ColourfulDashboardTabs';
import { SubHeaderNav } from './components/SubHeaderNav';
import { Sheet1DataExportImport } from './components/Sheet1DataExportImport';
import { Sheet2ImportData } from './components/Sheet2ImportData';
import { Sheet3ExportData } from './components/Sheet3ExportData';
import { Sheet4MainDashboard } from './components/Sheet4MainDashboard';
import { SheetAllTenderSummary } from './components/SheetAllTenderSummary';
import { Sheet5ShipmentSummaryAlerts } from './components/Sheet5ShipmentSummaryAlerts';
import { AddTenderModal } from './components/AddTenderModal';
import { AddImportModal } from './components/AddImportModal';
import { AddExportModal } from './components/AddExportModal';
import { UploadWorkbookModal } from './components/UploadWorkbookModal';
import { Sheet6UpcomingShipments } from './components/Sheet6UpcomingShipments';
import { AdminLoginModal } from './components/AdminLoginModal';
import { UpcomingShipment, ShipmentStatus } from './types/upcomingShipment';
import {
  subscribeUpcomingShipments,
  fetchUpcomingShipmentsWithMeta,
  saveUpcomingShipment,
  deleteUpcomingShipment,
} from './services/upcomingShipmentService';
import { getCurrentUser, logoutSession, clearStoredSessionToken } from './services/authService';
import { AuthUser } from './types/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useCloudSync } from './hooks/useCloudSync';

import {
  ReferenceData,
  ImportShipment,
  ExportShipment,
  TenderMaster,
} from './types/pccl';
import {
  INITIAL_REFERENCE_DATA,
  INITIAL_IMPORT_SHIPMENTS,
  INITIAL_EXPORT_SHIPMENTS,
} from './data/initialData';
import { generateSystemAlerts, calculateTenderSummary, isTenderFulfilled } from './lib/calculations';
import { exportToExcel } from './lib/excelExportImport';
import { generateTenderPdfReport } from './lib/pdfReport';
import { ChevronDown, ChevronUp, Info, AlertTriangle, RefreshCw } from 'lucide-react';

const LEGACY_LOCAL_STORAGE_KEYS = [
  'pccl_reference_data',
  'pccl_import_shipments',
  'pccl_export_shipments',
  'pccl_reference_data_v2',
  'pccl_import_shipments_v2',
  'pccl_export_shipments_v2',
  'pccl_reference_data_v3',
  'pccl_import_shipments_v3',
  'pccl_export_shipments_v3',
  'pccl_sheet6_upcoming_shipments_v1',
];

function clearBrowserDatabaseCache() {
  try {
    LEGACY_LOCAL_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export default function App() {
  // Optional Administrator session state (null = open View-Only mode, no login required)
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState<boolean>(false);
  const isAdmin = currentUser?.role === 'ADMIN';

  // Database state (hydrated immediately from Cloud Firestore API in View-Only mode)
  const [referenceData, setReferenceData] = useState<ReferenceData>(INITIAL_REFERENCE_DATA);
  const [imports, setImports] = useState<ImportShipment[]>(INITIAL_IMPORT_SHIPMENTS);
  const [exports, setExports] = useState<ExportShipment[]>(INITIAL_EXPORT_SHIPMENTS);
  const [upcomingShipments, setUpcomingShipments] = useState<UpcomingShipment[]>([]);

  // Active Worksheet Tab (defaults to clean Home Page)
  const [activeTab, setActiveTab] = useState<SheetTabId>('home');

  // Currently Selected Tender in Dashboard
  const [selectedTenderNo, setSelectedTenderNo] = useState<string>('');

  // Instruction banner & toast state
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Admin-only Modal states
  const [isAddTenderOpen, setIsAddTenderOpen] = useState(false);
  const [editingTender, setEditingTender] = useState<TenderMaster | undefined>();

  const [isAddImportOpen, setIsAddImportOpen] = useState(false);
  const [editingImport, setEditingImport] = useState<ImportShipment | undefined>();

  const [isAddExportOpen, setIsAddExportOpen] = useState(false);
  const [editingExport, setEditingExport] = useState<ExportShipment | undefined>();

  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Hydration readiness flags (prevents premature empty writes before cloud records finish loading)
  const [isMasterHydrated, setIsMasterHydrated] = useState(false);
  const [isUpcomingHydrated, setIsUpcomingHydrated] = useState(false);
  const [upcomingQuotaExceeded, setUpcomingQuotaExceeded] = useState(false);
  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const isMasterHydratedRef = useRef(false);
  const isUpcomingHydratedRef = useRef(false);
  isMasterHydratedRef.current = isMasterHydrated;
  isUpcomingHydratedRef.current = isUpcomingHydrated;

  // Clear legacy caches & silently restore existing Admin session cookie if present
  useEffect(() => {
    clearBrowserDatabaseCache();
    let mounted = true;

    const checkExistingAdminSession = async () => {
      const user = await getCurrentUser();
      if (mounted && user?.role === 'ADMIN') {
        setCurrentUser(user);
      }
    };

    void checkExistingAdminSession();
    return () => {
      mounted = false;
    };
  }, []);

  // Track last committed cloud snapshots to detect unsaved changes across ALL 6 sheets
  const lastSavedMasterSnapshotRef = useRef<string>(
    JSON.stringify({
      referenceData: INITIAL_REFERENCE_DATA,
      imports: INITIAL_IMPORT_SHIPMENTS,
      exports: INITIAL_EXPORT_SHIPMENTS,
    })
  );
  const lastSavedUpcomingRef = useRef<UpcomingShipment[]>([]);
  const lastSavedUpcomingSnapshotRef = useRef<string>('[]');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const hasUnsavedChangesRef = useRef<boolean>(false);
  hasUnsavedChangesRef.current = hasUnsavedChanges;
  const [isManualUpdating, setIsManualUpdating] = useState<boolean>(false);

  const exitAdminMode = useCallback((notifyMessage?: string) => {
    setCurrentUser(null);
    setIsAddTenderOpen(false);
    setEditingTender(undefined);
    setIsAddImportOpen(false);
    setEditingImport(undefined);
    setIsAddExportOpen(false);
    setEditingExport(undefined);
    setIsUploadOpen(false);
    clearStoredSessionToken();

    // Restore authoritative last-saved cloud snapshot if Admin had uncommitted local drafts
    if (hasUnsavedChangesRef.current) {
      try {
        const savedMaster = JSON.parse(lastSavedMasterSnapshotRef.current) as {
          referenceData?: ReferenceData;
          imports?: ImportShipment[];
          exports?: ExportShipment[];
        };
        if (savedMaster?.referenceData) setReferenceData(savedMaster.referenceData);
        if (Array.isArray(savedMaster?.imports)) setImports(savedMaster.imports);
        if (Array.isArray(savedMaster?.exports)) setExports(savedMaster.exports);
      } catch {
        // Keep current loaded view if snapshot parse fails
      }
      setUpcomingShipments(lastSavedUpcomingRef.current);
      setHasUnsavedChanges(false);
      hasUnsavedChangesRef.current = false;
    }

    if (notifyMessage) {
      setToastMessage(notifyMessage);
    }
  }, []);

  const handleSessionExpired = useCallback(() => {
    exitAdminMode('Administrator session expired. Returned to View-Only access.');
  }, [exitAdminMode]);

  const handleLogout = useCallback(async () => {
    await logoutSession();
    exitAdminMode('Signed out of Administrator mode. Returning to View-Only access.');
  }, [exitAdminMode]);

  // Helper to guard all client-side mutation triggers (backend enforces Admin RBAC as well)
  const requireAdminAccess = useCallback((): boolean => {
    if (!isAdmin) {
      setToastMessage('Administrator sign-in required. Click "Admin Sign In" in the header to edit records.');
      return false;
    }
    return true;
  }, [isAdmin]);

  // Subscribe to Sheet 6 Upcoming Shipments immediately on load (open View-Only read + SSE push)
  useEffect(() => {
    const unsub = subscribeUpcomingShipments(
      (data, meta) => {
        setIsUpcomingHydrated(true);
        isUpcomingHydratedRef.current = true;
        setUpcomingQuotaExceeded(Boolean(meta?.quotaExceeded));
        // Never overwrite Admin's staged unsaved edits with background refresh
        if (hasUnsavedChangesRef.current) return;
        // Preserve already-hydrated master_state mirror if a transient query returned empty
        if (data.length === 0 && lastSavedUpcomingRef.current.length > 0) return;
        setUpcomingShipments(data);
        lastSavedUpcomingRef.current = data;
        lastSavedUpcomingSnapshotRef.current = JSON.stringify(data);
      },
      (err) => {
        setIsUpcomingHydrated(true);
        isUpcomingHydratedRef.current = true;
        console.warn('Upcoming shipments listener notice:', err);
      }
    );
    return () => unsub();
  }, []);

  // Sheet 6 mutations — stage locally ONLY (syncs to Cloud strictly on Admin "Update to Cloud" click)
  const handleSaveUpcomingShipment = async (shipment: UpcomingShipment) => {
    if (!requireAdminAccess()) return;
    const now = new Date().toISOString();
    const staged: UpcomingShipment = {
      ...shipment,
      createdAt: shipment.createdAt || now,
      updatedAt: now,
    };
    setUpcomingShipments((prev) => {
      const idx = prev.findIndex((s) => s.id === staged.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = staged;
        return next;
      }
      return [staged, ...prev];
    });
    setToastMessage(
      `Upcoming shipment "${staged.tenderNo}" staged locally. Click "Update to Cloud" to sync to database.`
    );
  };

  const handleDeleteUpcomingShipment = async (id: string) => {
    if (!requireAdminAccess()) return;
    const target = upcomingShipments.find((item) => item.id === id);
    setUpcomingShipments((prev) => prev.filter((item) => item.id !== id));
    setToastMessage(
      `Shipment row ${target?.tenderNo ? `("${target.tenderNo}")` : ''} removed locally. Click "Update to Cloud" to sync to database.`
    );
  };

  const handleUpdateUpcomingStatus = async (id: string, newStatus: ShipmentStatus) => {
    if (!requireAdminAccess()) return;
    const now = new Date().toISOString();
    setUpcomingShipments((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus, updatedAt: now } : item
      )
    );
    setToastMessage(
      `Shipment status changed to ${newStatus} locally. Click "Update to Cloud" to sync to database.`
    );
  };

  const handleApplyRemoteData = useCallback(
    (remote: {
      referenceData: ReferenceData;
      imports: ImportShipment[];
      exports: ExportShipment[];
      upcomingShipments?: UpcomingShipment[];
      version: number;
    }) => {
      setIsMasterHydrated(true);
      isMasterHydratedRef.current = true;
      // Never clobber Admin's staged unsaved edits during background sync
      if (hasUnsavedChangesRef.current) return;
      setReferenceData(remote.referenceData);
      setImports(remote.imports);
      setExports(remote.exports);
      lastSavedMasterSnapshotRef.current = JSON.stringify({
        referenceData: remote.referenceData,
        imports: remote.imports,
        exports: remote.exports,
      });

      // Dual-source hydration: immediately populate Sheet 6 from master_state mirror
      // if the dedicated collection hasn't hydrated yet or returned empty.
      if (
        Array.isArray(remote.upcomingShipments) &&
        remote.upcomingShipments.length > 0 &&
        (!isUpcomingHydratedRef.current || lastSavedUpcomingRef.current.length === 0)
      ) {
        setUpcomingShipments(remote.upcomingShipments);
        lastSavedUpcomingRef.current = remote.upcomingShipments;
        lastSavedUpcomingSnapshotRef.current = JSON.stringify(remote.upcomingShipments);
        setIsUpcomingHydrated(true);
        isUpcomingHydratedRef.current = true;
      }

      setHasUnsavedChanges(false);
    },
    []
  );

  const {
    isSaving,
    isSyncing,
    lastSavedAt,
    isConnected,
    quotaExceeded: masterQuotaExceeded,
    quotaMessage,
    saveLatestData,
    refreshFromCloud,
  } = useCloudSync({
    enabled: true,
    canEdit: isAdmin,
    referenceData,
    imports,
    exports,
    upcomingShipments,
    onApplyRemoteData: handleApplyRemoteData,
    onShowToast: (msg) => setToastMessage(msg),
    onUnauthorized: handleSessionExpired,
  });

  const isQuotaExceeded = masterQuotaExceeded || upcomingQuotaExceeded;

  // On-demand manual refresh across Sheets 1-6 (guards against overwriting staged Admin edits)
  const handleRefreshCloud = useCallback(async () => {
    if (isAdmin && hasUnsavedChangesRef.current) {
      setToastMessage(
        'You have unsaved local edits. Click "Update to Cloud" first before refreshing from the database.'
      );
      return;
    }
    setIsRefreshingAll(true);
    try {
      const [, upcomingRes] = await Promise.all([
        refreshFromCloud(),
        fetchUpcomingShipmentsWithMeta(true).catch(() => null),
      ]);
      if (upcomingRes) {
        setUpcomingQuotaExceeded(upcomingRes.quotaExceeded);
        if (upcomingRes.shipments.length > 0 || lastSavedUpcomingRef.current.length === 0) {
          setUpcomingShipments(upcomingRes.shipments);
          lastSavedUpcomingRef.current = upcomingRes.shipments;
          lastSavedUpcomingSnapshotRef.current = JSON.stringify(upcomingRes.shipments);
        }
        setIsUpcomingHydrated(true);
        isUpcomingHydratedRef.current = true;
      }
    } finally {
      setIsRefreshingAll(false);
    }
  }, [isAdmin, refreshFromCloud]);

  // Detect unsaved local changes across ALL 6 sheets (Sheets 1-5 + Sheet 6) for Admin
  useEffect(() => {
    if (!isAdmin || !referenceData) {
      setHasUnsavedChanges(false);
      return;
    }
    const currentMasterSnapshot = JSON.stringify({ referenceData, imports, exports });
    const currentUpcomingSnapshot = JSON.stringify(upcomingShipments);
    const masterDirty = currentMasterSnapshot !== lastSavedMasterSnapshotRef.current;
    const upcomingDirty = currentUpcomingSnapshot !== lastSavedUpcomingSnapshotRef.current;
    setHasUnsavedChanges(masterDirty || upcomingDirty);
  }, [isAdmin, referenceData, imports, exports, upcomingShipments]);

  // Explicit Manual Cloud Sync — ONLY called when Admin clicks "Update to Cloud" / "Save Latest Data"
  const handleSaveLatestData = useCallback(async () => {
    if (!requireAdminAccess()) return;
    if (!isMasterHydratedRef.current || !isUpcomingHydratedRef.current) {
      setToastMessage('Still loading latest records from Cloud Firestore. Please wait a moment and try again.');
      return;
    }
    setIsManualUpdating(true);
    try {
      // 1. Diff and sync any staged Sheet 6 Upcoming Shipments changes to Firestore collection
      const prevUpcoming = lastSavedUpcomingRef.current;
      const prevMap = new Map(prevUpcoming.map((item) => [item.id, item]));
      const nextMap = new Map(upcomingShipments.map((item) => [item.id, item]));

      const deletedIds: string[] = [];
      for (const prevItem of prevUpcoming) {
        if (!nextMap.has(prevItem.id)) {
          deletedIds.push(prevItem.id);
        }
      }

      const upsertedItems: UpcomingShipment[] = [];
      for (const nextItem of upcomingShipments) {
        const prevItem = prevMap.get(nextItem.id);
        if (!prevItem || JSON.stringify(prevItem) !== JSON.stringify(nextItem)) {
          upsertedItems.push(nextItem);
        }
      }

      const savedUpcomingById = new Map<string, UpcomingShipment>();
      for (const id of deletedIds) {
        await deleteUpcomingShipment(id);
      }
      for (const item of upsertedItems) {
        const saved = await saveUpcomingShipment(item);
        savedUpcomingById.set(saved.id, saved);
      }

      const committedUpcoming = upcomingShipments.map(
        (item) => savedUpcomingById.get(item.id) || item
      );

      // 2. Sync Sheets 1-5 + Upcoming snapshot to pccl_database/master_state
      const success = await saveLatestData({
        referenceData,
        imports,
        exports,
        upcomingShipments: committedUpcoming,
      });

      if (success) {
        setUpcomingShipments(committedUpcoming);
        lastSavedMasterSnapshotRef.current = JSON.stringify({
          referenceData,
          imports,
          exports,
        });
        lastSavedUpcomingRef.current = committedUpcoming;
        lastSavedUpcomingSnapshotRef.current = JSON.stringify(committedUpcoming);
        setHasUnsavedChanges(false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to sync changes to database.';
      setToastMessage(`Could not update cloud database: ${msg}`);
    } finally {
      setIsManualUpdating(false);
    }
  }, [requireAdminAccess, saveLatestData, referenceData, imports, exports, upcomingShipments]);

  // Auto-dismiss toast after 6 seconds
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 6000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Ensure selected tender stays valid (prefer first active unfulfilled tender)
  useEffect(() => {
    if (!referenceData.tenders.some((t) => t.tenderNo === selectedTenderNo)) {
      if (referenceData.tenders.length > 0) {
        const firstActive = referenceData.tenders.find((t) => {
          const s = calculateTenderSummary(t, imports, exports);
          return !isTenderFulfilled(s);
        });
        setSelectedTenderNo(firstActive?.tenderNo || referenceData.tenders[0].tenderNo);
      } else {
        setSelectedTenderNo('');
      }
    }
  }, [referenceData.tenders, imports, exports, selectedTenderNo]);

  // Real-time calculated global alerts
  const systemAlerts = useMemo(() => {
    return generateSystemAlerts(referenceData.tenders, imports, exports);
  }, [referenceData.tenders, imports, exports]);

  // Active (unfulfilled) tenders list for dropdown selectors
  const activeTenders = useMemo(() => {
    return referenceData.tenders.filter((t) => {
      const summary = calculateTenderSummary(t, imports, exports);
      return !isTenderFulfilled(summary);
    });
  }, [referenceData.tenders, imports, exports]);

  const activeTendersCount = activeTenders.length;

  // Active (pending/in-transit/overdue) upcoming shipments count for Sheet 6 badges
  const activeUpcomingCount = useMemo(() => {
    return upcomingShipments.filter((s) => s.status !== 'Completed').length;
  }, [upcomingShipments]);

  // Export to Excel handler (permitted for both Admin and View-Only users)
  const handleExportExcel = () => {
    exportToExcel(referenceData, imports, exports);
  };

  // Generate PDF for selected tender (permitted for both Admin and View-Only users)
  const handleOpenPdfReport = () => {
    const tender =
      referenceData.tenders.find((t) => t.tenderNo === selectedTenderNo) ||
      referenceData.tenders[0];
    if (tender) {
      const summary = calculateTenderSummary(tender, imports, exports);
      const tenderImports = imports.filter((i) => i.tenderNo === tender.tenderNo);
      const tenderExports = exports.filter((e) => e.tenderNo === tender.tenderNo);
      generateTenderPdfReport(summary, tenderImports, tenderExports);
      setToastMessage(`PDF Report generated for Tender ${tender.tenderNo}.`);
    } else {
      setToastMessage('Please select or register a tender before generating a PDF report.');
    }
  };

  // Admin-guarded state update wrappers (staged locally; syncs strictly on manual Update click)
  const handleUpdateReferenceData = (updated: ReferenceData) => {
    if (!requireAdminAccess()) return;
    setReferenceData(updated);
    setToastMessage('Reference data updated locally. Click "Update to Cloud" to sync to database.');
  };

  const handleUpdateImports = (updated: ImportShipment[]) => {
    if (!requireAdminAccess()) return;
    setImports(updated);
    setToastMessage('Import records updated locally. Click "Update to Cloud" to sync to database.');
  };

  const handleUpdateExports = (updated: ExportShipment[]) => {
    if (!requireAdminAccess()) return;
    setExports(updated);
    setToastMessage('Export records updated locally. Click "Update to Cloud" to sync to database.');
  };

  // Handlers for Tender Master (Admin only — staged locally until Update click)
  const handleOpenAddTender = (existing?: TenderMaster) => {
    if (!requireAdminAccess()) return;
    setEditingTender(existing);
    setIsAddTenderOpen(true);
  };

  const handleSaveTender = (tender: TenderMaster) => {
    if (!requireAdminAccess()) return;
    if (editingTender) {
      const nextRef: ReferenceData = {
        ...referenceData,
        tenders: referenceData.tenders.map((t) =>
          t.tenderNo === editingTender.tenderNo ? tender : t
        ),
      };
      setReferenceData(nextRef);
      setSelectedTenderNo(tender.tenderNo);
      setToastMessage(
        `Tender ${tender.tenderNo} updated locally. Click "Update to Cloud" to sync to database.`
      );
    } else {
      if (referenceData.tenders.some((t) => t.tenderNo === tender.tenderNo)) {
        setToastMessage(`⚠️ Tender ${tender.tenderNo} already exists in the master registry.`);
        return;
      }
      const nextRef: ReferenceData = {
        ...referenceData,
        tenders: [...referenceData.tenders, tender],
      };
      setReferenceData(nextRef);
      setSelectedTenderNo(tender.tenderNo);
      setToastMessage(
        `Tender ${tender.tenderNo} added locally. Click "Update to Cloud" to sync to database.`
      );
    }
  };

  // Handlers for Imports (Admin only — staged locally until Update click)
  const handleOpenAddImport = (existing?: ImportShipment) => {
    if (!requireAdminAccess()) return;
    setEditingImport(existing);
    setIsAddImportOpen(true);
  };

  const handleSaveImport = (shipment: ImportShipment) => {
    if (!requireAdminAccess()) return;
    if (editingImport) {
      const nextImports = imports.map((i) => (i.id === editingImport.id ? shipment : i));
      setImports(nextImports);
      setSelectedTenderNo(shipment.tenderNo);
      setToastMessage(
        `Import record (BL: ${shipment.blNo || shipment.id}) updated locally. Click "Update to Cloud" to sync to database.`
      );
    } else {
      const nextImports = [shipment, ...imports];
      setImports(nextImports);
      setSelectedTenderNo(shipment.tenderNo);
      setToastMessage(
        `New import consignment (BL: ${shipment.blNo || shipment.id}, ${shipment.quantityMT} MT) staged locally. Click "Update to Cloud" to sync to database.`
      );
    }
  };

  // Handlers for Exports (Admin only — staged locally until Update click)
  const handleOpenAddExport = (existing?: ExportShipment) => {
    if (!requireAdminAccess()) return;
    setEditingExport(existing);
    setIsAddExportOpen(true);
  };

  const handleSaveExport = (shipment: ExportShipment) => {
    if (!requireAdminAccess()) return;
    if (editingExport) {
      const nextExports = exports.map((e) => (e.id === editingExport.id ? shipment : e));
      setExports(nextExports);
      setSelectedTenderNo(shipment.tenderNo);
      setToastMessage(
        `Export record (BL: ${shipment.blNo || shipment.id}) updated locally. Click "Update to Cloud" to sync to database.`
      );
    } else {
      const nextExports = [shipment, ...exports];
      setExports(nextExports);
      setSelectedTenderNo(shipment.tenderNo);
      setToastMessage(
        `New export consignment (BL: ${shipment.blNo || shipment.id}, ${shipment.containersQuantity} cont) staged locally. Click "Update to Cloud" to sync to database.`
      );
    }
  };

  // Handle uploaded workbook data (Admin only — staged locally until Update click)
  const handleOpenUpload = () => {
    if (!requireAdminAccess()) return;
    setIsUploadOpen(true);
  };

  const handleImportSuccess = (
    refData?: Partial<ReferenceData>,
    newImports?: ImportShipment[],
    newExports?: ExportShipment[],
    mode: 'merge' | 'replace' = 'merge'
  ) => {
    if (!requireAdminAccess()) return;
    let nextRef = referenceData;
    let nextImports = imports;
    let nextExports = exports;

    if (mode === 'replace') {
      if (refData?.tenders && refData.tenders.length > 0) {
        nextRef = {
          ...referenceData,
          tenders: refData.tenders,
        };
      }
      if (newImports && newImports.length > 0) nextImports = newImports;
      if (newExports && newExports.length > 0) nextExports = newExports;
    } else {
      if (refData?.tenders && refData.tenders.length > 0) {
        const existingNos = new Set(referenceData.tenders.map((t) => t.tenderNo));
        const toAdd = refData.tenders.filter((t) => !existingNos.has(t.tenderNo));
        nextRef = {
          ...referenceData,
          tenders: [...referenceData.tenders, ...toAdd],
        };
      }
      if (newImports && newImports.length > 0) {
        nextImports = [...newImports, ...imports];
      }
      if (newExports && newExports.length > 0) {
        nextExports = [...newExports, ...exports];
      }
    }

    setReferenceData(nextRef);
    setImports(nextImports);
    setExports(nextExports);
    setToastMessage(
      'Workbook data loaded locally. Click "Update to Cloud" to sync changes to database.'
    );
  };

  const handleSelectTenderFromSummary = (tenderNo: string) => {
    setSelectedTenderNo(tenderNo);
    setActiveTab('main-dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans">
      {/* 1. Header with Open View-Only Mode & On-Demand Admin Sign In */}
      <Header
        currentUser={currentUser}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onLogout={() => void handleLogout()}
        referenceData={referenceData}
        imports={imports}
        exports={exports}
        alerts={systemAlerts}
        isSaving={isSaving || isManualUpdating}
        isSyncing={isSyncing || isRefreshingAll}
        isHydrating={!isMasterHydrated || !isUpcomingHydrated}
        lastSavedAt={lastSavedAt}
        isConnected={isConnected}
        quotaExceeded={isQuotaExceeded}
        hasUnsavedChanges={isAdmin && hasUnsavedChanges}
        onSaveLatestData={isAdmin ? () => void handleSaveLatestData() : undefined}
        onRefreshCloud={() => void handleRefreshCloud()}
        onExportExcel={handleExportExcel}
        onOpenUpload={handleOpenUpload}
        onOpenPdfReport={handleOpenPdfReport}
      />

      {/* Cloud Firestore Daily Quota Read-Only Notice Banner */}
      {isQuotaExceeded && (
        <div
          role="status"
          className="bg-amber-50 border-b border-amber-200 text-amber-950 px-4 py-2.5 text-xs"
        >
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="font-semibold">Cloud Daily Free-Tier Quota Reached:</strong>{' '}
                {quotaMessage ||
                  'Showing verified cached records in read-only mode until the daily quota resets tomorrow (or until upgraded in the Firebase Console).'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleRefreshCloud()}
              disabled={isSyncing || isRefreshingAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-950 bg-amber-200/80 hover:bg-amber-300/90 border border-amber-300 rounded-md transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isSyncing || isRefreshingAll ? 'animate-spin' : ''}`}
              />
              <span>{isSyncing || isRefreshingAll ? 'Checking...' : 'Retry Cloud'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="bg-blue-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-xs animate-in fade-in">
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-blue-200 hover:text-white ml-4 text-[11px] underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2. Main View Routing: Home Page vs Dedicated Sheet Views */}
      {activeTab === 'home' ? (
        <div className="relative flex-1 flex flex-col min-h-[calc(100vh-106px)] w-full overflow-hidden">
          <LogisticsBackground className="flex-1 w-full flex flex-col justify-center items-center">
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col justify-center items-center my-auto">
              {/* Six Colorful Interactive Sheet Navigation Cards */}
              <ColourfulDashboardTabs
                activeTab={activeTab}
                onTabChange={(tab) => setActiveTab(tab)}
                importCount={imports.length}
                exportCount={exports.length}
                tenderCount={referenceData.tenders.length}
                activeTenderCount={activeTendersCount}
                upcomingCount={activeUpcomingCount}
              />
            </div>
          </LogisticsBackground>
        </div>
      ) : (
        /* Dedicated Sheet Screen: SubHeaderNav, SheetTabs, Instructions, Sheet Canvas, and Footer */
        <>
          <SubHeaderNav
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            importCount={imports.length}
            exportCount={exports.length}
            tenderCount={referenceData.tenders.length}
            activeTenderCount={activeTendersCount}
            upcomingCount={activeUpcomingCount}
          />

          <SheetTabs
            activeTab={activeTab}
            onTabChange={(tab) => setActiveTab(tab)}
            importCount={imports.length}
            exportCount={exports.length}
            tenderCount={referenceData.tenders.length}
            activeTenderCount={activeTendersCount}
            alertCount={systemAlerts.length}
            upcomingCount={activeUpcomingCount}
          />

          {/* Operational Instruction Area (Supplies Dept Guide) */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-3 w-full">
            <div className="bg-white rounded-lg border border-slate-200 px-4 py-2.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setShowInstructions(!showInstructions)}
                  className="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-blue-700 transition"
                >
                  <Info className="w-4 h-4 text-blue-600" />
                  <span>PCCL Supplies Department Operational Instructions & Formula Guide</span>
                  {showInstructions ? (
                    <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
                <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
                  Packaging Standard: 14 Cylinders/Cont · 12.6 MT/Cont · 0.9 MT/Cylinder
                </span>
              </div>

              {showInstructions && (
                <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 grid grid-cols-1 md:grid-cols-6 gap-3 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <strong className="text-slate-900 block font-semibold text-[11px] uppercase tracking-wider">
                      Sheet 1 · Main Dashboard
                    </strong>
                    <p className="leading-relaxed">
                      Single-tender deep-dive reconciliation, KPI metrics, packaging ratios, and PDF summary generator.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <strong className="text-slate-900 block font-semibold text-[11px] uppercase tracking-wider">
                      Sheet 2 · All Tender Summary
                    </strong>
                    <p className="leading-relaxed">
                      Active fleet dashboard with individual pie charts (fulfilled tenders are automatically removed).
                    </p>
                  </div>

                  <div className="space-y-1">
                    <strong className="text-slate-900 block font-semibold text-[11px] uppercase tracking-wider">
                      Sheet 3 · Data for Export Import
                    </strong>
                    <p className="leading-relaxed">
                      Master registry for Tenders, LC dates (Open, Expiry, Last Shipment), Suppliers, Vessels, and Clearance Types.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <strong className="text-slate-900 block font-semibold text-[11px] uppercase tracking-wider">
                      Sheet 4 · Export Data
                    </strong>
                    <p className="leading-relaxed">
                      Empty cylinder movements, Clearance payment tracking (Done/Pending), and date-period filter.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <strong className="text-slate-900 block font-semibold text-[11px] uppercase tracking-wider">
                      Sheet 5 · Import Data
                    </strong>
                    <p className="leading-relaxed">
                      Chlorine imports, Clearance payment, Shipping guarantee, Original Document tracking, and 30-day overdue alerts.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <strong className="text-indigo-900 block font-semibold text-[11px] uppercase tracking-wider">
                      Sheet 6 · Upcoming Shipments
                    </strong>
                    <p className="leading-relaxed">
                      Independent 13-column register for upcoming, in-transit, overdue, and completed imports & export cylinder returns.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Active Worksheet Canvas */}
          <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 w-full">
            <ErrorBoundary>
              {activeTab === 'main-dashboard' && (
                <Sheet4MainDashboard
                  isAdmin={isAdmin}
                  referenceData={referenceData}
                  imports={imports}
                  exports={exports}
                  selectedTenderNo={selectedTenderNo}
                  onSelectTenderNo={setSelectedTenderNo}
                  onOpenAddImportModal={() => handleOpenAddImport()}
                  onOpenAddExportModal={() => handleOpenAddExport()}
                  onOpenAddTenderModal={() => handleOpenAddTender()}
                />
              )}

              {activeTab === 'all-tender-summary' && (
                <SheetAllTenderSummary
                  isAdmin={isAdmin}
                  referenceData={referenceData}
                  imports={imports}
                  exports={exports}
                  onSelectTender={handleSelectTenderFromSummary}
                  onOpenAddTenderModal={() => handleOpenAddTender()}
                />
              )}

              {activeTab === 'data-export-import' && (
                <Sheet1DataExportImport
                  isAdmin={isAdmin}
                  referenceData={referenceData}
                  onUpdateReferenceData={handleUpdateReferenceData}
                  onOpenAddTenderModal={handleOpenAddTender}
                  onNotify={(msg) => setToastMessage(msg)}
                />
              )}

              {activeTab === 'export-data' && (
                <Sheet3ExportData
                  isAdmin={isAdmin}
                  exports={exports}
                  referenceData={referenceData}
                  onUpdateExports={handleUpdateExports}
                  onOpenAddExportModal={handleOpenAddExport}
                  onNotify={(msg) => setToastMessage(msg)}
                />
              )}

              {activeTab === 'import-data' && (
                <Sheet2ImportData
                  isAdmin={isAdmin}
                  imports={imports}
                  referenceData={referenceData}
                  onUpdateImports={handleUpdateImports}
                  onOpenAddImportModal={handleOpenAddImport}
                  onNotify={(msg) => setToastMessage(msg)}
                />
              )}

              {activeTab === 'upcoming-shipments' && (
                <Sheet6UpcomingShipments
                  isAdmin={isAdmin}
                  isLoading={!isUpcomingHydrated}
                  shipments={upcomingShipments}
                  onSaveShipment={handleSaveUpcomingShipment}
                  onDeleteShipment={handleDeleteUpcomingShipment}
                  onUpdateStatus={handleUpdateUpcomingStatus}
                  tenders={activeTenders.length > 0 ? activeTenders : referenceData.tenders}
                />
              )}

              {activeTab === 'summary-alerts' && (
                <Sheet5ShipmentSummaryAlerts
                  referenceData={referenceData}
                  imports={imports}
                  exports={exports}
                  onSelectTender={handleSelectTenderFromSummary}
                />
              )}
            </ErrorBoundary>
          </main>

          {/* Footer */}
          <footer className="bg-white border-t border-slate-200 py-3 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
              <div>
                Paranthan Chemicals Company Limited (PCCL) · Supplies Department · Liquid Chlorine Logistics
              </div>
              <div className="flex items-center gap-3">
                <span>6 Worksheets Integrated</span>
                <span>·</span>
                <span>Google Sheets & Excel (.xlsx) Compatible</span>
                <span>·</span>
                <button
                  onClick={handleExportExcel}
                  className="text-blue-600 hover:text-blue-800 font-semibold"
                >
                  Download Workbook (.xlsx)
                </button>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Admin-Only Modals */}
      {isAdmin && (
        <>
          <AddTenderModal
            isOpen={isAddTenderOpen}
            onClose={() => {
              setIsAddTenderOpen(false);
              setEditingTender(undefined);
            }}
            onSave={handleSaveTender}
            referenceData={referenceData}
            existingTender={editingTender}
          />

          <AddImportModal
            isOpen={isAddImportOpen}
            onClose={() => {
              setIsAddImportOpen(false);
              setEditingImport(undefined);
            }}
            onSave={handleSaveImport}
            referenceData={referenceData}
            existingShipment={editingImport}
          />

          <AddExportModal
            isOpen={isAddExportOpen}
            onClose={() => {
              setIsAddExportOpen(false);
              setEditingExport(undefined);
            }}
            onSave={handleSaveExport}
            referenceData={referenceData}
            existingShipment={editingExport}
          />

          <UploadWorkbookModal
            isOpen={isUploadOpen}
            onClose={() => setIsUploadOpen(false)}
            onImportSuccess={handleImportSuccess}
          />
        </>
      )}

      {/* On-Demand Administrator Sign In Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setIsAdminLoginOpen(false);
          setToastMessage(
            `Signed in as Administrator (${user.username}). Full editing and cloud sync unlocked.`
          );
        }}
      />
    </div>
  );
}
