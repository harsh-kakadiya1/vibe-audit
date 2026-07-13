import dns from 'dns';
import path from 'path';
import fs from 'fs';
import AdmZip from 'adm-zip';

/**
 * Checks if an IP address belongs to a private, loopback, or link-local range.
 */
export function isPrivateIp(ip: string): boolean {
  const trimmed = ip.trim().toLowerCase();

  // IPv4 check
  const ipv4Pattern = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const ipv4Match = trimmed.match(ipv4Pattern);
  if (ipv4Match) {
    const a = parseInt(ipv4Match[1], 10);
    const b = parseInt(ipv4Match[2], 10);
    const c = parseInt(ipv4Match[3], 10);
    const d = parseInt(ipv4Match[4], 10);

    if (a > 255 || b > 255 || c > 255 || d > 255) {
      return true; // Invalid IP, treat as unsafe
    }

    // 127.0.0.0/8 (Loopback)
    if (a === 127) return true;
    // 10.0.0.0/8 (Private)
    if (a === 10) return true;
    // 172.16.0.0/12 (Private)
    if (a === 172 && b >= 16 && b <= 31) return true;
    // 192.168.0.0/16 (Private)
    if (a === 192 && b === 168) return true;
    // 169.254.0.0/16 (Link-local)
    if (a === 169 && b === 254) return true;
    // 0.0.0.0
    if (a === 0 && b === 0 && c === 0 && d === 0) return true;

    return false;
  }

  // IPv6 check
  if (trimmed === '::1' || trimmed === '0:0:0:0:0:0:0:1' || trimmed === '::') {
    return true;
  }

  // Link-local: fe80::/10
  if (trimmed.startsWith('fe8') || trimmed.startsWith('fe9') || trimmed.startsWith('fea') || trimmed.startsWith('feb')) {
    return true;
  }

  // Unique local: fc00::/7
  if (trimmed.startsWith('fc') || trimmed.startsWith('fd')) {
    return true;
  }

  // IPv4-mapped IPv6 address: ::ffff:192.168.1.1
  if (trimmed.startsWith('::ffff:')) {
    const parts = trimmed.substring(7);
    if (ipv4Pattern.test(parts)) {
      return isPrivateIp(parts);
    }
  }

  return false;
}

/**
 * Checks if a string has the syntax of an IP address.
 */
export function isIpAddress(str: string): boolean {
  if (/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(str)) return true;
  if (str.includes(':')) return true;
  return false;
}

/**
 * Resolves a hostname and verifies that all resolved IP addresses are safe (not private/loopback).
 */
export async function isSafeHostname(hostname: string): Promise<boolean> {
  const normalized = hostname.trim().toLowerCase();

  // Block localhost and local domains
  if (
    normalized === 'localhost' ||
    normalized.endsWith('.local') ||
    normalized.endsWith('.internal') ||
    normalized.endsWith('.localhost')
  ) {
    return false;
  }

  if (isIpAddress(normalized)) {
    return !isPrivateIp(normalized);
  }

  try {
    const addresses = await new Promise<string[]>((resolve, reject) => {
      dns.lookup(hostname, { all: true }, (err, addresses) => {
        if (err) {
          reject(err);
        } else {
          resolve(addresses.map(a => a.address));
        }
      });
    });

    for (const ip of addresses) {
      if (isPrivateIp(ip)) {
        return false;
      }
    }
    return true;
  } catch (err) {
    // If DNS resolution fails, reject to be safe
    return false;
  }
}

/**
 * SSRF-safe replacement for the global fetch.
 */
export async function safeFetch(url: string, init?: RequestInit): Promise<Response> {
  const parsed = new URL(url);

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsafe protocol rejected: ${parsed.protocol}`);
  }

  const safe = await isSafeHostname(parsed.hostname);
  if (!safe) {
    throw new Error(`Request to private/local network address is blocked: ${parsed.hostname}`);
  }

  // Enforce a timeout if signal isn't already provided to prevent resource hanging
  let timeoutId: NodeJS.Timeout | undefined;
  let finalInit = init;
  if (!init?.signal) {
    const controller = new AbortController();
    timeoutId = setTimeout(() => controller.abort(), 10000); // 10 seconds default timeout
    finalInit = { ...init, signal: controller.signal };
  }

  try {
    const res = await fetch(url, finalInit);
    if (timeoutId) clearTimeout(timeoutId);
    return res;
  } catch (error) {
    if (timeoutId) clearTimeout(timeoutId);
    throw error;
  }
}

/**
 * Extract a ZIP file securely, validating uncompressed sizes, file counts,
 * and checking entry names to prevent Zip Slip directory traversals.
 */
export function extractZipSecurely(
  zipFilePath: string,
  destDir: string,
  options?: { maxFiles?: number; maxSize?: number }
) {
  const maxFiles = options?.maxFiles ?? 1000;
  const maxSize = options?.maxSize ?? 50 * 1024 * 1024; // 50MB default limit

  const zip = new AdmZip(zipFilePath);
  const entries = zip.getEntries();

  if (entries.length > maxFiles) {
    throw new Error(`ZIP archive contains too many files (limit: ${maxFiles})`);
  }

  let totalSize = 0;
  const destResolved = path.resolve(destDir);

  // First pass: validation
  for (const entry of entries) {
    if (entry.isDirectory) continue;

    totalSize += entry.header.size;
    if (totalSize > maxSize) {
      throw new Error(`ZIP archive uncompressed size exceeds limit of ${maxSize / (1024 * 1024)}MB`);
    }

    const entryTargetResolved = path.resolve(destResolved, entry.entryName);
    
    // Ensure the path does not traverse outside the destination folder (Zip Slip prevention)
    const hasValidPrefix = entryTargetResolved.startsWith(destResolved + path.sep) || entryTargetResolved === destResolved;
    if (!hasValidPrefix) {
      throw new Error(`Invalid ZIP entry path (Zip Slip attempt detected): ${entry.entryName}`);
    }
  }

  // Second pass: extraction
  for (const entry of entries) {
    const entryTargetResolved = path.resolve(destResolved, entry.entryName);

    if (entry.isDirectory) {
      fs.mkdirSync(entryTargetResolved, { recursive: true });
    } else {
      const parentDir = path.dirname(entryTargetResolved);
      if (!fs.existsSync(parentDir)) {
        fs.mkdirSync(parentDir, { recursive: true });
      }
      fs.writeFileSync(entryTargetResolved, entry.getData());
    }
  }
}
