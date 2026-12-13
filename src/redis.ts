import { CONFIG } from './config';

async function sendCommand(url: string, token: string, command: any[]): Promise<any> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`Redis HTTP Error: ${res.status}`);
  return await res.json();
}

export async function redisGet(key: string): Promise<string | null> {
  try {
    const data = await sendCommand(CONFIG.REDIS.PRIMARY_URL, CONFIG.REDIS.PRIMARY_TOKEN, ['GET', key]);
    return data.result || null;
  } catch (e) {
    try {
      const data = await sendCommand(CONFIG.REDIS.BACKUP_URL, CONFIG.REDIS.BACKUP_TOKEN, ['GET', key]);
      return data.result || null;
    } catch (e2) {
      return null;
    }
  }
}

export async function redisSet(key: string, value: string, ttlSeconds: number): Promise<void> {
  try {
    await sendCommand(CONFIG.REDIS.PRIMARY_URL, CONFIG.REDIS.PRIMARY_TOKEN, ['SET', key, value, 'EX', ttlSeconds]);
  } catch (e) {
    try {
      await sendCommand(CONFIG.REDIS.BACKUP_URL, CONFIG.REDIS.BACKUP_TOKEN, ['SET', key, value, 'EX', ttlSeconds]);
    } catch (e2) {}
  }
}
