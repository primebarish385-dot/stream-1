import { getTMDBInfo } from './tmdb';
import { getTooniboySlug, scrapeTooniboyLinks } from './tooniboy';
import { getReanimeStreams } from './reanime';
import { getTmdbEmbeds, getAnimeEmbeds } from './embeds';
import { generatePlayerHTML } from './player';
import { StreamLink } from './types';

import { handleDebugRoutes } from './debug';
import { 
  getTmdbCache, setTmdbCache, getAniCache, setAniCache,
  getTmdbImdbCache, setTmdbImdbCache, getAniMalCache, setAniMalCache
} from './cache';
import { getTmdbToImdb, getAniListToMal } from './mapper';

export default {
  async fetch(request: Request, env: any, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    try {
      const debugResponse = await handleDebugRoutes(path);
      if (debugResponse) return debugResponse;

      // 🎯 TMDB ROUTES
      if (path.startsWith('/tv/') || path.startsWith('/movie/')) {
        const parts = path.split('/').filter(p => p);
        const type = parts[0] as 'tv' | 'movie';
        const tmdbId = parts[1];
        const season = type === 'tv' ? parts[2] : '1';
        const episode = type === 'tv' ? parts[3] : '1';

        if (!tmdbId || (type === 'tv' && (!season || !episode))) {
          return new Response('Invalid URL', { status: 400 });
        }

        let scrapedStreams: StreamLink[] = [];
        let title = '';
        let imdbId: string | null = null;

        const [cachedTmdb, cachedImdb] = await Promise.all([
          getTmdbCache(tmdbId, season, episode),
          getTmdbImdbCache(tmdbId, type)
        ]);

        if (cachedTmdb) {
          scrapedStreams = cachedTmdb.scrapedStreams;
          title = cachedTmdb.title;
        }
        if (cachedImdb) imdbId = cachedImdb;

        const fetchTasks: Promise<any>[] = [];
        
        if (!cachedTmdb) {
          fetchTasks.push((async () => {
            const tmdbData = await getTMDBInfo(tmdbId, type);
            title = type === 'tv' ? tmdbData.name || '' : tmdbData.title || '';
            let slug: string | null = null;
            try {
              slug = await getTooniboySlug(title);
              if (slug) {
                const tooniUrl = type === 'tv' 
                  ? `https://tooniboy.xyz/episode/${slug}-${season}x${episode}/` 
                  : `https://tooniboy.xyz/movies/${slug}/`;
                scrapedStreams = await scrapeTooniboyLinks(tooniUrl);
              }
            } catch (e) {}
            ctx.waitUntil(setTmdbCache(tmdbId, season, episode, { title, slug, scrapedStreams }));
          })());
        }

        if (!cachedImdb) {
          fetchTasks.push((async () => {
            imdbId = await getTmdbToImdb(tmdbId, type);
            if (imdbId) ctx.waitUntil(setTmdbImdbCache(tmdbId, type, imdbId));
          })());
        }

        if (fetchTasks.length > 0) await Promise.all(fetchTasks);

        const embedStreams = getTmdbEmbeds(tmdbId, type, season, episode, imdbId);
        const finalStreams = [...scrapedStreams, ...embedStreams];

        const html = generatePlayerHTML(finalStreams, title, type, tmdbId, season, episode);
        return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }

      // 🎯 ANILIST ROUTE
      if (path.startsWith('/ani/')) {
        const parts = path.split('/').filter(p => p);
        const anilistId = parts[1];
        const episode = parts[2];

        if (!anilistId || !episode) {
          return new Response('Invalid URL', { status: 400 });
        }

        let scrapedStreams: StreamLink[] = [];
        let malId: string | null = null;

        const [cachedAni, cachedMal] = await Promise.all([
          getAniCache(anilistId, episode),
          getAniMalCache(anilistId)
        ]);

        if (cachedAni) scrapedStreams = cachedAni.scrapedStreams;
        if (cachedMal) malId = cachedMal;

        const fetchTasks: Promise<any>[] = [];

        if (!cachedAni) {
          fetchTasks.push((async () => {
            scrapedStreams = await getReanimeStreams(anilistId, episode);
            ctx.waitUntil(setAniCache(anilistId, episode, { scrapedStreams }));
          })());
        }

        if (!cachedMal) {
          fetchTasks.push((async () => {
            malId = await getAniListToMal(anilistId);
            if (malId) ctx.waitUntil(setAniMalCache(anilistId, malId));
          })());
        }

        if (fetchTasks.length > 0) await Promise.all(fetchTasks);

        const embedStreams = getAnimeEmbeds(anilistId, episode, malId);
        const finalStreams = [...scrapedStreams, ...embedStreams];

        const html = generatePlayerHTML(finalStreams, 'Anime Stream', 'ani', anilistId, '1', episode);
        return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }

      return new Response('Not Found', { status: 404 });

    } catch (err: any) {
      return new Response(`Fatal Error: ${err.message}`, { status: 500 });
    }
  }
};
