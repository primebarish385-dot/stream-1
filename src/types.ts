export interface Env {
  // Keys are managed in config.ts for now
}

export interface TMDBResponse {
  id: number;
  name?: string;
  title?: string;
}

export interface TooniboySearchResponse {
  count: number;
  data: Array<{
    title: string;
    type: string;
    url: string;
  }>;
}

export interface StreamLink {
  server: string;
  url: string;
  source: 'tooniboy' | 'reanime' | 'embed';
  type?: 'sub' | 'dub';
}

export interface ReanimeServer {
  $id: string;
  serverName: string;
  dataLink: string;
  dataType: 'sub' | 'dub';
  softsub: boolean;
  hardsub: boolean;
}

export interface ReanimeResponse {
  success: boolean;
  servers: ReanimeServer[];
}
