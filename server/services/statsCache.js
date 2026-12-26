const cache = new Map();

function getStats(userId) {
  const hit = cache.get(userId);
  if (hit && hit.expires > Date.now()) return hit.data;
  cache.delete(userId);
}

function setStats(userId, data) {
  for (const [key, entry] of cache) {
    if (entry.expires <= Date.now()) cache.delete(key);
  }
  cache.set(userId, { data, expires: Date.now() + 30_000 });
}

const clearStats = (userId) => cache.delete(userId);

module.exports = { getStats, setStats, clearStats };
