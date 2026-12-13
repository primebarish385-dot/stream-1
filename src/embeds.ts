import { StreamLink } from './types';

export function getTmdbEmbeds(
  tmdbId: string,
  type: 'tv' | 'movie',
  season: string,
  episode: string,
  imdbId?: string | null
): StreamLink[] {
  const path = type === 'tv' ? `tv/${tmdbId}/${season}/${episode}` : `movie/${tmdbId}`;
  
  const streams: StreamLink[] = [
    { server: 'Vidwave', url: `https://embed.vidwave.sbs/${path}`, source: 'embed' },
    { 
      server: 'Screenscape', 
      url: type === 'tv' 
        ? `https://web.screenscape.fun/embed?tmdb=${tmdbId}&type=tv&s=${season}&e=${episode}` 
        : `https://web.screenscape.fun/embed?tmdb=${tmdbId}&type=movie`, 
      source: 'embed' 
    },
    { server: '1Embed', url: `https://1embed.lol/${path}`, source: 'embed' },
    { server: 'Embedmaster', url: `https://embedmaster.link/${path}`, source: 'embed' },
    { server: 'Embedwave', url: `https://embedwave.cc/embed/${path}`, source: 'embed' },
  ];

  if (imdbId) {
    const hdplayUrl = type === 'tv' 
      ? `https://hdplay4u.tv/series/${imdbId}/s-${season}/ep-${episode}?embed=1`
      : `https://hdplay4u.tv/watch/${imdbId}?embed=1`;
    streams.push({ server: 'HDPlay', url: hdplayUrl, source: 'embed' });
  }

  return streams;
}

export function getAnimeEmbeds(
  anilistId: string, 
  episode: string,
  malId?: string | null
): StreamLink[] {
  const embeds: StreamLink[] = [];
  
  // VS EMBED (Vidstream) আগে রাখা হলো
  for (let i = 1; i <= 3; i++) {
    embeds.push({
      server: `Vidstream - ${i}`,
      url: `https://anixo.buzz/embed/ani/${anilistId}/${episode}?track=sub&server=${i}`,
      source: 'embed',
      type: 'sub'
    });
  }
  for (let i = 1; i <= 3; i++) {
    embeds.push({
      server: `Vidstream - ${i}`,
      url: `https://anixo.buzz/embed/ani/${anilistId}/${episode}?track=dub&server=${i}`,
      source: 'embed',
      type: 'dub'
    });
  }

  // H-PLAY (Vidwave Hindi)
  embeds.push({
    server: 'H-PLAY',
    url: `https://embed.vidwave.sbs/anime/hindi/${anilistId}/${episode}`,
    source: 'embed',
  });

  // KAI HD
  if (malId) {
    embeds.push({
      server: 'KAI HD',
      url: `https://embed.vidwave.sbs/kai/mal/${malId}/${episode}/sub`,
      source: 'embed',
      type: 'sub'
    });
    embeds.push({
      server: 'KAI HD',
      url: `https://embed.vidwave.sbs/kai/mal/${malId}/${episode}/dub`,
      source: 'embed',
      type: 'dub'
    });
  }
  
  return embeds;
}
