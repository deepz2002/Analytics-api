import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL;
let client = null;

if (redisUrl) {
  client = new Redis(redisUrl, {
    lazyConnect: true,
  });
}

const connectRedis = async () => {
  if (!client) return null;
  if (client.status === 'ready' || client.status === 'connecting') {
    return client;
  }

  await client.connect();
  return client;
};

const safeCall = async (fn) => {
  try {
    const activeClient = await connectRedis();
    if (!activeClient) return null;
    return fn(activeClient);
  } catch (error) {
    return null;
  }
};

const redisClient = {
  get: async (key) => safeCall((activeClient) => activeClient.get(key)),
  set: async (key, value) => safeCall((activeClient) => activeClient.set(key, value)),
  expire: async (key, seconds) => safeCall((activeClient) => activeClient.expire(key, seconds)),
  raw: client,
};

export default redisClient;
