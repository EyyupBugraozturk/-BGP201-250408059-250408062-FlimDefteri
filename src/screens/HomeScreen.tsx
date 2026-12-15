import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { signOut } from 'firebase/auth';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { auth } from '../services/firebase';
import { fetchTrendingMedia, getPosterUrl, searchMedia } from '../services/tmdb';
import { addToWatchlist } from '../services/watchList';
import { MainTabParamList, MediaItem, RootStackParamList } from '../types';
import { COLORS, SPACING } from '../constants/theme';

type CategoryFilter = 'all' | 'movie' | 'tv';

const BORDER_COLOR = '#2A2A2A';
const SUCCESS_COLOR = '#22C55E';

export default function HomeScreen(): React.JSX.Element {
  type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const navigation = useNavigation<HomeNavigationProp>();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<number[]>([]);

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
    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert('Oturum Gerekli', 'İzleme listesine eklemek için önce giriş yapmalısınız.');
      return;
    }

    setAddingId(media.id);
    try {
      await addToWatchlist(media, currentUser.uid);
      setAddedIds((prev) => (prev.includes(media.id) ? prev : [...prev, media.id]));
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

  const renderMediaCard = ({ item }: { item: MediaItem }): React.JSX.Element => {
    const title = item.title ?? item.name ?? 'İsimsiz İçerik';
    const releaseDate = item.release_date ?? item.first_air_date ?? 'Tarih yok';
    const year = releaseDate.length >= 4 ? releaseDate.slice(0, 4) : releaseDate;
    const posterUri = getPosterUrl(item.poster_path);
    const isAdding = addingId === item.id;
    const isAdded = addedIds.includes(item.id);

    return (
      <View style={styles.card}>
        <TouchableOpacity
          onPress={() => handleOpenDetail(item)}
          activeOpacity={0.85}
        >
          {posterUri ? (
            <Image source={{ uri: posterUri }} style={styles.poster} resizeMode="cover" />
          ) : (
            <View style={[styles.poster, styles.posterPlaceholder]}>
              <Text style={styles.placeholderText}>Afiş Yok</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.cardContent}>
          <TouchableOpacity
            style={styles.cardInfoPressable}
            onPress={() => handleOpenDetail(item)}
            activeOpacity={0.75}
          >
            <Text style={styles.cardTitle} numberOfLines={2}>
              {title}
            </Text>
            <Text style={styles.cardMeta}>
              {item.media_type === 'tv' ? 'Dizi' : 'Film'} • {year} • ⭐{' '}
              {item.vote_average ? item.vote_average.toFixed(1) : '0.0'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.addButton,
              isAdded && styles.addedButton,
              isAdding && styles.disabledButton,
            ]}
            onPress={() => void handleAddWatchlist(item)}
            disabled={isAdding}
            activeOpacity={0.85}
          >
            {isAdding ? (
              <ActivityIndicator size="small" color={COLORS.text} />
            ) : (
              <Text style={styles.addButtonText}>
                {isAdded ? 'Listede ✓' : '+ İzleme Listesine Ekle'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.headerTitle}>FlimDefteri</Text>
          <Text style={styles.headerSubtitle}>Trend içerikleri keşfet ve listene ekle</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.watchlistButton}
            onPress={() => navigation.navigate('WatchList')}
          >
            <Text style={styles.watchlistText}>Listem</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={() => void handleLogout()}>
            <Text style={styles.logoutText}>Çıkış</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Film veya dizi ara..."
          placeholderTextColor={COLORS.textGray}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={() => void handleSearch()}
          returnKeyType="search"
        />
        {searchQuery.length > 0 ? (
          <TouchableOpacity style={styles.clearButton} onPress={handleClearSearch}>
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity style={styles.searchButton} onPress={() => void handleSearch()}>
          <Text style={styles.searchButtonText}>Ara</Text>
        </TouchableOpacity>
      </View>

      {!searchQuery.trim() ? (
        <View style={styles.filterRow}>
          {(
            [
              { key: 'all', label: 'Tümü' },
              { key: 'movie', label: 'Filmler' },
              { key: 'tv', label: 'Diziler' },
            ] as const
          ).map((tab) => {
            const active = category === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setCategory(tab.key)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.infoText}>İçerikler yükleniyor...</Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() =>
              searchQuery.trim() ? void handleSearch() : void loadTrending(category)
            }
          >
            <Text style={styles.retryButtonText}>Tekrar Dene</Text>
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
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.infoText}>Gösterilecek içerik bulunamadı.</Text>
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
    backgroundColor: COLORS.background,
    paddingTop: SPACING.lg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.primary,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.textGray,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  watchlistButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 2,
    borderRadius: 8,
  },
  watchlistText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: 8,
  },
  logoutText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    borderRadius: 10,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    color: COLORS.text,
    fontSize: 14,
  },
  clearButton: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    borderRadius: 10,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.sm,
  },
  clearButtonText: {
    color: COLORS.textGray,
    fontSize: 14,
    fontWeight: '600',
  },
  searchButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 1,
  },
  searchButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  filterChip: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    borderRadius: 20,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    color: COLORS.textGray,
    fontSize: 13,
    fontWeight: '500',
  },
  filterTextActive: {
    color: COLORS.text,
    fontWeight: '600',
  },
  listContent: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    overflow: 'hidden',
  },
  poster: {
    width: 96,
    height: 140,
  },
  posterPlaceholder: {
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: COLORS.textGray,
    fontSize: 12,
  },
  cardContent: {
    flex: 1,
    padding: SPACING.sm + 2,
    justifyContent: 'space-between',
  },
  cardInfoPressable: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardMeta: {
    fontSize: 12,
    color: COLORS.textGray,
    marginTop: 4,
  },
  addButton: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: SPACING.xs + 4,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 36,
  },
  addedButton: {
    backgroundColor: SUCCESS_COLOR,
  },
  disabledButton: {
    opacity: 0.65,
  },
  addButtonText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  infoText: {
    color: COLORS.textGray,
    fontSize: 14,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  retryButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
});
