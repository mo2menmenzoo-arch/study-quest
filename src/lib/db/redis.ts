import { createClient } from "redis";

type RedisClient = ReturnType<typeof createClient>;

const globalForRedis = globalThis as unknown as {
  redis: RedisClient | undefined;
};

function createRedisClient(): RedisClient {
  const url = process.env.REDIS_URL || "redis://localhost:6379";
  const client = createClient({ url });
  client.on("error", (err) => console.error("Redis Client Error", err));
  client.connect();
  return client;
}

export const redis = globalForRedis.redis ?? createRedisClient();

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;

// ─── Cache helpers ─────────────────────────────────────────────

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds = 3600
): Promise<void> {
  try {
    await redis.setEx(key, ttlSeconds, JSON.stringify(value));
  } catch (err) {
    console.error("Cache set error:", err);
  }
}

export async function cacheDel(key: string): Promise<void> {
  try {
    await redis.del(key);
  } catch {
    // silent fail
  }
}

export function userCacheKey(userId: string, type: string): string {
  return `user:${userId}:${type}`;
}
