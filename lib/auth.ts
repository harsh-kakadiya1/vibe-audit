import crypto from 'crypto';
import { cookies } from 'next/headers';
import { createProfile, getProfileById } from './db/service';

const SESSION_SECRET = process.env.SESSION_SECRET_KEY || 'default-session-secret-key-vibe-audit-2026-very-secure';

/**
 * Generates a deterministic UUID based on an email address.
 * Matches the original behavior so we preserve user IDs consistently.
 */
export function getMockUuidForEmail(email: string): string {
  if (!email) return '00000000-0000-0000-0000-000000000000';
  const cleanEmail = email.toLowerCase().trim();
  
  if (cleanEmail === 'developer@example.com') {
    return '00000000-0000-0000-0000-000000000000';
  }

  let hash1 = 2166136261;
  for (let i = 0; i < cleanEmail.length; i++) {
    hash1 ^= cleanEmail.charCodeAt(i);
    hash1 += (hash1 << 1) + (hash1 << 4) + (hash1 << 7) + (hash1 << 8) + (hash1 << 24);
  }
  const hex1 = Math.abs(hash1).toString(16).padStart(8, '0');

  let hash2 = 5381;
  for (let i = 0; i < cleanEmail.length; i++) {
    hash2 = (hash2 * 33) ^ cleanEmail.charCodeAt(i);
  }
  const hex2 = Math.abs(hash2).toString(16).padStart(8, '0');

  let hash3 = 0;
  for (let i = cleanEmail.length - 1; i >= 0; i--) {
    hash3 = (hash3 << 5) - hash3 + cleanEmail.charCodeAt(i);
    hash3 |= 0;
  }
  const hex3 = Math.abs(hash3).toString(16).padStart(8, '0');

  let hash4 = 101;
  for (let i = 0; i < cleanEmail.length; i++) {
    hash4 = (hash4 * 97) + cleanEmail.charCodeAt(i);
    hash4 |= 0;
  }
  const hex4 = Math.abs(hash4).toString(16).padStart(8, '0');

  const rawHex = (hex1 + hex2 + hex3 + hex4).substring(0, 32).padEnd(32, 'a');

  const part1 = rawHex.substring(0, 8);
  const part2 = rawHex.substring(8, 12);
  const part3 = '4' + rawHex.substring(13, 16); 
  const part4 = 'a' + rawHex.substring(17, 20); 
  const part5 = rawHex.substring(20, 32);

  return `${part1}-${part2}-${part3}-${part4}-${part5}`;
}

/**
 * Encrypts and signs the session data.
 */
export function signSession(email: string, id: string): string {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = `${email}|${id}|${expiresAt}`;
  const hmac = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return `${payload}|${hmac}`;
}

/**
 * Decrypts and verifies the session data.
 */
export function verifySession(cookieValue: string): { email: string; id: string } | null {
  try {
    if (!cookieValue) return null;
    const parts = cookieValue.split('|');
    if (parts.length !== 4) return null;
    const [email, id, expiresAt, signature] = parts;
    
    if (Date.now() > parseInt(expiresAt, 10)) {
      return null; // Expired
    }
    
    const payload = `${email}|${id}|${expiresAt}`;
    const expectedSignature = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
    
    if (signature !== expectedSignature) {
      return null; // Tampered
    }
    
    return { email, id };
  } catch {
    return null;
  }
}

/**
 * Gets the current authenticated user on the server.
 */
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('vibe_audit_session');
  if (!sessionCookie?.value) return null;

  const session = verifySession(sessionCookie.value);
  if (!session) return null;

  // Fetch full profile details
  const profile = await getProfileById(session.id);
  if (!profile) {
    // Auto-create profile if somehow missing in db but session is valid
    return await createProfile(session.id, session.email);
  }

  return profile;
}
