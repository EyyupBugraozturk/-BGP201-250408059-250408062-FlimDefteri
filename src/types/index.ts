export interface MediaItem {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: 'movie' | 'tv';
}

export interface WatchlistItem {
  id: string;
  userId: string;
  mediaId: number;
  title: string;
  posterPath: string | null;
  voteAverage: number;
  mediaType: 'movie' | 'tv';
  watched: boolean;
  createdAt: string;
}

export type MainTabParamList = {
  Home: undefined;
  WatchList: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Login: undefined;
  MainTabs: undefined;
  Detail: { item: MediaItem };
};