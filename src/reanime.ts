import { ReanimeResponse, StreamLink } from './types';
import { fetchWithScraper } from './scraper';

export async function getReanimeStreams(anilistId: string, episode: string): Promise<StreamLink[]> {
  const url = `https://reanime.cz/api/flix/${anilistId}/${episode}`;
  let text = '';

  try {
    const res = await fetch(url);
    if (res.ok) text = await res.text();
  } catch (e) {}

  if (!text || text.trim().startsWith('<')) {
    try {
      text = await fetchWithScraper(url);
    } catch (e) {
      return [];
    }
  }

  try {
    const json = JSON.parse(text) as ReanimeResponse;
    if (!json.success || !json.servers) return [];

    const streams: StreamLink[] = [];

    for (const s of json.servers) {
      const urlObj = new URL(s.dataLink);
      const v = urlObj.searchParams.get('v');
      if (v !== '1' && v !== '2') continue;

      const a = s.dataType === 'dub' ? '1' : '0';
      const finalUrl = `${s.dataLink}&a=${a}`;
      
      streams.push({
        server: `HD-${v}`,
        url: finalUrl,
        source: 'reanime',
        type: s.dataType
      });
    }

    return streams;
  } catch (e) {
    return [];
  }
}
