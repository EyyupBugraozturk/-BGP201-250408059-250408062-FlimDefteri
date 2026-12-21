import { MediaItem } from '../types';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

interface TmdbSearchResponse {
  results: MediaItem[];
}

function getApiKey(): string {
  const apiKey = process.env.EXPO_PUBLIC_TMDB_API_KEY;
  if (!apiKey) {
    throw new Error('EXPO_PUBLIC_TMDB_API_KEY tanımlı değil. Lütfen .env dosyasını kontrol edin.');
  }
  return apiKey;
}

export function getPosterUrl(posterPath: string | null): string | null {
  if (!posterPath) {
    return null;
  }
  return `${TMDB_IMAGE_BASE_URL}${posterPath}`;
}

export async function fetchTrendingMedia(
  mediaType: 'all' | 'movie' | 'tv' = 'all'
): Promise<MediaItem[]> {
  const apiKey = getApiKey();
  const endpoint = `${TMDB_BASE_URL}/trending/${mediaType}/week?api_key=${apiKey}&language=tr-TR`;
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`TMDB trend verisi alınmadı (Kod: ${response.status}).`);
  }
  const data = (await response.json()) as TmdbSearchResponse;
  return data.results;
}

export async function searchMedia(query: string): Promise<MediaItem[]> {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return [];
  }
  const apiKey = getApiKey();
  const encodedQuery = encodeURIComponent(trimmedQuery);
  const endpoint = `${TMDB_BASE_URL}/search/multi?api_key=${apiKey}&query=${encodedQuery}&language=tr-TR&include_adult=false`;
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`TMDB arama isteği başarısız oldu (Kod: ${response.status}).`);
  }

  const data = (await response.json()) as TmdbSearchResponse;
  return data.results.filter((item) => item.media_type === 'movie' || item.media_type === 'tv');
}
export async function fetchMediaByGenre(
  mediaType: 'movie' | 'tv',
  genreId: number
): Promise<MediaItem[]> {
  const apiKey = getApiKey();
  const endpoint = `${TMDB_BASE_URL}/discover/${mediaType}?api_key=${apiKey}&with_genres=${genreId}&language=tr-TR&sort_by=popularity.desc`;
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`TMDB tür verisi alınmadı (Kod: ${response.status}).`);
  }
  const data = (await response.json()) as TmdbSearchResponse;
  return data.results.map((item) => ({
    ...item,
    media_type: mediaType,
  }));
}