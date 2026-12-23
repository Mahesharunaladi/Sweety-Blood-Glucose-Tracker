import Redis from 'ioredis';

let redis = null;
let warned = false;
const warnRedis = error => {
  if (warned) return;
  warned = true;
  console.warn(`[redis] Cache unavailable; continuing with PostgreSQL. ${error?.message || 'REDIS_URL is not configured.'}`);
};
if (process.env.REDIS_URL) {
  redis = new Redis(process.env.REDIS_URL, { lazyConnect: true, enableOfflineQueue: false, connectTimeout: 900, maxRetriesPerRequest: 1, retryStrategy: attempt => attempt > 2 ? null : Math.min(attempt * 150, 500) });
  redis.on('error', warnRedis);
} else warnRedis();

async function useRedis(operation) {
  if (!redis) return null;
  try {
    if (redis.status === 'wait') await redis.connect();
    return await operation(redis);
  } catch (error) { warnRedis(error); return null; }
}
export function getCachedReport(userId, date) {
  return useRedis(async client => {
    const cached = await client.get(`reports:${userId}:${date}`);
    return cached ? JSON.parse(cached) : null;
  });
}
export function cacheReport(userId, date, report) {
  return useRedis(client => client.set(`reports:${userId}:${date}`, JSON.stringify(report), 'EX', 300));
}
export function invalidateUserReports(userId) {
  return useRedis(async client => {
    const pattern = `reports:${userId}:*`;
    let cursor = '0';
    do {
      const [next, keys] = await client.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = next;
      if (keys.length) await client.unlink(...keys);
    } while (cursor !== '0');
    return true;
  });
}
export function createQueueRedisConnection() {
  if (!process.env.REDIS_URL) return null;
  return new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null, connectTimeout: 1500, retryStrategy: attempt => attempt > 5 ? null : Math.min(attempt * 300, 1500) });
}
