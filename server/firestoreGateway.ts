import fs from "fs";
import path from "path";

const VALID_DOC_ID_REGEX = /^[a-zA-Z0-9_\-]{1,64}$/;
const VALID_STATUSES = new Set(["Upcoming", "In Transit", "Overdue", "Completed"]);
const REQUEST_TIMEOUT_MS = 15000;

interface FirebaseAppletConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId?: string;
}

let cachedConfig: FirebaseAppletConfig | null = null;

function getFirebaseConfig(): FirebaseAppletConfig {
  if (cachedConfig) return cachedConfig;
  const configPath = path.resolve(process.cwd(), "firebase-applet-config.json");
  const raw = fs.readFileSync(configPath, "utf-8");
  cachedConfig = JSON.parse(raw) as FirebaseAppletConfig;
  return cachedConfig;
}

function getFirestoreBaseUrl(): { baseUrl: string; apiKey: string } {
  const cfg = getFirebaseConfig();
  const dbId = cfg.firestoreDatabaseId || "(default)";
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    cfg.projectId
  )}/databases/${encodeURIComponent(dbId)}/documents`;
  return { baseUrl, apiKey: cfg.apiKey };
}

// =========================================================================
// Firestore REST API v1 Value Serialization / Deserialization
// =========================================================================
type FirestoreValue =
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { stringValue: string }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

function toFirestoreValue(val: unknown): FirestoreValue {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === "boolean") {
    return { booleanValue: val };
  }
  if (typeof val === "number") {
    if (!Number.isFinite(val)) {
      return { doubleValue: 0 };
    }
    if (Number.isInteger(val) && Math.abs(val) <= Number.MAX_SAFE_INTEGER) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (typeof val === "string") {
    return { stringValue: val };
  }
  if (val instanceof Date) {
    return { timestampValue: val.toISOString() };
  }
  if (Array.isArray(val)) {
    const encoded = val
      .filter((item) => item !== undefined)
      .map((item) => toFirestoreValue(item));
    return encoded.length > 0 ? { arrayValue: { values: encoded } } : { arrayValue: {} };
  }
  if (typeof val === "object") {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return Object.keys(fields).length > 0 ? { mapValue: { fields } } : { mapValue: {} };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(val: any): any {
  if (!val || typeof val !== "object") return null;
  if ("nullValue" in val) return null;
  if ("booleanValue" in val) return Boolean(val.booleanValue);
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("stringValue" in val) return String(val.stringValue);
  if ("timestampValue" in val) return String(val.timestampValue);
  if ("arrayValue" in val) {
    const values = val.arrayValue?.values;
    return Array.isArray(values) ? values.map(fromFirestoreValue) : [];
  }
  if ("mapValue" in val) {
    const fields = val.mapValue?.fields || {};
    const obj: Record<string, any> = {};
    for (const [k, v] of Object.entries(fields)) {
      obj[k] = fromFirestoreValue(v);
    }
    return obj;
  }
  return null;
}

function encodeDocumentFields(obj: Record<string, unknown>): Record<string, FirestoreValue> {
  const fields: Record<string, FirestoreValue> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return fields;
}

function decodeDocument(docObj: any): Record<string, any> {
  const fields = docObj?.fields || {};
  const result: Record<string, any> = {};
  for (const [k, v] of Object.entries(fields)) {
    result[k] = fromFirestoreValue(v);
  }
  return result;
}

function extractDocIdFromName(name: string): string {
  const parts = String(name || "").split("/");
  return parts[parts.length - 1] || "";
}

export class FirestoreQuotaError extends Error {
  public readonly statusCode = 429;
  public readonly quotaExceeded = true;
  constructor(message?: string) {
    super(
      message ||
        "Cloud Firestore daily free-tier read quota exceeded. Quota resets automatically tomorrow, or you can upgrade your database plan in the Firebase Console."
    );
    this.name = "FirestoreQuotaError";
  }
}

export function isFirestoreQuotaError(err: unknown): err is FirestoreQuotaError {
  if (err instanceof FirestoreQuotaError) return true;
  const msg = err instanceof Error ? err.message : String(err || "");
  return (
    msg.includes("429") ||
    msg.includes("Quota limit exceeded") ||
    msg.includes("Quota exceeded") ||
    msg.includes("RESOURCE_EXHAUSTED")
  );
}

function throwFirestoreHttpError(operation: string, status: number, errText: string): never {
  if (
    status === 429 ||
    errText.includes("Quota limit exceeded") ||
    errText.includes("Quota exceeded") ||
    errText.includes("RESOURCE_EXHAUSTED")
  ) {
    throw new FirestoreQuotaError();
  }
  throw new Error(`${operation} (HTTP ${status}): ${errText}`);
}

async function firestoreFetch(url: string, init?: RequestInit): Promise<Response> {
  return fetch(url, {
    ...init,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

// =========================================================================
// Public Types & Validation
// =========================================================================
export interface MasterStateDocument {
  referenceData: any;
  imports: any[];
  exports: any[];
  upcomingShipments?: any[];
  updatedAt: string;
  version: number;
}

export interface UpcomingShipmentRecord {
  id: string;
  tenderNo: string;
  supplier: string;
  tenderType: string;
  shipmentType: "Import" | "Export";
  quantityMT: number;
  cylindersCount: number;
  containersCount: number;
  vessel: string;
  voyage: string;
  shipmentDate: string;
  modApproval: string;
  oblSent: string;
  expectedDeliveryDate: string;
  status: "Upcoming" | "In Transit" | "Overdue" | "Completed";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export function isValidFirestoreDocId(id: unknown): id is string {
  return typeof id === "string" && VALID_DOC_ID_REGEX.test(id);
}

// =========================================================================
// Master State (pccl_database/master_state)
// =========================================================================

/**
 * Fast, non-destructive HTTP REST read of pccl_database/master_state from Cloud Firestore.
 * Never creates, overwrites, or mutates existing records.
 */
export async function fetchMasterStateFromFirestore(): Promise<MasterStateDocument | null> {
  const { baseUrl, apiKey } = getFirestoreBaseUrl();
  const url = `${baseUrl}/pccl_database/master_state?key=${encodeURIComponent(apiKey)}`;
  const res = await firestoreFetch(url, { method: "GET" });

  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throwFirestoreHttpError("Firestore read failed", res.status, errText);
  }

  const rawDoc = await res.json();
  const data = decodeDocument(rawDoc);
  if (!data || !data.referenceData || !Array.isArray(data.imports)) {
    return null;
  }

  return {
    referenceData: data.referenceData,
    imports: data.imports,
    exports: Array.isArray(data.exports) ? data.exports : [],
    upcomingShipments: Array.isArray(data.upcomingShipments) ? data.upcomingShipments : undefined,
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : new Date().toISOString(),
    version: typeof data.version === "number" ? data.version : 1,
  };
}

/**
 * Admin-only write to pccl_database/master_state in Cloud Firestore via REST API.
 * Strictly conforms to firestore.rules isValidMasterState schema.
 */
export async function saveMasterStateToFirestore(payload: MasterStateDocument): Promise<void> {
  const { baseUrl, apiKey } = getFirestoreBaseUrl();
  const url = `${baseUrl}/pccl_database/master_state?key=${encodeURIComponent(apiKey)}`;

  const cleanPayload: Record<string, unknown> = {
    referenceData: payload.referenceData,
    imports: Array.isArray(payload.imports) ? payload.imports : [],
    exports: Array.isArray(payload.exports) ? payload.exports : [],
    version: Math.max(1, Number(payload.version) || 1),
    updatedAt: String(payload.updatedAt || new Date().toISOString()).slice(0, 64),
  };
  if (Array.isArray(payload.upcomingShipments)) {
    cleanPayload.upcomingShipments = payload.upcomingShipments;
  }

  const res = await firestoreFetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fields: encodeDocumentFields(cleanPayload),
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throwFirestoreHttpError("Firestore write failed", res.status, errText);
  }
}

// =========================================================================
// Sheet 6 Upcoming Shipments (upcomingShipments collection)
// =========================================================================

function normalizeUpcomingRecord(id: string, data: Record<string, any>): UpcomingShipmentRecord {
  const shipmentType = data.shipmentType === "Export" ? "Export" : "Import";
  return {
    id,
    tenderNo: typeof data.tenderNo === "string" ? data.tenderNo : "",
    supplier: typeof data.supplier === "string" ? data.supplier : "",
    tenderType: typeof data.tenderType === "string" ? data.tenderType : "Company Cylinders",
    shipmentType,
    quantityMT: Number(data.quantityMT) || 0,
    cylindersCount: Number(data.cylindersCount) || 0,
    containersCount: Number(data.containersCount) || 0,
    vessel: typeof data.vessel === "string" ? data.vessel : "",
    voyage: typeof data.voyage === "string" ? data.voyage : "",
    shipmentDate: typeof data.shipmentDate === "string" ? data.shipmentDate : "",
    modApproval:
      typeof data.modApproval === "string"
        ? data.modApproval
        : shipmentType === "Export"
        ? "N/A"
        : "Pending",
    oblSent:
      typeof data.oblSent === "string"
        ? data.oblSent
        : shipmentType === "Import"
        ? "N/A"
        : "No",
    expectedDeliveryDate:
      typeof data.expectedDeliveryDate === "string"
        ? data.expectedDeliveryDate
        : shipmentType === "Export"
        ? "N/A"
        : "",
    status: VALID_STATUSES.has(data.status) ? data.status : "Upcoming",
    notes: typeof data.notes === "string" ? data.notes : "",
    createdAt: typeof data.createdAt === "string" ? data.createdAt : new Date().toISOString(),
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : new Date().toISOString(),
  };
}

/**
 * Fast read-only query of all existing upcomingShipments documents from Cloud Firestore.
 * Uses :runQuery (honoring firestore.rules `allow list`). Never auto-seeds mock data.
 */
export async function fetchUpcomingShipmentsFromFirestore(): Promise<UpcomingShipmentRecord[]> {
  const { baseUrl, apiKey } = getFirestoreBaseUrl();
  const url = `${baseUrl}:runQuery?key=${encodeURIComponent(apiKey)}`;

  const res = await firestoreFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "upcomingShipments" }],
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throwFirestoreHttpError("Firestore upcomingShipments query failed", res.status, errText);
  }

  const rows = await res.json();
  if (!Array.isArray(rows)) return [];

  const list: UpcomingShipmentRecord[] = [];
  for (const row of rows) {
    if (!row?.document?.name) continue;
    const docId = extractDocIdFromName(row.document.name);
    const data = decodeDocument(row.document);
    list.push(normalizeUpcomingRecord(docId, data));
  }
  return list;
}

/**
 * Admin-only create/update of an upcoming shipment document in Cloud Firestore.
 */
export async function upsertUpcomingShipmentInFirestore(
  shipment: UpcomingShipmentRecord
): Promise<UpcomingShipmentRecord> {
  if (!isValidFirestoreDocId(shipment.id)) {
    throw new Error("Invalid shipment document ID.");
  }
  const shipmentType = shipment.shipmentType === "Export" ? "Export" : "Import";
  const status = VALID_STATUSES.has(shipment.status) ? shipment.status : "Upcoming";
  const now = new Date().toISOString();

  const cleaned: UpcomingShipmentRecord = {
    id: shipment.id,
    tenderNo: String(shipment.tenderNo || "").trim().slice(0, 120),
    supplier: String(shipment.supplier || "").trim().slice(0, 200),
    tenderType:
      shipment.tenderType === "Suppliers Cylinders"
        ? "Suppliers Cylinders"
        : "Company Cylinders",
    shipmentType,
    quantityMT: Math.max(0, Number(shipment.quantityMT) || 0),
    cylindersCount: Math.max(0, Math.round(Number(shipment.cylindersCount) || 0)),
    containersCount: Math.max(0, Math.round(Number(shipment.containersCount) || 0)),
    vessel: String(shipment.vessel || "").trim().slice(0, 120),
    voyage: String(shipment.voyage || "").trim().slice(0, 80),
    shipmentDate: String(shipment.shipmentDate || "").trim().slice(0, 32),
    modApproval:
      shipmentType === "Export"
        ? "N/A"
        : shipment.modApproval === "Done"
        ? "Done"
        : "Pending",
    oblSent:
      shipmentType === "Import" ? "N/A" : shipment.oblSent === "Yes" ? "Yes" : "No",
    expectedDeliveryDate:
      shipmentType === "Export"
        ? "N/A"
        : String(shipment.expectedDeliveryDate || "").trim().slice(0, 32),
    status,
    notes: String(shipment.notes || "").trim().slice(0, 1000),
    createdAt: String(shipment.createdAt || now).slice(0, 64),
    updatedAt: now,
  };

  const { baseUrl, apiKey } = getFirestoreBaseUrl();
  const url = `${baseUrl}/upcomingShipments/${encodeURIComponent(
    cleaned.id
  )}?key=${encodeURIComponent(apiKey)}`;

  const fields = encodeDocumentFields({ ...cleaned });
  fields._syncedAt = { timestampValue: now };

  const res = await firestoreFetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throwFirestoreHttpError("Firestore upcomingShipment save failed", res.status, errText);
  }

  return cleaned;
}

/**
 * Admin-only status update for an existing upcoming shipment document in Cloud Firestore.
 */
export async function updateUpcomingShipmentStatusInFirestore(
  id: string,
  newStatus: string
): Promise<UpcomingShipmentRecord | null> {
  if (!isValidFirestoreDocId(id)) {
    throw new Error("Invalid shipment document ID.");
  }
  if (!VALID_STATUSES.has(newStatus)) {
    throw new Error("Invalid shipment status.");
  }

  const { baseUrl, apiKey } = getFirestoreBaseUrl();
  const url = `${baseUrl}/upcomingShipments/${encodeURIComponent(id)}?key=${encodeURIComponent(
    apiKey
  )}`;

  const getRes = await firestoreFetch(url, { method: "GET" });
  if (getRes.status === 404) {
    return null;
  }
  if (!getRes.ok) {
    const errText = await getRes.text().catch(() => "");
    throwFirestoreHttpError("Firestore read failed", getRes.status, errText);
  }

  const existing = normalizeUpcomingRecord(id, decodeDocument(await getRes.json()));
  return upsertUpcomingShipmentInFirestore({
    ...existing,
    status: newStatus as UpcomingShipmentRecord["status"],
  });
}

/**
 * Admin-only deletion of an upcoming shipment document in Cloud Firestore.
 */
export async function deleteUpcomingShipmentFromFirestore(id: string): Promise<void> {
  if (!isValidFirestoreDocId(id)) {
    throw new Error("Invalid shipment document ID.");
  }
  const { baseUrl, apiKey } = getFirestoreBaseUrl();
  const url = `${baseUrl}/upcomingShipments/${encodeURIComponent(id)}?key=${encodeURIComponent(
    apiKey
  )}`;

  const res = await firestoreFetch(url, { method: "DELETE" });
  if (!res.ok && res.status !== 404) {
    const errText = await res.text().catch(() => "");
    throwFirestoreHttpError("Firestore delete failed", res.status, errText);
  }
}

/**
 * Dual-source non-destructive reader for Sheet 6 Upcoming Shipments.
 * Reads the live `upcomingShipments` collection first, and safely falls back to
 * `pccl_database/master_state.upcomingShipments` if the collection query transiently
 * fails or returns empty while backup records exist in master_state.
 */
export async function fetchUpcomingShipmentsWithFallback(
  masterFallback?: any[]
): Promise<UpcomingShipmentRecord[]> {
  let collectionRows: UpcomingShipmentRecord[] = [];
  let collectionError: unknown = null;

  try {
    collectionRows = await fetchUpcomingShipmentsFromFirestore();
  } catch (err) {
    collectionError = err;
    console.warn("Primary upcomingShipments collection read failed, checking master_state mirror:", err);
  }

  if (collectionRows.length > 0) {
    return collectionRows;
  }

  // Fallback to master_state.upcomingShipments mirror if collection was empty or errored
  let mirrorList = Array.isArray(masterFallback) ? masterFallback : undefined;
  if (!mirrorList && !isFirestoreQuotaError(collectionError)) {
    try {
      const master = await fetchMasterStateFromFirestore();
      if (master && Array.isArray(master.upcomingShipments)) {
        mirrorList = master.upcomingShipments;
      }
    } catch {
      // Ignore fallback read error
    }
  }

  if (Array.isArray(mirrorList) && mirrorList.length > 0) {
    const normalized: UpcomingShipmentRecord[] = [];
    for (const item of mirrorList) {
      if (item && typeof item === "object" && typeof item.id === "string" && item.id.trim()) {
        normalized.push(normalizeUpcomingRecord(item.id.trim(), item));
      }
    }
    if (normalized.length > 0) {
      return normalized;
    }
  }

  if (collectionError) {
    throw collectionError;
  }
  return [];
}


