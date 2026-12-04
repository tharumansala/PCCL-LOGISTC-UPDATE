import { useState, useEffect, useRef, useCallback } from 'react';
import { ReferenceData, ImportShipment, ExportShipment } from '../types/pccl';
import { UpcomingShipment } from '../types/upcomingShipment';
import { getAuthHeaders } from '../services/authService';

export type SyncStatus = 'synced' | 'saving' | 'syncing' | 'offline' | 'error';

interface SyncPayload {
  referenceData: ReferenceData;
  imports: ImportShipment[];
  exports: ExportShipment[];
  upcomingShipments?: UpcomingShipment[];
  updatedAt: string;
  version: number;
  quotaExceeded?: boolean;
  readOnlyCache?: boolean;
  quotaMessage?: string;
}

interface UseCloudSyncProps {
  enabled: boolean;
  canEdit: boolean;
  referenceData: ReferenceData;
  imports: ImportShipment[];
  exports: ExportShipment[];
  upcomingShipments?: UpcomingShipment[];
  onApplyRemoteData: (data: {
    referenceData: ReferenceData;
    imports: ImportShipment[];
    exports: ExportShipment[];
    upcomingShipments?: UpcomingShipment[];
    version: number;
  }) => void;
  onShowToast?: (message: string) => void;
  onUnauthorized?: () => void;
}

export function useCloudSync({
  enabled,
  canEdit,
  referenceData,
  imports,
  exports,
  upcomingShipments,
  onApplyRemoteData,
  onShowToast,
  onUnauthorized,
}: UseCloudSyncProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [currentVersion, setCurrentVersion] = useState<number>(0);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);
  const [quotaMessage, setQuotaMessage] = useState<string | null>(null);

  const stateRef = useRef({ referenceData, imports, exports, upcomingShipments });
  stateRef.current = { referenceData, imports, exports, upcomingShipments };

  const currentVersionRef = useRef(currentVersion);
  currentVersionRef.current = currentVersion;

  const clientIdRef = useRef(`client-${Math.random().toString(36).slice(2, 10)}`);

  const fetchLatestFromServer = useCallback(
    async (
      showLiveToast = false,
      forceApply = false,
      forceCloudRefresh = false
    ): Promise<boolean> => {
      if (!enabled) return false;
      try {
        setIsSyncing(true);
        const url = forceCloudRefresh ? '/api/data?refresh=1' : '/api/data';
        const res = await fetch(url, {
          method: 'GET',
          credentials: 'include',
          headers: getAuthHeaders(false),
          cache: 'no-store',
        });
        if (res.status === 401) {
          onUnauthorized?.();
          return false;
        }
        const data = (await res.json().catch(() => ({}))) as Partial<SyncPayload> & {
          error?: string;
        };

        if (res.status === 429 || data?.quotaExceeded) {
          setQuotaExceeded(true);
          setQuotaMessage(
            data?.quotaMessage ||
              data?.error ||
              'Cloud Firestore daily free-tier read quota reached. Showing verified cached records in read-only mode.'
          );
          if (!res.ok) {
            setSyncError(data?.error || 'Daily Firestore quota exceeded.');
            return false;
          }
        } else {
          setQuotaExceeded(false);
          setQuotaMessage(null);
        }

        if (!res.ok) {
          throw new Error(data?.error || `HTTP ${res.status}`);
        }

        setIsConnected(true);
        setSyncError(null);

        if (data && data.referenceData && Array.isArray(data.imports)) {
          const remoteVersion = typeof data.version === 'number' ? data.version : 1;
          if (forceApply || forceCloudRefresh || remoteVersion >= currentVersionRef.current) {
            setCurrentVersion(remoteVersion);
            if (data.updatedAt) {
              setLastSavedAt(new Date(data.updatedAt));
            }
            onApplyRemoteData({
              referenceData: data.referenceData,
              imports: data.imports,
              exports: data.exports || [],
              upcomingShipments: data.upcomingShipments,
              version: remoteVersion,
            });
            if (showLiveToast && onShowToast) {
              if (data.quotaExceeded) {
                onShowToast(
                  'Cloud Firestore daily quota is still active. Showing verified cached snapshot.'
                );
              } else {
                onShowToast('Latest data refreshed from cloud database.');
              }
            }
          }
        }
        return !data?.quotaExceeded;
      } catch (err) {
        console.warn('Database sync fetch notice:', err);
        setIsConnected(false);
        setSyncError(err instanceof Error ? err.message : 'Sync interrupted');
        return false;
      } finally {
        setIsSyncing(false);
      }
    },
    [enabled, onApplyRemoteData, onShowToast, onUnauthorized]
  );

  // Explicit manual refresh triggered by the user clicking Refresh / Retry Cloud
  const refreshFromCloud = useCallback(async (): Promise<boolean> => {
    return fetchLatestFromServer(true, true, true);
  }, [fetchLatestFromServer]);

  // Admin-only Save Latest Data to Cloud Firestore via RBAC-enforced backend API
  const saveLatestData = useCallback(
    async (
      overrideData?: {
        referenceData?: ReferenceData;
        imports?: ImportShipment[];
        exports?: ExportShipment[];
        upcomingShipments?: UpcomingShipment[];
      },
      options?: { silentSuccessToast?: boolean; customSuccessMessage?: string }
    ): Promise<boolean> => {
      if (!enabled || !canEdit) {
        onShowToast?.('Access Denied. Only Administrator can modify or save database records.');
        return false;
      }

      try {
        setIsSaving(true);
        setSyncError(null);

        const refToSave = overrideData?.referenceData || stateRef.current.referenceData;
        const impToSave = overrideData?.imports || stateRef.current.imports;
        const expToSave = overrideData?.exports || stateRef.current.exports;
        const upToSave =
          overrideData?.upcomingShipments !== undefined
            ? overrideData.upcomingShipments
            : stateRef.current.upcomingShipments;

        const res = await fetch('/api/sync', {
          method: 'POST',
          credentials: 'include',
          headers: getAuthHeaders(true),
          body: JSON.stringify({
            referenceData: refToSave,
            imports: impToSave,
            exports: expToSave,
            upcomingShipments: upToSave,
            clientId: clientIdRef.current,
            action: 'full_sync',
          }),
        });

        if (res.status === 401) {
          onUnauthorized?.();
          return false;
        }

        const result = await res.json().catch(() => ({}));
        if (res.status === 403) {
          onShowToast?.(
            result?.error || 'Access Denied. Administrator privileges are required.'
          );
          return false;
        }
        if (res.status === 429 || result?.quotaExceeded) {
          const msg =
            result?.error ||
            'Cloud Firestore daily free-tier quota exceeded. Your staged edits remain safely preserved locally.';
          setQuotaExceeded(true);
          setQuotaMessage(msg);
          setSyncError(msg);
          onShowToast?.(msg);
          return false;
        }
        if (!res.ok) {
          throw new Error(
            result?.details || result?.error || `Cloud save failed (HTTP ${res.status})`
          );
        }

        setQuotaExceeded(false);
        setQuotaMessage(null);
        if (typeof result.version === 'number') {
          setCurrentVersion(result.version);
        }
        setLastSavedAt(new Date(result.updatedAt || Date.now()));
        setIsConnected(true);

        if (!options?.silentSuccessToast) {
          onShowToast?.(
            options?.customSuccessMessage ||
              'All latest data successfully saved to central cloud database.'
          );
        }
        return true;
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Cloud save failed';
        setSyncError(errMsg);
        onShowToast?.(`Could not save to central database: ${errMsg}`);
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [enabled, canEdit, onShowToast, onUnauthorized]
  );

  // Initial authenticated load + Zero-Polling SSE Server Push ONLY
  useEffect(() => {
    if (!enabled) {
      setCurrentVersion(0);
      setLastSavedAt(null);
      setQuotaExceeded(false);
      setQuotaMessage(null);
      return;
    }

    // Load once from warm server cache on login (0 extra polling reads)
    void fetchLatestFromServer(false, true, false);

    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/events', { withCredentials: true });
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload?.type === 'connected') {
            setIsConnected(true);
            return;
          }
          if (
            payload?.clientId !== clientIdRef.current &&
            payload?.action !== 'upcoming_shipments_updated' &&
            typeof payload?.version === 'number' &&
            payload.version > currentVersionRef.current
          ) {
            // Pulls updated data from warm server cache (0 Firestore reads)
            void fetchLatestFromServer(true, false, false);
          }
        } catch {
          // Ignore malformed SSE heartbeats
        }
      };
      eventSource.onerror = () => {
        eventSource?.close();
        eventSource = null;
      };
    } catch {
      // Manual Refresh button remains available if SSE is blocked in a restricted iframe
    }

    return () => {
      eventSource?.close();
    };
  }, [enabled, fetchLatestFromServer]);

  return {
    isSaving,
    isSyncing,
    lastSavedAt,
    currentVersion,
    syncError,
    isConnected,
    quotaExceeded,
    quotaMessage,
    saveLatestData,
    refreshFromCloud,
    triggerManualUpdate: saveLatestData,
    pushLocalChanges: saveLatestData,
  };
}
