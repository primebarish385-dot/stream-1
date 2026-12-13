import { redisGet, redisSet } from './redis';
import { StreamLink } from './types';

const CACHE_VERSION = 'v4'; 
const CACHE_TTL = 604800; // ৭ দিন

interface TmdbCacheData {
  title: string;
  slug: string | null;
  scrapedStreams: StreamLink[];
}

interface AniCacheData {
  scrapedStreams: StreamLink[];
}

export async function getTmdbCache(tmdbId: string, season: string, episode: string): Promise<TmdbCacheData | null> {
  const key = `tmdb:${CACHE_VERSION}:${tmdbId}:${season}:${episode}`;
  const cached = await redisGet(key);
  return cached ? JSON.parse(cached) : null;
}

export async function setTmdbCache(tmdbId: string, season: string, episode: string, data: TmdbCacheData): Promise<void> {
  const key = `tmdb:${CACHE_VERSION}:${tmdbId}:${season}:${episode}`;
  await redisSet(key, JSON.stringify(data), CACHE_TTL);
}

export async function getAniCache(anilistId: string, episode: string): Promise<AniCacheData | null> {
  const key = `ani:${CACHE_VERSION}:${anilistId}:${episode}`;
  const cached = await redisGet(key);
  return cached ? JSON.parse(cached) : null;
}

export async function setAniCache(anilistId: string, episode: string, data: AniCacheData): Promise<void> {
  const key = `ani:${CACHE_VERSION}:${anilistId}:${episode}`;
  await redisSet(key, JSON.stringify(data), CACHE_TTL);
}

export async function getTmdbImdbCache(tmdbId: string, type: string): Promise<string | null> {
  const key = `map:tmdb:${type}:${tmdbId}`;
  return await redisGet(key);
}

export async function setTmdbImdbCache(tmdbId: string, type: string, imdbId: string): Promise<void> {
  const key = `map:tmdb:${type}:${tmdbId}`;
  await redisSet(key, imdbId, CACHE_TTL);
}

export async function getAniMalCache(anilistId: string): Promise<string | null> {
  const key = `map:ani:${anilistId}`;
  return await redisGet(key);
}

export async function setAniMalCache(anilistId: string, malId: string): Promise<void> {
  const key = `map:ani:${anilistId}`;
  await redisSet(key, malId, CACHE_TTL);
}
