import IORedis from 'ioredis';
import { NextRequest } from 'next/server';

export function getClientIp(req: NextRequest): string {
  const rawIp = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
  return rawIp.split(',')[0].trim();
}

const redisUrl = process.env.REDIS_URL;
let redisClient: IORedis | null = null;

// Only connect to Redis in production OR when explicitly opted in via USE_REDIS=true.
// In local dev without a live Redis instance, the in-memory fallback below is used.
const isProd = process.env.NODE_ENV === 'production';
const useRedis = process.env.USE_REDIS === 'true';

if (typeof globalThis !== 'undefined' && redisUrl && (isProd || useRedis)) {
  if (globalThis.redisConnection) {
    redisClient = globalThis.redisConnection;
  } else {
    try {
      globalThis.redisConnection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
      redisClient = globalThis.redisConnection;
      console.log('✓ Rate limiter initialized Redis connection.');
    } catch (err) {
      console.error('Failed to initialize Redis for rate limiting:', err);
    }
  }
}

// Memory fallback store
const memoryStore = new Map<string, number[]>();

// Periodically clean up memory store to prevent leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of memoryStore.entries()) {
      const active = timestamps.filter(t => t > now - 3600000); // clean anything older than 1 hour
      if (active.length === 0) {
        memoryStore.delete(key);
      } else {
        memoryStore.set(key, active);
      }
    }
  }, 300000); // every 5 minutes
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number; // timestamp when limit resets
}

/**
 * Checks rate limit for a given key.
 * Uses Redis if available, falls back to in-memory store.
 * Implements a sliding window rate limit.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowStart = now - (windowSeconds * 1000);

  if (redisClient) {
    try {
      const multi = redisClient.multi();
      // Clear out of window logs
      multi.zremrangebyscore(key, 0, windowStart);
      // Add current request
      const member = `${now}_${Math.random().toString(36).substring(2, 7)}`;
      multi.zadd(key, now, member);
      // Count total requests in active window
      multi.zcard(key);
      // Set TTL for key
      multi.expire(key, windowSeconds);

      const results = await multi.exec();
      if (results && results[2] && results[2][1] !== undefined) {
        const count = results[2][1] as number;
        const success = count <= limit;
        const remaining = success ? limit - count : 0;
        const reset = now + (windowSeconds * 1000);
        
        return {
          success,
          limit,
          remaining,
          reset
        };
      }
    } catch (err) {
      console.error('Redis rate limiting error, falling back to memory:', err);
    }
  }

  // Memory Fallback
  let timestamps = memoryStore.get(key) || [];
  timestamps = timestamps.filter(t => t > windowStart);

  if (timestamps.length < limit) {
    timestamps.push(now);
    memoryStore.set(key, timestamps);
    return {
      success: true,
      limit,
      remaining: limit - timestamps.length,
      reset: now + (windowSeconds * 1000)
    };
  } else {
    const oldest = timestamps[0];
    return {
      success: false,
      limit,
      remaining: 0,
      reset: oldest + (windowSeconds * 1000)
    };
  }
}
