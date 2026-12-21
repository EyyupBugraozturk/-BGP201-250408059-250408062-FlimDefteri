import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { signOut } from 'firebase/auth';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MediaCard from '../components/MediaCard';
import { useAppContext } from '../context/AppContext';
import { auth } from '../services/firebase';
import { fetchTrendingMedia, searchMedia } from '../services/tmdb';
import { MainTabParamList, MediaItem, RootStackParamList } from '../types';
import { FONT_SIZE, SPACING } from '../constants/theme';
import SearchFilterBar, { CategoryFilter } from '../components/SearchFilterBar';
import HomeTopBar from '../components/HomeTopBar';

export default function HomeScreen(): React.JSX.Element {
  type HomeNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<MainTabParamList, 'Home'>,
    NativeStackNavigationProp<RootStackParamList>
  >;

  const navigation = useNavigation<HomeNavigationProp>();
  const { user, watchlist, addItem, colors } = useAppContext();

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [addingId, setAddingId] = useState<number | null>(null);

  const watchedCount = watchlist.filter((entry) => entry.watched).length;

  const loadTrending = useCallback(async (selectedCategory: CategoryFilter): Promise<void> => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const results = await fetchTrendingMedia(selectedCategory);
      setItems(results);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Trend içerikler yüklenirken bir hata oluştu.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefresh = useCallback(async (): Promise<void> => {
    setRefreshing(true);
    setErrorMessage(null);
    try {
      const results = searchQuery.trim()
        ? await searchMedia(searchQuery.trim())
        : await fetchTrendingMedia(category);
      setItems(results);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'İçerikler yenilenirken bir hata oluştu.';
      setErrorMessage(message);
    } finally {
      setRefreshing(false);
    }
  }, [category, searchQuery]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      void loadTrending(category);
    }
  }, [category, searchQuery, loadTrending]);

  const handleSearch = async (): Promise<void> => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      void loadTrending(category);
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const results = await searchMedia(trimmed);
      setItems(results);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Arama sırasında bir hata oluştu.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = (): void => {
    setSearchQuery('');
  };

  const handleAddWatchlist = async (media: MediaItem): Promise<void> => {
    if (!user) {
      Alert.alert('Oturum Gerekli', 'İzleme listesine eklemek için önce giriş yapmalısınız.');
      return;
    }

    setAddingId(media.id);
    try {
      await addItem(media);
      const title = media.title ?? media.name ?? 'İçerik';
      Alert.alert('Eklendi', `"${title}" izleme listene kaydedildi.`);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'İzleme listesine eklenirken hata oluştu.';
      Alert.alert('Hata', message);
    } finally {
      setAddingId(null);
    }
  };

  const handleOpenDetail = (media: MediaItem): void => {
    navigation.navigate('Detail', { item: media });
  };

  const handleLogout = async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch {
      Alert.alert('Hata', 'Çıkış yapılırken bir sorun oluştu.');
    }
  };

  const renderMediaCard = ({ item }: { item: MediaItem }): React.JSX.Element => (
    <MediaCard
      item={item}
      isAdded={watchlist.some((entry) => entry.mediaId === item.id)}
      isAdding={addingId === item.id}
      onPressDetail={handleOpenDetail}
      onPressAddWatchlist={(media) => void handleAddWatchlist(media)}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <HomeTopBar
        watchlistCount={watchlist.length}
        onPressWatchlist={() => navigation.navigate('Watchlist')}
        onPressLogout={() => void handleLogout()}
      />

      <View style={styles.quickNavRow}>
        <TouchableOpacity
          style={[
            styles.quickNavButton,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => navigation.navigate('Categories')}
          activeOpacity={0.8}
        >
          <Text style={[styles.quickNavText, { color: colors.text }]}>
            Türlere Göre Keşfet
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quickNavButton,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => navigation.navigate('Watched')}
          activeOpacity={0.8}
        >
          <Text style={[styles.quickNavText, { color: colors.text }]}>
            İzlenenler ({watchedCount})
          </Text>
        </TouchableOpacity>
      </View>

      <SearchFilterBar
        searchQuery={searchQuery}
        category={category}
        onChangeSearch={setSearchQuery}
        onClearSearch={handleClearSearch}
        onSubmitSearch={() => void handleSearch()}
        onSelectCategory={setCategory}
      />

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.textGray }]}>
            İçerikler yükleniyor...
          </Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.centerBox}>
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {errorMessage}
          </Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={() =>
              searchQuery.trim() ? void handleSearch() : void loadTrending(category)
            }
          >
            <Text style={[styles.retryButtonText, { color: colors.text }]}>
              Tekrar Dene
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMediaCard}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void handleRefresh()}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={[styles.infoText, { color: colors.textGray }]}>
                Gösterilecek içerik bulunamadı.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: SPACING.lg,
  },
  quickNavRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.xs,
  },
  quickNavButton: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 9,
    alignItems: 'center',
  },
  quickNavText: {
    fontSize: FONT_SIZE.sm + 1,
    fontWeight: '600',
  },
  listContent: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  infoText: {
    fontSize: FONT_SIZE.sm + 2,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  errorText: {
    fontSize: FONT_SIZE.sm + 2,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: FONT_SIZE.sm + 2,
    fontWeight: '600',
  },
});