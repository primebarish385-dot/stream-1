import { CONFIG } from './config';

const TIMEOUT_MS = 4000;

export async function getTmdbToImdb(tmdbId: string, type: 'tv' | 'movie'): Promise<string | null> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), TIMEOUT_MS);
  
  try {
    const res = await fetch(`${CONFIG.MAPPER_BASE_URL}/map/tmdb-imdb/${type}/${tmdbId}`, {
      signal: controller.signal
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.target_id) return data.target_id;
    }
    return null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(id);
  }
}

export async function getAniListToMal(anilistId: string): Promise<string | null> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), TIMEOUT_MS);
  
  try {
    const res = await fetch(`${CONFIG.MAPPER_BASE_URL}/map/anilist-mal/${anilistId}`, {
      signal: controller.signal
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.target_id) return data.target_id.toString();
    }
    return null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(id);
  }
}
