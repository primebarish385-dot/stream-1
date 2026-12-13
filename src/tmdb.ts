import { CONFIG } from './config';
import { TMDBResponse } from './types';

export async function getTMDBInfo(tmdbId: string, type: 'tv' | 'movie'): Promise<TMDBResponse> {
  const keys = [...CONFIG.TMDB_KEYS].sort(() => Math.random() - 0.5);
  
  for (const key of keys) {
    try {
      const res = await fetch(`https://api.themoviedb.org/3/${type}/${tmdbId}?api_key=${key}`, {
        headers: { Accept: 'application/json' }
      });
      if (res.ok) {
        return await res.json() as TMDBResponse;
      }
    } catch (e) {
      // পরের Key তে চলে যাবে
    }
  }
  throw new Error('All TMDB keys failed or rate limited');
}
