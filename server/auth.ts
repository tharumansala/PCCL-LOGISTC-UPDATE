import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { Request, Response, NextFunction } from "express";

export type UserRole = "ADMIN";

export interface AuthUser {
  username: string;
  role: UserRole;
}

export interface SessionPayload extends AuthUser {
  sid: string;
  iat: number;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  authUser?: SessionPayload;
}

const SESSION_COOKIE_NAME = "pccl_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const PRIMARY_ADMIN_USERNAME = "asnniro";

function resolveSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16) {
    return process.env.SESSION_SECRET.trim();
  }
  // Derive a deterministic deployment-scoped HMAC key from project config so
  // sessions persist across dev server restarts and multi-instance Cloud Run containers.
  try {
    const configPath = path.resolve(process.cwd(), "firebase-applet-config.json");
    const raw = fs.readFileSync(configPath, "utf-8");
    const cfg = JSON.parse(raw);
    const seed = [
      cfg.projectId || "",
      cfg.firestoreDatabaseId || "",
      cfg.appId || "",
      cfg.messagingSenderId || "",
      "pccl-session-hmac-v1",
    ].join("|");
    return crypto.createHash("sha256").update(seed).digest("hex");
  } catch {
    return crypto.randomBytes(32).toString("hex");
  }
}

const SESSION_SECRET = resolveSessionSecret();

// Salted scrypt verification for primary Administrator only (zero passwords stored in Firestore)
const PRIMARY_ADMIN_CREDENTIALS = {
  username: PRIMARY_ADMIN_USERNAME,
  salt: "89f713b36dc4f9e9d4a34e6ee35bcb59",
  hash: "bf9da31b16f6ed31a1337d2991d3dac4db517ad624c133ea3103f24f29fa78275c680fc59c2263229e6e0a4d78731fdb4f4555c439ba20a22755dbfe96ab827c",
};

// Optional runtime env override for Admin password (hashed on boot, never stored plaintext)
const ENV_ADMIN_OVERRIDE = (() => {
  const envPw = process.env.PCCL_ADMIN_PASSWORD?.trim();
  if (!envPw) return null;
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(envPw, salt, 64).toString("hex");
  return { salt, hash };
})();

const DUMMY_SALT = "00112233445566778899aabbccddeeff";
const DUMMY_HASH_BUF = Buffer.from(
  crypto.scryptSync("dummy-constant-time-guard", DUMMY_SALT, 64).toString("hex"),
  "hex"
);

function isPrimaryAdminUsername(username: string): boolean {
  return username.trim().toLowerCase() === PRIMARY_ADMIN_USERNAME;
}

// =========================================================================
// Rate Limiting & Session Revocation
// =========================================================================

// Server-side revocation store so Sign Out immediately invalidates tokens
const revokedSessions = new Map<string, number>();

// Sliding-window login rate limiter per IP
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 25;

function pruneMaps() {
  const now = Date.now();
  for (const [sid, exp] of revokedSessions.entries()) {
    if (exp <= now) revokedSessions.delete(sid);
  }
  for (const [ip, record] of loginAttempts.entries()) {
    if (record.resetAt <= now) loginAttempts.delete(ip);
  }
}

export function isRateLimited(ip: string): boolean {
  pruneMaps();
  const record = loginAttempts.get(ip);
  if (!record) return false;
  return record.count >= MAX_FAILED_ATTEMPTS && record.resetAt > Date.now();
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const current = loginAttempts.get(ip);
  if (!current || current.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    current.count += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

/**
 * Constant-time salted scrypt credential verification strictly for the Administrator account.
 * All regular viewer user passwords have been removed; view-only access requires no login.
 */
export async function verifyCredentials(
  username: unknown,
  password: unknown
): Promise<AuthUser | null> {
  if (typeof username !== "string" || typeof password !== "string") {
    return null;
  }
  const cleanUser = username.trim();
  if (!cleanUser || cleanUser.length > 64 || !password || password.length > 128) {
    return null;
  }

  if (!isPrimaryAdminUsername(cleanUser)) {
    // Run scrypt even on unknown usernames to reduce timing side-channels
    const dummyDerived = crypto.scryptSync(password, DUMMY_SALT, 64);
    crypto.timingSafeEqual(dummyDerived, DUMMY_HASH_BUF);
    return null;
  }

  const targetSalt = ENV_ADMIN_OVERRIDE
    ? ENV_ADMIN_OVERRIDE.salt
    : PRIMARY_ADMIN_CREDENTIALS.salt;
  const targetHashHex = ENV_ADMIN_OVERRIDE
    ? ENV_ADMIN_OVERRIDE.hash
    : PRIMARY_ADMIN_CREDENTIALS.hash;

  const derived = crypto.scryptSync(password, targetSalt, 64);
  const expected = Buffer.from(targetHashHex, "hex");

  if (derived.length !== expected.length || !crypto.timingSafeEqual(derived, expected)) {
    return null;
  }

  return {
    username: PRIMARY_ADMIN_USERNAME,
    role: "ADMIN",
  };
}

/**
 * Resolves an active Admin session without making any Firestore reads.
 */
export async function resolveActiveSessionUser(
  session: SessionPayload
): Promise<AuthUser | null> {
  if (!isPrimaryAdminUsername(session.username)) {
    return null;
  }
  return {
    username: PRIMARY_ADMIN_USERNAME,
    role: "ADMIN",
  };
}

function signBase64Url(data: string): string {
  return crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
}

export function createSessionToken(user: AuthUser): { token: string; payload: SessionPayload } {
  const now = Date.now();
  const payload: SessionPayload = {
    sid: crypto.randomUUID(),
    username: user.username,
    role: user.role,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signBase64Url(encodedPayload);
  return {
    token: `${encodedPayload}.${signature}`,
    payload,
  };
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = signBase64Url(encodedPayload);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const raw = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as SessionPayload;
    if (
      !parsed ||
      typeof parsed.sid !== "string" ||
      typeof parsed.username !== "string" ||
      parsed.role !== "ADMIN" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (parsed.exp <= Date.now()) return null;
    if (revokedSessions.has(parsed.sid)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function revokeSession(session: SessionPayload): void {
  revokedSessions.set(session.sid, session.exp);
  pruneMaps();
}

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIdx = pair.indexOf("=");
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx).trim();
    const val = pair.slice(eqIdx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function extractTokenFromRequest(req: Request): string | undefined {
  // Prefer explicit Authorization Bearer header when present (iframe-safe and always freshest
  // immediately after signing in), falling back to HttpOnly session cookie.
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = parseCookieHeader(req.headers.cookie);
  if (cookies[SESSION_COOKIE_NAME]) {
    return cookies[SESSION_COOKIE_NAME];
  }
  return undefined;
}

export function setSessionCookie(res: Response, token: string): void {
  const maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000);
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(
      token
    )}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${maxAgeSeconds}`
  );
}

export function clearSessionCookie(res: Response): void {
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
  );
}

/**
 * CSRF verification for cookie-authenticated state-changing requests
 */
export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  const xrw = req.headers["x-requested-with"];
  if (xrw === "XMLHttpRequest") {
    next();
    return;
  }

  // Requests authenticated via explicit Authorization Bearer header are immune to cookie CSRF
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    next();
    return;
  }

  const origin = req.headers.origin;
  const expectedHost =
    (typeof req.headers["x-forwarded-host"] === "string"
      ? req.headers["x-forwarded-host"].split(",")[0].trim()
      : undefined) || req.headers.host;

  if (origin && expectedHost) {
    try {
      const parsedOrigin = new URL(origin);
      if (parsedOrigin.host === expectedHost) {
        next();
        return;
      }
    } catch {
      // Invalid origin URL
    }
  }

  res.status(403).json({
    error: "Access Denied. Missing required request verification header.",
  });
}

/**
 * Require an authenticated active Administrator session.
 */
export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractTokenFromRequest(req);
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({
      error: "Administrator sign-in required to perform this action.",
    });
    return;
  }
  const activeUser = await resolveActiveSessionUser(session);
  if (!activeUser) {
    res.status(401).json({
      error: "Administrator session is no longer valid. Please sign in again.",
    });
    return;
  }
  req.authUser = {
    ...session,
    username: activeUser.username,
    role: activeUser.role,
  };
  next();
}

/**
 * Require strictly ADMIN role — blocks unauthenticated or non-admin write requests.
 */
export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  void requireAuth(req, res, () => {
    if (!req.authUser || req.authUser.role !== "ADMIN") {
      res.status(403).json({
        error: "Access Denied. Administrator privileges are required to modify database records.",
      });
      return;
    }
    next();
  });
}
