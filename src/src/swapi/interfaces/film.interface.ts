export interface Film {
  title: string;
  episode_id: number;
  opening_crawl: string;
  director: string;
  producer: string;
  release_date: string;
  characters?: string[];
  planets?: string[];
  starships?: string[];
  vehicles?: string[];
  species?: string[];
  created?: string;
  edited?: string;
  url?: string;
}

export type FilmData = Partial<Film>;

export interface SwapiResponse<T> {
  message?: string;
  result?: T;
  results?: T;
  [key: string]: unknown;
}
