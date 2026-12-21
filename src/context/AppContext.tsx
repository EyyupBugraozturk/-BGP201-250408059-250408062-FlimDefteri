
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
//: React'i ve ortak veri alanı kurma (createContext), fonksiyonu önbellekte tutma (useCallback),
//  context okuma (useContext), yaşam döngüsü/otomatik tetikleme 
// (useEffect) ve durum tutma (useState) hook'larını içeri alıyor.
import { onAuthStateChanged, User } from 'firebase/auth';
// Firebase'den kullanıcı oturum değişikliğini dinleyen onAuthStateChanged fonksiyonunu ve kullanıcı veri tipini (User) alıyor.
import {
  DARK_COLORS,
  LIGHT_COLORS,
  ThemeColors,
  ThemeMode,
} from '../constants/theme';
// Koyu ve açık tema renk paletlerini (DARK_COLORS, LIGHT_COLORS) ve tema tip tanımlarını (ThemeColors, ThemeMode) constants/theme dosyasından çekiyor.
import { auth } from '../services/firebase';
//Projedeki Firebase kimlik doğrulama (auth) nesnesini içeri alıyor.
import {
  addToWatchlist,
  getUserWatchlist,
  removeFromWatchlist,
  toggleWatchedStatus,
} from '../services/watchlist';
// İzleme listesine ekleme, listeyi çekme, silme ve izlendi durumunu değiştirme işlemlerini yapan servis fonksiyonlarını içeri alıyor.
import { MediaItem, WatchlistItem } from '../types';
// Film/dizi ve izleme listesi kayıtları için TypeScript tip tanımlarını (MediaItem, WatchlistItem) alıyor.

interface AppContextType {
  user: User | null;
  initializing: boolean;
  watchlist: WatchlistItem[];
  loadingWatchlist: boolean;
  themeMode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
  refreshWatchlist: (showLoading?: boolean) => Promise<void>;
  addItem: (media: MediaItem) => Promise<void>;
  toggleWatched: (item: WatchlistItem) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
}
// Context üzerinden dışarı sunulacak tüm veri ve fonksiyonların hangi tipte olacağını TypeScript sözleşmesi olarak tanımlıyor.
const AppContext = createContext<AppContextType | undefined>(undefined);
// Uygulama genelinde paylaşılacak ortak veri alanını (context) oluşturuyor; sağlayıcı dışında kullanılırsa undefined olacak şekilde tanımlıyor.

export function AppProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
// İçine aldığı bileşenlere (children) ortak veri ve fonksiyonları sağlayan AppProvider bileşenini dışa aktarıyor.
  const [user, setUser] = useState<User | null>(null);
  // Giriş yapmış kullanıcı bilgisini tutuyor; başlangıçta oturum açılmadığı için
  const [initializing, setInitializing] = useState<boolean>(true);
  // Uygulama açılışında Firebase oturum kontrolünün devam edip etmediğini tutuyor;
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  // Kullanıcının izleme listesindeki öğeleri dizi olarak tutuyor; başta boş dizi
  const [loadingWatchlist, setLoadingWatchlist] = useState<boolean>(false);
  // İzleme listesi veritabanından yüklenirken yüklenme durumunu tutuyor
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  // Seçili tema modunu ('dark' veya 'light') tutuyor;

  const colors = themeMode === 'dark' ? DARK_COLORS : LIGHT_COLORS;
  // Aktif themeMode değerine göre koyu veya açık renk setini seçip colors değişkenine atıyor.
  const toggleTheme = useCallback(() => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);
// Tema koyuysa açık temaya, açıksa koyu temaya çeviren fonksiyonu tanımlıyor.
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
// Kullanıcı oturumu (user?.uid) varsa veritabanından güncel izleme listesini çekip watchlist durumuna yazıyor; kullanıcı yoksa listeyi boşaltıyor ve işlem bitince yüklenme durumunu kapatıyor.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setInitializing(false);
    });

    return unsubscribe;
  }, []);
  // Bileşen ilk yüklendiğinde Firebase oturum dinleyicisini başlatıyor; kullanıcı bilgisi gelince userı güncelliyor, initializingi false yapıyor ve bileşen kalktığında dinleyiciyi temizliyor (unsubscribe).

  useEffect(() => {
    if (user?.uid) {
      void refreshWatchlist();
    } else {
      setWatchlist([]);
    }
  }, [user?.uid, refreshWatchlist]);
// Kullanıcı kimliği (user?.uid) değiştiğinde izleme listesini otomatik yeniliyor; oturum kapanmışsa veya kullanıcı yoksa listeyi sıfırlıyor.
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
  // Seçilen film veya diziyi giriş yapmış kullanıcının listesine ekliyor ve ardından güncel listeyi çekiyor; oturum yoksa hata fırlatıyor.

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
  // Seçilen içeriğin izlendi/izlenmedi durumunu veritabanında değiştirip watchlist içindeki ilgili kaydı anlık olarak güncelliyor.

  const removeItem = useCallback(async (itemId: string) => {
    await removeFromWatchlist(itemId);
    setWatchlist((prev) => prev.filter((entry) => entry.id !== itemId));
  }, []);
// Verilen itemIdye sahip kaydı veritabanından silip watchlist dizisinden çıkarıyor.
  return (
    <AppContext.Provider
      value={{
        user,
        initializing,
        watchlist,
        loadingWatchlist,
        themeMode,
        colors,
        toggleTheme,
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
// Oluşturulan tüm kullanıcı, tema ve izleme listesi veri/fonksiyonlarını value içinde alt bileşenlere (children) açıyor.
export function useAppContext(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext, AppProvider içinde kullanılmalıdır.');
  }
  return context;
}
// Diğer ekran ve bileşenlerin context verilerine tek çağrıyla erişmesini sağlıyor;