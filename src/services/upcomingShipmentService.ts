import { UpcomingShipment } from '../types/upcomingShipment';
import { getAuthHeaders } from './authService';

export interface UpcomingFetchResult {
  shipments: UpcomingShipment[];
  quotaExceeded: boolean;
  readOnlyCache: boolean;
  quotaMessage?: string;
}

/**
 * Fetch Sheet 6 upcoming shipments from the cached backend gateway.
 * Pass forceRefresh=true only when the user explicitly clicks Refresh.
 */
export async function fetchUpcomingShipmentsWithMeta(
  forceRefresh = false
): Promise<UpcomingFetchResult> {
  const url = forceRefresh ? '/api/upcoming-shipments?refresh=1' : '/api/upcoming-shipments';
  const res = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: getAuthHeaders(false),
    cache: 'no-store',
  });
  if (res.status === 401) {
    throw new Error('AUTH_REQUIRED');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 429) {
    throw new Error(
      data?.error ||
        'Cloud Firestore daily free-tier read quota exceeded. Please try again tomorrow or upgrade in the Firebase Console.'
    );
  }
  if (!res.ok) {
    throw new Error(data?.error || `Failed to load upcoming shipments (HTTP ${res.status})`);
  }
  return {
    shipments: Array.isArray(data?.shipments) ? data.shipments : [],
    quotaExceeded: Boolean(data?.quotaExceeded),
    readOnlyCache: Boolean(data?.readOnlyCache),
    quotaMessage: typeof data?.quotaMessage === 'string' ? data.quotaMessage : undefined,
  };
}

export async function fetchUpcomingShipments(forceRefresh = false): Promise<UpcomingShipment[]> {
  const result = await fetchUpcomingShipmentsWithMeta(forceRefresh);
  return result.shipments;
}

/**
 * Zero-polling subscription to Sheet 6 upcoming shipments via initial fetch + SSE push ONLY.
 * Never runs background setInterval polling loops.
 */
export function subscribeUpcomingShipments(
  onUpdate: (shipments: UpcomingShipment[], meta?: { quotaExceeded: boolean; quotaMessage?: string }) => void,
  onError?: (error: unknown) => void
): () => void {
  let cancelled = false;

  const load = async () => {
    try {
      const result = await fetchUpcomingShipmentsWithMeta(false);
      if (!cancelled) {
        onUpdate(result.shipments, {
          quotaExceeded: result.quotaExceeded,
          quotaMessage: result.quotaMessage,
        });
      }
    } catch (err) {
      if (!cancelled && onError) onError(err);
    }
  };

  void load();

  let eventSource: EventSource | null = null;
  try {
    eventSource = new EventSource('/api/events', { withCredentials: true });
    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (
          payload?.action === 'upcoming_shipments_updated' ||
          payload?.action === 'full_sync'
        ) {
          void load();
        }
      } catch {
        // Ignore non-JSON messages
      }
    };
    eventSource.onerror = () => {
      eventSource?.close();
      eventSource = null;
    };
  } catch {
    // Manual Refresh button remains available if SSE is unavailable
  }

  return () => {
    cancelled = true;
    eventSource?.close();
  };
}

/**
 * Admin-only create/update of an upcoming shipment via RBAC-enforced backend endpoint.
 */
export async function saveUpcomingShipment(shipment: UpcomingShipment): Promise<UpcomingShipment> {
  const res = await fetch('/api/upcoming-shipments', {
    method: 'POST',
    credentials: 'include',
    headers: getAuthHeaders(true),
    body: JSON.stringify(shipment),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 403) {
    throw new Error(data?.error || 'Access Denied. Administrator privileges are required.');
  }
  if (res.status === 401) {
    throw new Error('Authentication required. Please log in again.');
  }
  if (res.status === 429 || data?.quotaExceeded) {
    throw new Error(
      data?.error ||
        'Cloud Firestore daily free-tier quota exceeded. Your staged edits remain safe locally.'
    );
  }
  if (!res.ok) {
    throw new Error(data?.details || data?.error || `Failed to save shipment (HTTP ${res.status})`);
  }
  return data.shipment || shipment;
}

/**
 * Admin-only deletion of an upcoming shipment via RBAC-enforced backend endpoint.
 */
export async function deleteUpcomingShipment(id: string): Promise<void> {
  const res = await fetch(`/api/upcoming-shipments/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: getAuthHeaders(true),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 403) {
    throw new Error(data?.error || 'Access Denied. Administrator privileges are required.');
  }
  if (res.status === 401) {
    throw new Error('Authentication required. Please log in again.');
  }
  if (res.status === 429 || data?.quotaExceeded) {
    throw new Error(
      data?.error ||
        'Cloud Firestore daily free-tier quota exceeded. Your staged changes remain safe locally.'
    );
  }
  if (!res.ok) {
    throw new Error(data?.details || data?.error || `Failed to delete shipment (HTTP ${res.status})`);
  }
}

/**
 * Admin-only status update via RBAC-enforced backend endpoint.
 */
export async function updateUpcomingShipmentStatus(
  id: string,
  newStatus: UpcomingShipment['status']
): Promise<UpcomingShipment> {
  const res = await fetch(`/api/upcoming-shipments/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    credentials: 'include',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ status: newStatus }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 403) {
    throw new Error(data?.error || 'Access Denied. Administrator privileges are required.');
  }
  if (res.status === 401) {
    throw new Error('Authentication required. Please log in again.');
  }
  if (res.status === 429 || data?.quotaExceeded) {
    throw new Error(
      data?.error ||
        'Cloud Firestore daily free-tier quota exceeded. Please try again tomorrow.'
    );
  }
  if (!res.ok) {
    throw new Error(data?.details || data?.error || `Failed to update shipment status (HTTP ${res.status})`);
  }
  return data.shipment;
}
