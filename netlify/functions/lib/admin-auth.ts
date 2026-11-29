// Admin sign-in. One shared password, stored as a scrypt hash in ADMIN_PASSWORD_HASH. A signed-in browser holds an
// HttpOnly cookie carrying its expiry and an HMAC over it (ADMIN_SESSION_SECRET). Without both settings the admin stays closed.
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { HttpError } from "./http.ts";

const COOKIE = "vytae_admin";
const SESSION_MS = 12 * 60 * 60 * 1000;
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

function scrypt(password: string, salt: Buffer, keylen: number, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => scryptCb(password, salt, keylen, options, (err, key) => (err ? reject(err) : resolve(key))));
}

// Format: scrypt:N:r:p:salt:key (base64). Colons, not $, because dotenv files expand $.
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const N = 2 ** 15, r = 8, p = 1;
  const key = await scrypt(password, salt, 32, { N, r, p, maxmem: 64 * 1024 * 1024 });
  return `scrypt:${N}:${r}:${p}:${salt.toString("base64")}:${key.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [N, r, p] = parts.slice(1, 4).map(Number);
  if (![N, r, p].every((n) => Number.isInteger(n) && n > 0)) return false;
  const salt = Buffer.from(parts[4], "base64");
  const expected = Buffer.from(parts[5], "base64");
  if (salt.length < 8 || expected.length < 16) return false;
  const key = await scrypt(password, salt, expected.length, { N, r, p, maxmem: 64 * 1024 * 1024 });
  return timingSafeEqual(key, expected);
}

function config(): { hash: string; secret: string } {
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!hash || !secret || secret.length < 32) throw new HttpError(503, "The admin is not set up yet.");
  return { hash, secret };
}

const sign = (expires: number, secret: string) => createHmac("sha256", secret).update(`v1.${expires}`).digest("base64url");

function readCookie(request: Request): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) return rest.join("=");
  }
  return null;
}

export function isSignedIn(request: Request): boolean {
  const { secret } = config();
  const value = readCookie(request);
  if (!value) return false;
  const [expiresText, mac] = value.split(".");
  const expires = Number(expiresText);
  if (!Number.isFinite(expires) || expires < Date.now() || !mac) return false;
  const good = Buffer.from(sign(expires, secret));
  const given = Buffer.from(mac);
  return good.length === given.length && timingSafeEqual(good, given);
}

function cookie(request: Request, value: string, maxAgeSeconds: number): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure}`;
}

export function sessionCookie(request: Request): string {
  const { secret } = config();
  const expires = Date.now() + SESSION_MS;
  return cookie(request, `${expires}.${sign(expires, secret)}`, SESSION_MS / 1000);
}

export function clearedCookie(request: Request): string {
  return cookie(request, "", 0);
}

// Wrong passwords lock the sender out for 15 minutes after five tries. Counts are kept per function instance.
const attempts = new Map<string, { fails: number; until: number }>();

export function clientIp(request: Request): string {
  return request.headers.get("x-nf-client-connection-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

export async function checkPassword(request: Request, password: string): Promise<void> {
  const { hash } = config();
  const ip = clientIp(request);
  const entry = attempts.get(ip);
  if (entry && entry.until > Date.now()) throw new HttpError(429, "Too many wrong passwords. Try again in 15 minutes.");
  if (typeof password !== "string" || password.length === 0 || password.length > 200 || !(await verifyPassword(password, hash))) {
    const fails = (entry && entry.until <= Date.now() && entry.fails >= MAX_FAILS ? 0 : (entry?.fails ?? 0)) + 1;
    attempts.set(ip, { fails, until: fails >= MAX_FAILS ? Date.now() + LOCK_MS : 0 });
    throw new HttpError(401, "That password is not right.");
  }
  attempts.delete(ip);
}

// Writes must come from this site. Browsers send Origin on POST, and SameSite=Strict already keeps the cookie home.
export function checkOrigin(request: Request): void {
  if (request.method === "GET") return;
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== new URL(request.url).host) throw new HttpError(403, "Request blocked.");
}

export function requireAdmin(request: Request): void {
  checkOrigin(request);
  if (!isSignedIn(request)) throw new HttpError(401, "Sign in to continue.");
}
