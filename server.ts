import dotenv from "dotenv";
dotenv.config({ path: [".env.local", ".env"] });

import express from "express";
import path from "path";
import fs from "fs";
import {
  INITIAL_REFERENCE_DATA,
  INITIAL_IMPORT_SHIPMENTS,
  INITIAL_EXPORT_SHIPMENTS,
} from "./src/data/initialData.ts";
import {
  verifyCredentials,
  resolveActiveSessionUser,
  createSessionToken,
  verifySessionToken,
  revokeSession,
  extractTokenFromRequest,
  setSessionCookie,
  clearSessionCookie,
  requireAdmin,
  requireCsrf,
  isRateLimited,
  recordFailedLogin,
  clearFailedLogins,
  type AuthenticatedRequest,
} from "./server/auth.ts";
import {
  fetchMasterStateFromFirestore,
  saveMasterStateToFirestore,
  fetchUpcomingShipmentsWithFallback,
  upsertUpcomingShipmentInFirestore,
  updateUpcomingShipmentStatusInFirestore,
  deleteUpcomingShipmentFromFirestore,
  isValidFirestoreDocId,
  isFirestoreQuotaError,
  type MasterStateDocument,
  type UpcomingShipmentRecord,
} from "./server/firestoreGateway.ts";

const DATA_DIR = path.resolve(process.cwd(), "server_data");
const DATA_FILE = path.join(DATA_DIR, "pccl_database.json");
const DATA_BACKUP_FILE = path.join(DATA_DIR, "pccl_database.backup.json");
const DATA_TMP_FILE = path.join(DATA_DIR, "pccl_database.tmp.json");

export interface DatabasePayload {
  referenceData: any;
  imports: any[];
  exports: any[];
  upcomingShipments?: any[];
  updatedAt: string;
  version: number;
}

interface MasterLoadResult {
  data: DatabasePayload;
  quotaExceeded: boolean;
  readOnlyCache: boolean;
  quotaMessage?: string;
}

interface UpcomingLoadResult {
  shipments: UpcomingShipmentRecord[];
  quotaExceeded: boolean;
  readOnlyCache: boolean;
  quotaMessage?: string;
}

const QUOTA_EXCEEDED_USER_MESSAGE =
  "Cloud Firestore daily free-tier read quota has been reached. Showing verified cached records in read-only mode until the daily quota resets tomorrow (or until upgraded in the Firebase Console).";

let cachedLiveFirestoreState: DatabasePayload | null = null;
let cachedUpcomingShipments: UpcomingShipmentRecord[] | null = null;
let inFlightMasterLoad: Promise<MasterLoadResult> | null = null;
let inFlightUpcomingLoad: Promise<UpcomingLoadResult> | null = null;
let quotaCooldownUntil = 0;
const QUOTA_COOLDOWN_MS = 60 * 1000; // 60s automatic cooldown (bypassed by explicit ?refresh=1)

const sseClients = new Set<express.Response>();

function broadcastSyncEvent(eventData: {
  version: number;
  updatedAt: string;
  action?: string;
  clientId?: string;
}) {
  const message = `data: ${JSON.stringify(eventData)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch (err) {
      console.warn("Failed to write to SSE client, removing:", err);
      sseClients.delete(client);
    }
  }
}

/**
 * Reads verified local backup snapshot strictly as a read-only fallback when
 * Cloud Firestore is temporarily unavailable (e.g. HTTP 429 daily quota exceeded).
 */
function readVerifiedDiskBackup(): DatabasePayload | null {
  for (const filePath of [DATA_FILE, DATA_BACKUP_FILE]) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw) as Partial<DatabasePayload>;
      const hasTenders =
        Array.isArray(parsed?.referenceData?.tenders) && parsed.referenceData.tenders.length > 0;
      const hasImports = Array.isArray(parsed?.imports) && parsed.imports.length > 0;
      if (parsed && parsed.referenceData && (hasTenders || hasImports)) {
        return {
          referenceData: parsed.referenceData,
          imports: Array.isArray(parsed.imports) ? parsed.imports : [],
          exports: Array.isArray(parsed.exports) ? parsed.exports : [],
          upcomingShipments: Array.isArray(parsed.upcomingShipments)
            ? parsed.upcomingShipments
            : [],
          updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
          version: typeof parsed.version === "number" ? parsed.version : 1,
        };
      }
    } catch {
      // Try next backup file
    }
  }
  return null;
}

/**
 * Atomic write to local secondary backup file (best-effort; never authoritative)
 */
function writeLocalBackup(payload: DatabasePayload): void {
  cachedLiveFirestoreState = payload;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const jsonString = JSON.stringify(payload, null, 2);
    fs.writeFileSync(DATA_TMP_FILE, jsonString, "utf-8");
    fs.renameSync(DATA_TMP_FILE, DATA_FILE);
    try {
      fs.writeFileSync(DATA_BACKUP_FILE, jsonString, "utf-8");
    } catch {
      // Non-fatal backup write failure
    }
  } catch {
    // Non-fatal in read-only or container environments
  }
}

/**
 * Hot-cached authoritative master_state reader with single-flight deduplication
 * and graceful read-only cached fallback on HTTP 429 Firestore quota errors.
 */
async function loadAuthoritativeMasterState(
  options: { forceRefresh?: boolean } = {}
): Promise<MasterLoadResult> {
  const { forceRefresh = false } = options;

  // Serve directly from warm server cache (0 Firestore reads!) unless explicit refresh requested
  if (!forceRefresh && cachedLiveFirestoreState) {
    return {
      data: cachedLiveFirestoreState,
      quotaExceeded: false,
      readOnlyCache: false,
    };
  }

  // During active quota cooldown on non-explicit reads, serve verified backup immediately
  if (!forceRefresh && Date.now() < quotaCooldownUntil) {
    const fallback = cachedLiveFirestoreState || readVerifiedDiskBackup();
    if (fallback) {
      return {
        data: fallback,
        quotaExceeded: true,
        readOnlyCache: true,
        quotaMessage: QUOTA_EXCEEDED_USER_MESSAGE,
      };
    }
  }

  if (inFlightMasterLoad) {
    return inFlightMasterLoad;
  }

  inFlightMasterLoad = (async (): Promise<MasterLoadResult> => {
    try {
      const live = await fetchMasterStateFromFirestore();
      quotaCooldownUntil = 0;
      if (live) {
        writeLocalBackup(live);
        return { data: live, quotaExceeded: false, readOnlyCache: false };
      }
      // Document truly does not exist yet in Firestore
      const initial: DatabasePayload = {
        referenceData: INITIAL_REFERENCE_DATA,
        imports: INITIAL_IMPORT_SHIPMENTS,
        exports: INITIAL_EXPORT_SHIPMENTS,
        upcomingShipments: [],
        updatedAt: new Date().toISOString(),
        version: 1,
      };
      cachedLiveFirestoreState = initial;
      return { data: initial, quotaExceeded: false, readOnlyCache: false };
    } catch (err) {
      const quotaHit = isFirestoreQuotaError(err);
      if (quotaHit) {
        quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
        console.warn("Cloud Firestore daily read quota exceeded — serving verified read-only backup.");
      } else {
        console.error("Cloud Firestore read error:", err);
      }

      const fallback = cachedLiveFirestoreState || readVerifiedDiskBackup();
      if (fallback) {
        return {
          data: fallback,
          quotaExceeded: quotaHit,
          readOnlyCache: true,
          quotaMessage: quotaHit
            ? QUOTA_EXCEEDED_USER_MESSAGE
            : "Temporarily showing verified cached snapshot while cloud connection recovers.",
        };
      }
      throw err;
    } finally {
      inFlightMasterLoad = null;
    }
  })();

  return inFlightMasterLoad;
}

/**
 * Hot-cached authoritative Sheet 6 Upcoming Shipments reader with single-flight deduplication
 * and graceful fallback to verified snapshot on HTTP 429 Firestore quota errors.
 */
async function loadAuthoritativeUpcomingShipments(
  options: { forceRefresh?: boolean } = {}
): Promise<UpcomingLoadResult> {
  const { forceRefresh = false } = options;

  if (!forceRefresh && cachedUpcomingShipments !== null) {
    return {
      shipments: cachedUpcomingShipments,
      quotaExceeded: false,
      readOnlyCache: false,
    };
  }

  if (!forceRefresh && Date.now() < quotaCooldownUntil) {
    const backup = cachedLiveFirestoreState || readVerifiedDiskBackup();
    const fallbackList =
      cachedUpcomingShipments ||
      (Array.isArray(backup?.upcomingShipments) ? backup.upcomingShipments : []);
    return {
      shipments: fallbackList,
      quotaExceeded: true,
      readOnlyCache: true,
      quotaMessage: QUOTA_EXCEEDED_USER_MESSAGE,
    };
  }

  if (inFlightUpcomingLoad) {
    return inFlightUpcomingLoad;
  }

  inFlightUpcomingLoad = (async (): Promise<UpcomingLoadResult> => {
    try {
      const fallbackMirror = cachedLiveFirestoreState?.upcomingShipments;
      const shipments = await fetchUpcomingShipmentsWithFallback(fallbackMirror);
      quotaCooldownUntil = 0;
      cachedUpcomingShipments = shipments;
      return {
        shipments,
        quotaExceeded: false,
        readOnlyCache: false,
      };
    } catch (err) {
      const quotaHit = isFirestoreQuotaError(err);
      if (quotaHit) {
        quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
        console.warn("Upcoming shipments read hit Firestore daily quota — serving verified backup.");
      } else {
        console.error("Upcoming shipments read error:", err);
      }

      const backup = cachedLiveFirestoreState || readVerifiedDiskBackup();
      const fallbackList =
        cachedUpcomingShipments ||
        (Array.isArray(backup?.upcomingShipments) ? backup.upcomingShipments : []);
      if (fallbackList.length > 0 || quotaHit) {
        return {
          shipments: fallbackList,
          quotaExceeded: quotaHit,
          readOnlyCache: true,
          quotaMessage: quotaHit
            ? QUOTA_EXCEEDED_USER_MESSAGE
            : "Showing cached upcoming shipments while cloud connection recovers.",
        };
      }
      throw err;
    } finally {
      inFlightUpcomingLoad = null;
    }
  })();

  return inFlightUpcomingLoad;
}

/**
 * Authoritative ADMIN-only write: updates Cloud Firestore master_state + hot cache + backup + SSE.
 * Uses warm cache version when available to avoid redundant pre-write Firestore reads.
 */
async function saveAuthoritativeMasterState(
  newData: Partial<DatabasePayload>,
  action = "sync",
  clientId = ""
): Promise<DatabasePayload> {
  const current =
    cachedLiveFirestoreState ||
    readVerifiedDiskBackup() ||
    (await loadAuthoritativeMasterState({ forceRefresh: false })).data;

  const nextVersion = Math.max(current.version || 1, Number(newData.version) || 0) + 1;
  const now = new Date().toISOString();

  const updated: MasterStateDocument = {
    referenceData:
      newData.referenceData !== undefined ? newData.referenceData : current.referenceData,
    imports: newData.imports !== undefined ? newData.imports : current.imports,
    exports: newData.exports !== undefined ? newData.exports : current.exports,
    upcomingShipments:
      newData.upcomingShipments !== undefined
        ? newData.upcomingShipments
        : current.upcomingShipments,
    updatedAt: now,
    version: nextVersion,
  };

  await saveMasterStateToFirestore(updated);
  quotaCooldownUntil = 0;
  if (Array.isArray(updated.upcomingShipments)) {
    cachedUpcomingShipments = updated.upcomingShipments;
  }
  writeLocalBackup(updated);

  broadcastSyncEvent({
    version: nextVersion,
    updatedAt: now,
    action,
    clientId,
  });

  return updated;
}

function getCliArg(names: string[]): string | undefined {
  for (const name of names) {
    const idx = process.argv.indexOf(name);
    if (idx !== -1 && idx + 1 < process.argv.length) {
      return process.argv[idx + 1];
    }
  }
  return undefined;
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);

  const cliPortStr = getCliArg(["--port", "-p"]);
  const cliHost = getCliArg(["--host", "-h"]);
  const parsedPort = cliPortStr ? parseInt(cliPortStr, 10) : NaN;
  const PORT = !isNaN(parsedPort)
    ? parsedPort
    : process.env.PORT
    ? parseInt(process.env.PORT, 10)
    : 3000;
  const HOST = cliHost || process.env.HOST || "0.0.0.0";

  app.use(express.json({ limit: "50mb" }));

  // =========================================================================
  // PUBLIC HEALTH & ASSET LINKS
  // =========================================================================
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/.well-known/assetlinks.json", (_req, res) => {
    const assetlinksPath = path.resolve(process.cwd(), "public/.well-known/assetlinks.json");
    if (fs.existsSync(assetlinksPath)) {
      res.setHeader("Content-Type", "application/json");
      res.sendFile(assetlinksPath);
    } else {
      res.status(404).json({ error: "assetlinks not found" });
    }
  });

  // =========================================================================
  // AUTHENTICATION ENDPOINTS
  // =========================================================================
  app.post("/api/auth/login", async (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: "Too many failed login attempts. Please wait a few minutes and try again.",
      });
      return;
    }

    const { username, password } = req.body ?? {};
    const user = await verifyCredentials(username, password);
    if (!user) {
      recordFailedLogin(ip);
      res.status(401).json({
        error: "Invalid administrator username or password. Please check your credentials and try again.",
      });
      return;
    }

    clearFailedLogins(ip);
    const { token } = createSessionToken(user);
    setSessionCookie(res, token);
    res.setHeader("Cache-Control", "no-store");
    res.json({
      authenticated: true,
      user,
      sessionToken: token,
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    const token = extractTokenFromRequest(req);
    const session = verifySessionToken(token);
    res.setHeader("Cache-Control", "no-store");
    if (!session) {
      res.status(401).json({ authenticated: false, user: null });
      return;
    }
    const activeUser = await resolveActiveSessionUser(session);
    if (!activeUser) {
      res.status(401).json({ authenticated: false, user: null });
      return;
    }
    res.json({
      authenticated: true,
      user: activeUser,
    });
  });

  app.post("/api/auth/logout", requireCsrf, (req, res) => {
    const token = extractTokenFromRequest(req);
    const session = verifySessionToken(token);
    if (session) {
      revokeSession(session);
    }
    clearSessionCookie(res);
    res.setHeader("Cache-Control", "no-store");
    res.json({ success: true });
  });

  // =========================================================================
  // OPEN VIEW-ONLY READ ENDPOINTS (NO LOGIN REQUIRED — ZERO-POLLING CACHED)
  // =========================================================================
  app.get("/api/data", async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === "1" || req.query.refresh === "true";
      const result = await loadAuthoritativeMasterState({ forceRefresh });
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.json({
        ...result.data,
        quotaExceeded: result.quotaExceeded,
        readOnlyCache: result.readOnlyCache,
        quotaMessage: result.quotaMessage,
      });
    } catch (err) {
      if (isFirestoreQuotaError(err)) {
        res.status(429).json({
          error: QUOTA_EXCEEDED_USER_MESSAGE,
          quotaExceeded: true,
        });
        return;
      }
      console.error("Failed to load database:", err);
      res.status(500).json({ error: "Failed to load database records." });
    }
  });

  app.get("/api/upcoming-shipments", async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === "1" || req.query.refresh === "true";
      const result = await loadAuthoritativeUpcomingShipments({ forceRefresh });
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.json({
        shipments: result.shipments,
        quotaExceeded: result.quotaExceeded,
        readOnlyCache: result.readOnlyCache,
        quotaMessage: result.quotaMessage,
      });
    } catch (err) {
      if (isFirestoreQuotaError(err)) {
        res.status(429).json({
          error: QUOTA_EXCEEDED_USER_MESSAGE,
          quotaExceeded: true,
        });
        return;
      }
      console.error("Failed to load upcoming shipments:", err);
      res.status(500).json({ error: "Failed to load upcoming shipments." });
    }
  });

  app.get("/api/version", async (_req, res) => {
    try {
      const result = await loadAuthoritativeMasterState({ forceRefresh: false });
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.json({
        version: result.data.version,
        updatedAt: result.data.updatedAt,
        quotaExceeded: result.quotaExceeded,
        serverTime: new Date().toISOString(),
        clientsCount: sseClients.size,
      });
    } catch {
      res.status(500).json({ error: "Failed to check version." });
    }
  });

  app.get("/api/events", async (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    sseClients.add(res);

    const cached = cachedLiveFirestoreState || readVerifiedDiskBackup();
    res.write(
      `data: ${JSON.stringify({
        type: "connected",
        version: cached?.version || 1,
        updatedAt: cached?.updatedAt || new Date().toISOString(),
      })}\n\n`
    );

    const heartbeat = setInterval(() => {
      res.write(": keepalive\n\n");
    }, 25000);

    req.on("close", () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  // =========================================================================
  // ADMIN-ONLY WRITE & DATABASE MODIFICATION ENDPOINTS
  // =========================================================================
  app.post(
    "/api/sync",
    requireCsrf,
    requireAdmin,
    async (req: AuthenticatedRequest, res) => {
      try {
        const { referenceData, imports, exports, upcomingShipments, clientId, action } =
          req.body ?? {};
        if (!referenceData && !imports && !exports) {
          res.status(400).json({ error: "Missing sync payload." });
          return;
        }
        const updated = await saveAuthoritativeMasterState(
          { referenceData, imports, exports, upcomingShipments },
          action || "full_sync",
          clientId || ""
        );
        res.json({
          success: true,
          updatedAt: updated.updatedAt,
          version: updated.version,
        });
      } catch (err) {
        if (isFirestoreQuotaError(err)) {
          quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
          res.status(429).json({
            error:
              "Cloud Firestore daily free-tier quota exceeded. Your staged edits are preserved locally—please retry after tomorrow's quota reset or upgrade in the Firebase Console.",
            quotaExceeded: true,
          });
          return;
        }
        console.error("Failed to sync database:", err);
        res.status(500).json({
          error: "Failed to sync database to cloud.",
          details: err instanceof Error ? err.message : String(err),
        });
      }
    }
  );

  app.post(
    "/api/sync/mutation",
    requireCsrf,
    requireAdmin,
    async (req: AuthenticatedRequest, res) => {
      try {
        const { action, payload, clientId } = req.body ?? {};
        if (!action || !payload) {
          res.status(400).json({ error: "Missing mutation action or payload." });
          return;
        }

        const current = (await loadAuthoritativeMasterState({ forceRefresh: false })).data;
        let updatedRef = current.referenceData;
        let updatedImports = current.imports;
        let updatedExports = current.exports;

        switch (action) {
          case "save_tender": {
            const tender = payload;
            const exists = current.referenceData.tenders.some(
              (t: any) => t.tenderNo === tender.tenderNo
            );
            const newTenders = exists
              ? current.referenceData.tenders.map((t: any) =>
                  t.tenderNo === tender.tenderNo ? tender : t
                )
              : [...current.referenceData.tenders, tender];
            updatedRef = { ...current.referenceData, tenders: newTenders };
            break;
          }

          case "delete_tender": {
            const { tenderNo } = payload;
            updatedRef = {
              ...current.referenceData,
              tenders: current.referenceData.tenders.filter((t: any) => t.tenderNo !== tenderNo),
            };
            break;
          }

          case "update_reference_data": {
            updatedRef = payload;
            break;
          }

          case "save_import": {
            const shipment = payload;
            const exists = current.imports.some((i: any) => i.id === shipment.id);
            updatedImports = exists
              ? current.imports.map((i: any) => (i.id === shipment.id ? shipment : i))
              : [shipment, ...current.imports];
            break;
          }

          case "delete_import": {
            const { id } = payload;
            updatedImports = current.imports.filter((i: any) => i.id !== id);
            break;
          }

          case "update_imports": {
            updatedImports = payload;
            break;
          }

          case "save_export": {
            const shipment = payload;
            const exists = current.exports.some((e: any) => e.id === shipment.id);
            updatedExports = exists
              ? current.exports.map((e: any) => (e.id === shipment.id ? shipment : e))
              : [shipment, ...current.exports];
            break;
          }

          case "delete_export": {
            const { id } = payload;
            updatedExports = current.exports.filter((e: any) => e.id !== id);
            break;
          }

          case "update_exports": {
            updatedExports = payload;
            break;
          }

          case "batch_import": {
            const { refData, newImports, newExports, mode } = payload;
            if (mode === "replace") {
              if (refData?.tenders && refData.tenders.length > 0) {
                updatedRef = { ...current.referenceData, tenders: refData.tenders };
              }
              if (newImports && newImports.length > 0) updatedImports = newImports;
              if (newExports && newExports.length > 0) updatedExports = newExports;
            } else {
              if (refData?.tenders && refData.tenders.length > 0) {
                const existingNos = new Set(
                  current.referenceData.tenders.map((t: any) => t.tenderNo)
                );
                const toAdd = refData.tenders.filter((t: any) => !existingNos.has(t.tenderNo));
                updatedRef = {
                  ...current.referenceData,
                  tenders: [...current.referenceData.tenders, ...toAdd],
                };
              }
              if (newImports && newImports.length > 0) {
                updatedImports = [...newImports, ...current.imports];
              }
              if (newExports && newExports.length > 0) {
                updatedExports = [...newExports, ...current.exports];
              }
            }
            break;
          }

          default:
            res.status(400).json({ error: `Unknown mutation action: ${action}` });
            return;
        }

        const saved = await saveAuthoritativeMasterState(
          { referenceData: updatedRef, imports: updatedImports, exports: updatedExports },
          action,
          clientId || ""
        );

        res.json({
          success: true,
          version: saved.version,
          updatedAt: saved.updatedAt,
          data: saved,
        });
      } catch (err) {
        if (isFirestoreQuotaError(err)) {
          quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
          res.status(429).json({
            error:
              "Cloud Firestore daily free-tier quota exceeded. Please retry after tomorrow's quota reset or upgrade in the Firebase Console.",
            quotaExceeded: true,
          });
          return;
        }
        console.error("Mutation failed:", err);
        res.status(500).json({
          error: "Failed to apply database mutation.",
          details: err instanceof Error ? err.message : String(err),
        });
      }
    }
  );

  // Sheet 6 Upcoming Shipments — ADMIN-only create/update/status/delete
  app.post(
    "/api/upcoming-shipments",
    requireCsrf,
    requireAdmin,
    async (req: AuthenticatedRequest, res) => {
      try {
        const shipment = req.body;
        if (!shipment || !isValidFirestoreDocId(shipment.id)) {
          res.status(400).json({ error: "Invalid shipment payload or ID." });
          return;
        }
        const saved = await upsertUpcomingShipmentInFirestore(shipment);
        quotaCooldownUntil = 0;
        if (cachedUpcomingShipments) {
          const idx = cachedUpcomingShipments.findIndex((s) => s.id === saved.id);
          cachedUpcomingShipments =
            idx >= 0
              ? cachedUpcomingShipments.map((s) => (s.id === saved.id ? saved : s))
              : [saved, ...cachedUpcomingShipments];
        }
        broadcastSyncEvent({
          version: Date.now(),
          updatedAt: saved.updatedAt,
          action: "upcoming_shipments_updated",
        });
        res.json({ success: true, shipment: saved });
      } catch (err) {
        if (isFirestoreQuotaError(err)) {
          quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
          res.status(429).json({
            error:
              "Cloud Firestore daily free-tier quota exceeded. Your staged shipment edits are preserved locally—please retry after tomorrow's quota reset or upgrade in the Firebase Console.",
            quotaExceeded: true,
          });
          return;
        }
        console.error("Failed to save upcoming shipment:", err);
        res.status(500).json({
          error: "Failed to save upcoming shipment.",
          details: err instanceof Error ? err.message : String(err),
        });
      }
    }
  );

  app.put(
    "/api/upcoming-shipments/:id",
    requireCsrf,
    requireAdmin,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = req.params.id;
        if (!isValidFirestoreDocId(id)) {
          res.status(400).json({ error: "Invalid shipment ID." });
          return;
        }
        const saved = await upsertUpcomingShipmentInFirestore({ ...req.body, id });
        quotaCooldownUntil = 0;
        if (cachedUpcomingShipments) {
          const idx = cachedUpcomingShipments.findIndex((s) => s.id === saved.id);
          cachedUpcomingShipments =
            idx >= 0
              ? cachedUpcomingShipments.map((s) => (s.id === saved.id ? saved : s))
              : [saved, ...cachedUpcomingShipments];
        }
        broadcastSyncEvent({
          version: Date.now(),
          updatedAt: saved.updatedAt,
          action: "upcoming_shipments_updated",
        });
        res.json({ success: true, shipment: saved });
      } catch (err) {
        if (isFirestoreQuotaError(err)) {
          quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
          res.status(429).json({
            error: "Cloud Firestore daily free-tier quota exceeded. Please retry tomorrow or upgrade in the Firebase Console.",
            quotaExceeded: true,
          });
          return;
        }
        console.error("Failed to update upcoming shipment:", err);
        res.status(500).json({
          error: "Failed to update upcoming shipment.",
          details: err instanceof Error ? err.message : String(err),
        });
      }
    }
  );

  app.patch(
    "/api/upcoming-shipments/:id/status",
    requireCsrf,
    requireAdmin,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = req.params.id;
        const { status } = req.body ?? {};
        if (!isValidFirestoreDocId(id) || typeof status !== "string") {
          res.status(400).json({ error: "Invalid shipment ID or status." });
          return;
        }
        const updated = await updateUpcomingShipmentStatusInFirestore(id, status);
        if (!updated) {
          res.status(404).json({ error: "Shipment record not found." });
          return;
        }
        quotaCooldownUntil = 0;
        if (cachedUpcomingShipments) {
          cachedUpcomingShipments = cachedUpcomingShipments.map((s) =>
            s.id === updated.id ? updated : s
          );
        }
        broadcastSyncEvent({
          version: Date.now(),
          updatedAt: updated.updatedAt,
          action: "upcoming_shipments_updated",
        });
        res.json({ success: true, shipment: updated });
      } catch (err) {
        if (isFirestoreQuotaError(err)) {
          quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
          res.status(429).json({
            error: "Cloud Firestore daily free-tier quota exceeded. Please retry tomorrow or upgrade in the Firebase Console.",
            quotaExceeded: true,
          });
          return;
        }
        console.error("Failed to update shipment status:", err);
        res.status(500).json({
          error: "Failed to update shipment status.",
          details: err instanceof Error ? err.message : String(err),
        });
      }
    }
  );

  app.delete(
    "/api/upcoming-shipments/:id",
    requireCsrf,
    requireAdmin,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = req.params.id;
        if (!isValidFirestoreDocId(id)) {
          res.status(400).json({ error: "Invalid shipment ID." });
          return;
        }
        await deleteUpcomingShipmentFromFirestore(id);
        quotaCooldownUntil = 0;
        if (cachedUpcomingShipments) {
          cachedUpcomingShipments = cachedUpcomingShipments.filter((s) => s.id !== id);
        }
        broadcastSyncEvent({
          version: Date.now(),
          updatedAt: new Date().toISOString(),
          action: "upcoming_shipments_updated",
        });
        res.json({ success: true, id });
      } catch (err) {
        if (isFirestoreQuotaError(err)) {
          quotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
          res.status(429).json({
            error:
              "Cloud Firestore daily free-tier quota exceeded. Your staged shipment changes are preserved locally—please retry tomorrow or upgrade in the Firebase Console.",
            quotaExceeded: true,
          });
          return;
        }
        console.error("Failed to delete upcoming shipment:", err);
        res.status(500).json({
          error: "Failed to delete upcoming shipment.",
          details: err instanceof Error ? err.message : String(err),
        });
      }
    }
  );

  // Admin-only guard on legacy reset endpoint (refuses destructive Cloud Firestore wipe)
  app.post("/api/reset", requireCsrf, requireAdmin, (_req: AuthenticatedRequest, res) => {
    res.status(403).json({
      error: "Database reset is disabled to protect existing PCCL production records.",
    });
  });

  // Return clean JSON 404 for unknown /api/* endpoints instead of falling through to SPA HTML
  app.all("/api/*", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  // =========================================================================
  // STATIC / VITE SPA HANDLER
  // =========================================================================
  const isProduction = process.env.NODE_ENV === "production";
  const distPath = path.resolve(process.cwd(), "dist");
  const indexHtmlExists = fs.existsSync(path.join(distPath, "index.html"));

  if (!isProduction || !indexHtmlExists) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);

    app.use("*", async (req, res, next) => {
      if (req.originalUrl.startsWith("/api") || req.originalUrl.startsWith("/.well-known")) {
        return next();
      }
      try {
        const indexPath = path.resolve(process.cwd(), "index.html");
        if (fs.existsSync(indexPath)) {
          let html = fs.readFileSync(indexPath, "utf-8");
          html = await vite.transformIndexHtml(req.originalUrl, html);
          res.status(200).set({ "Content-Type": "text/html" }).end(html);
          return;
        }
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        return next(e);
      }
      next();
    });
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`PCCL Logistics Server running on http://${HOST}:${PORT}`);
  });

  server.on("error", (err: any) => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Retrying or shutting down...`);
      process.exit(1);
    } else {
      console.error("Server listen error:", err);
    }
  });

  const handleExit = () => {
    console.log("Shutting down server gracefully...");
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 1500).unref();
  };

  process.on("SIGINT", handleExit);
  process.on("SIGTERM", handleExit);
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
