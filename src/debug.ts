import { getTMDBInfo } from './tmdb';
import { getTooniboySlug, scrapeTooniboyLinks } from './tooniboy';
import { getReanimeStreams } from './reanime';
import { fetchWithScraper, fetchWithFlowda } from './scraper';
import { getTmdbToImdb, getAniListToMal } from './mapper';

function extractAllRawUrls(html: string): string[] {
  const urls = new Set<string>();
  const attrRegex = /(?:src|data-src|data-lazy-src|data-lzy-src|href)=["']([^"']+)["']/g;
  let m;
  while ((m = attrRegex.exec(html)) !== null) {
    if (m[1].startsWith('http') || m[1].startsWith('//')) urls.add(m[1]);
  }
  const rawRegex = /https?:\/\/[^\s"'<>\\]+/g;
  while ((m = rawRegex.exec(html)) !== null) {
    urls.add(m[0].replace(/[,;)]+$/, ''));
  }
  return Array.from(urls).map(u => u.startsWith('//') ? `https:${u}` : u);
}

export async function handleDebugRoutes(path: string): Promise<Response | null> {
  const jsonHeaders = { 'Content-Type': 'application/json' };

  if (path.startsWith('/debug/tmdb/')) {
    const parts = path.split('/').filter(p => p);
    const type = parts[2] as 'tv' | 'movie';
    const id = parts[3];
    try {
      const data = await getTMDBInfo(id, type);
      return new Response(JSON.stringify(data, null, 2), { headers: jsonHeaders });
    } catch (e: any) {
      return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: jsonHeaders });
    }
  }

  if (path.startsWith('/debug/tooniboy/') && !path.startsWith('/debug/tooniboy/scrap/')) {
    const parts = path.split('/').filter(p => p);
    const type = parts[2] as 'tv' | 'movie';
    const id = parts[3];
    const season = type === 'tv' ? parts[4] : '1';
    const episode = type === 'tv' ? parts[5] : '1';

    try {
      const tmdbData = await getTMDBInfo(id, type);
      const title = type === 'tv' ? tmdbData.name || '' : tmdbData.title || '';
      const slug = await getTooniboySlug(title);
      
      if (!slug) return new Response(JSON.stringify({ error: 'Slug not found', title }), { headers: jsonHeaders });

      const tooniboyUrl = type === 'tv'
        ? `https://tooniboy.xyz/episode/${slug}-${season}x${episode}/`
        : `https://tooniboy.xyz/movies/${slug}/`;

      const [rawHtml, flowdaUrls, finalStreams] = await Promise.all([
        fetchWithScraper(tooniboyUrl),
        fetchWithFlowda(tooniboyUrl),
        scrapeTooniboyLinks(tooniboyUrl)
      ]);

      const rawScraperUrls = extractAllRawUrls(rawHtml);

      return new Response(JSON.stringify({ 
        title, slug, tooniboyUrl, 
        stats: {
          total_raw_html_urls: rawScraperUrls.length,
          flowda_blacklisted_urls: flowdaUrls.length,
          final_embed_streams: finalStreams.length
        },
        flowda_blacklist: flowdaUrls,
        final_filtered_streams: finalStreams
      }, null, 2), { headers: jsonHeaders });
    } catch (e: any) {
      return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: jsonHeaders });
    }
  }

  if (path.startsWith('/debug/tooniboy/scrap/')) {
    const parts = path.split('/').filter(p => p);
    const type = parts[3]; 
    const slug = parts[4]; 
    
    if (!type || !slug) return new Response(JSON.stringify({ error: 'Invalid format' }), { headers: jsonHeaders });

    const tooniboyUrl = `https://tooniboy.xyz/${type}/${slug}/`;

    try {
      const [rawHtml, flowdaUrls, finalStreams] = await Promise.all([
        fetchWithScraper(tooniboyUrl),
        fetchWithFlowda(tooniboyUrl),
        scrapeTooniboyLinks(tooniboyUrl)
      ]);

      const rawScraperUrls = extractAllRawUrls(rawHtml);

      return new Response(JSON.stringify({ 
        tooniboyUrl, 
        stats: {
          total_raw_html_urls: rawScraperUrls.length,
          flowda_blacklisted_urls: flowdaUrls.length,
          final_embed_streams: finalStreams.length
        },
        flowda_blacklist: flowdaUrls,
        final_filtered_streams: finalStreams
      }, null, 2), { headers: jsonHeaders });
    } catch (e: any) {
      return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: jsonHeaders });
    }
  }

  if (path.startsWith('/debug/reanime/')) {
    const parts = path.split('/').filter(p => p);
    const anilistId = parts[2];
    const episode = parts[3];

    try {
      const url = `https://reanime.cz/api/flix/${anilistId}/${episode}`;
      const rawText = await fetchWithScraper(url);
      let parsedData = null;
      try { parsedData = JSON.parse(rawText); } catch (e) {}

      const filteredStreams = await getReanimeStreams(anilistId, episode);

      return new Response(JSON.stringify({ 
        anilistId, episode,
        raw_response: parsedData || rawText,
        filtered_streams: filteredStreams
      }, null, 2), { headers: jsonHeaders });
    } catch (e: any) {
      return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: jsonHeaders });
    }
  }

  return null; 
}
