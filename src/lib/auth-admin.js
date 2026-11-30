import { cookies } from "next/headers";
import crypto from "crypto";

export const ADMIN_COOKIE = "lifepack_admin_session";

// Derive an HMAC secret from ADMIN_PASSWORD
function getAdminSecret() {
  const base = process.env.ADMIN_PASSWORD || "admin2026_lifepack_secure_secret_v1";
  return crypto.createHash("sha256").update(base + "_salt_lifepack_admin").digest();
}

/**
 * Generate a cryptographically signed session token for admin
 */
export function createAdminSessionToken() {
  const timestamp = Date.now().toString();
  const random = crypto.randomBytes(16).toString("hex");
  const payload = `admin:${timestamp}:${random}`;
  const hmac = crypto.createHmac("sha256", getAdminSecret()).update(payload).digest("hex");
  return `${payload}.${hmac}`;
}

/**
 * Verify that a session token is valid and not expired (7 days max)
 */
export function verifyAdminSessionToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payload, signature] = parts;
  if (!payload || !signature) return false;

  const expectedSig = crypto.createHmac("sha256", getAdminSecret()).update(payload).digest("hex");

  // Constant-time comparison to prevent timing attacks
  try {
    const sigBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expectedSig, "hex");
    if (sigBuffer.length !== expectedBuffer.length) return false;
    if (!crypto.timingSafeEqual(sigBuffer, expectedBuffer)) return false;
  } catch {
    return false;
  }

  const payloadParts = payload.split(":");
  if (payloadParts.length !== 3 || payloadParts[0] !== "admin") return false;

  const timestamp = Number(payloadParts[1]);
  if (isNaN(timestamp)) return false;

  // Max 7 days validity
  const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
  if (Date.now() - timestamp > maxAgeMs || Date.now() - timestamp < 0) return false;

  return true;
}

/**
 * Helper to verify admin session from cookies
 */
export async function verifyAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE)?.value;
    return verifyAdminSessionToken(token);
  } catch {
    return false;
  }
}
