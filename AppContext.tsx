import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../services/firebase';
import {
  addToWatchlist,
  getUserWatchlist,
  removeFromWatchlist,
  toggleWatchedStatus,
} from '../services/watchList';
import { MediaItem, WatchlistItem } from '../types';

interface AppContextType {
  user: User | null;
  initializing: boolean;
  watchlist: WatchlistItem[];
  loadingWatchlist: boolean;
  refreshWatchlist: (showLoading?: boolean) => Promise<void>;
  addItem: (media: MediaItem) => Promise<void>;
  toggleWatched: (item: WatchlistItem) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState<boolean>(true);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loadingWatchlist, setLoadingWatchlist] = useState<boolean>(false);

  const refreshWatchlist = useCallback(
    async (showLoading = true) => {
      if (!user?.uid) {
        setWatchlist([]);
        return;
      }

      if (showLoading) {
        setLoadingWatchlist(true);
      }
      try {
        const items = await getUserWatchlist(user.uid);
        setWatchlist(items);
      } finally {
        if (showLoading) {
          setLoadingWatchlist(false);
        }
      }
    },
    [user?.uid]
  );
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (user?.uid) {
      refreshWatchlist();
    } else {
      setWatchlist([]);
    }
  }, [user?.uid, refreshWatchlist]);

  const addItem = useCallback(
    async (media: MediaItem) => {
      if (!user?.uid) {
        throw new Error('Kullanıcı oturumu bulunamadı.');
      }
      await addToWatchlist(media, user.uid);
      await refreshWatchlist();
    },
    [user?.uid, refreshWatchlist]
  );

  const toggleWatched = useCallback(
    async (item: WatchlistItem) => {
      await toggleWatchedStatus(item.id, item.watched);
      setWatchlist((prev) =>
        prev.map((entry) =>
          entry.id === item.id ? { ...entry, watched: !entry.watched } : entry
        )
      );
    },
    []
  );

  const removeItem = useCallback(async (itemId: string) => {
    await removeFromWatchlist(itemId);
    setWatchlist((prev) => prev.filter((entry) => entry.id !== itemId));
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        initializing,
        watchlist,
        loadingWatchlist,
        refreshWatchlist,
        addItem,
        toggleWatched,
        removeItem,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext, AppProvider içinde kullanılmalıdır.');
  }
  return context;
}