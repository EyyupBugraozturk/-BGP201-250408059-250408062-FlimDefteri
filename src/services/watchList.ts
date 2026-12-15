import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { MediaItem, WatchlistItem } from '../types';
import { db } from './firebase';

const WATCHLIST_COLLECTION = 'watchlist';

export async function addToWatchlist(media: MediaItem, userId: string): Promise<string> {
  if (!userId.trim()) {
    throw new Error('Kullanıcı oturumu bulunamadı.');
  }

  const title = media.title ?? media.name ?? 'İsimsiz İçerik';
  const releaseDate = media.release_date ?? media.first_air_date ?? '';
  const mediaType: 'movie' | 'tv' = media.media_type === 'tv' ? 'tv' : 'movie';

  const docRef = await addDoc(collection(db, WATCHLIST_COLLECTION), {
    userId,
    mediaId: media.id,
    tmdbId: media.id,
    title,
    posterPath: media.poster_path,
    mediaType,
    voteAverage: media.vote_average,
    releaseDate,
    watched: false,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function getUserWatchlist(userId: string): Promise<WatchlistItem[]> {
  if (!userId.trim()) {
    return [];
  }

  const q = query(collection(db, WATCHLIST_COLLECTION), where('userId', '==', userId));
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docItem) => {
    const data = docItem.data();
    return {
      id: docItem.id,
      userId: String(data.userId ?? userId),
      mediaId: Number(data.mediaId ?? data.tmdbId ?? 0),
      tmdbId: Number(data.tmdbId ?? data.mediaId ?? 0),
      title: String(data.title ?? 'İsimsiz İçerik'),
      posterPath: (data.posterPath as string | null) ?? null,
      mediaType: data.mediaType === 'tv' ? 'tv' : 'movie',
      voteAverage: Number(data.voteAverage ?? 0),
      releaseDate: String(data.releaseDate ?? ''),
      watched: Boolean(data.watched),
      createdAt: data.createdAt ?? null,
    };
  });
}

export async function toggleWatchedStatus(itemId: string, currentWatched: boolean): Promise<void> {
  if (!itemId.trim()) {
    throw new Error('Güncellenecek kayıt kimliği geçersiz.');
  }

  const itemRef = doc(db, WATCHLIST_COLLECTION, itemId);
  await updateDoc(itemRef, {
    watched: !currentWatched,
  });
}

export async function removeFromWatchlist(itemId: string): Promise<void> {
  if (!itemId.trim()) {
    throw new Error('Silinecek kayıt kimliği geçersiz.');
  }

  const itemRef = doc(db, WATCHLIST_COLLECTION, itemId);
  await deleteDoc(itemRef);
}
