/**
 * Generates a deterministic UUID based on an email address.
 * Ensures that developer@example.com always resolves to the admin account 00000000-0000-0000-0000-000000000000,
 * and other emails resolve to a unique, valid UUID format.
 */
export function getMockUuidForEmail(email: string): string {
  if (!email) return '00000000-0000-0000-0000-000000000000';
  const cleanEmail = email.toLowerCase().trim();
  
  if (cleanEmail === 'developer@example.com') {
    return '00000000-0000-0000-0000-000000000000';
  }

  // Deterministic FNV-1a-like hashing to create 32 hex chars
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

  // Format deterministically as standard UUIDv4 schema:
  // xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
  const part1 = rawHex.substring(0, 8);
  const part2 = rawHex.substring(8, 12);
  const part3 = '4' + rawHex.substring(13, 16); 
  const part4 = 'a' + rawHex.substring(17, 20); 
  const part5 = rawHex.substring(20, 32);

  return `${part1}-${part2}-${part3}-${part4}-${part5}`;
}
