import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import { getPosterUrl } from '../services/tmdb';
import { WatchlistItem } from '../types';
import { COLORS, SPACING } from '../constants/theme';

const BORDER_COLOR = '#2A2A2A';
const SUCCESS_COLOR = '#22C55E';
const DANGER_COLOR = '#EF4444';

function extractYear(item: WatchlistItem): string {
  const record = item as unknown as Record<string, unknown>;
  const candidate =
    typeof record.releaseDate === 'string'
      ? record.releaseDate
      : typeof record.release_date === 'string'
        ? record.release_date
        : typeof record.first_air_date === 'string'
          ? record.first_air_date
          : '';

  return candidate.length >= 4 ? candidate.slice(0, 4) : 'Tarih yok';
}

export default function WatchlistScreen(): React.JSX.Element {
  const {
    watchlist: items,
    loadingWatchlist: loading,
    refreshWatchlist,
    toggleWatched,
    removeItem,
  } = useAppContext();

  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadWatchlist = useCallback(
    async (isPullToRefresh = false): Promise<void> => {
      if (isPullToRefresh) {
        setRefreshing(true);
      }
      setErrorMessage(null);

      try {
        await refreshWatchlist(!isPullToRefresh);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'İzleme listesi yüklenirken bir hata oluştu.';
        setErrorMessage(message);
      } finally {
        setRefreshing(false);
      }
    },
    [refreshWatchlist]
  );

  useEffect(() => {
    void loadWatchlist(false);
  }, [loadWatchlist]);

  const handleToggleWatched = async (item: WatchlistItem): Promise<void> => {
    setBusyId(item.id);
    try {
      await toggleWatched(item);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'İzlenme durumu güncellenemedi.';
      Alert.alert('Hata', message);
    } finally {
      setBusyId(null);
    }
  };

  const executeDelete = async (item: WatchlistItem): Promise<void> => {
    setBusyId(item.id);
    try {
      await removeItem(item.id);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Kayıt silinirken bir hata oluştu.';
      Alert.alert('Hata', message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = (item: WatchlistItem): void => {
    const confirmMessage = `"${item.title}" içeriğini izleme listenden silmek istiyor musun?`;

    if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
      const approved = window.confirm(confirmMessage);
      if (approved) {
        void executeDelete(item);
      }
      return;
    }

    Alert.alert('Kaydı Sil', confirmMessage, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          void executeDelete(item);
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: WatchlistItem }): React.JSX.Element => {
    const posterUri = getPosterUrl(item.posterPath);
    const year = extractYear(item);
    const isBusy = busyId === item.id;

    return (
      <View style={styles.card}>
        {posterUri ? (
          <Image source={{ uri: posterUri }} style={styles.poster} resizeMode="cover" />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Text style={styles.placeholderText}>Afiş Yok</Text>
          </View>
        )}

        <View style={styles.cardContent}>
          <View>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.cardMeta}>
              {item.mediaType === 'tv' ? 'Dizi' : 'Film'} • {year} • ⭐{' '}
              {item.voteAverage ? item.voteAverage.toFixed(1) : '0.0'}
            </Text>
            <Text style={[styles.statusBadge, item.watched && styles.watchedBadge]}>
              {item.watched ? '✓ İzlendi' : '○ İzlenmedi'}
            </Text>
          </View>

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                item.watched && styles.unwatchButton,
                isBusy && styles.disabledButton,
              ]}
              onPress={() => void handleToggleWatched(item)}
              disabled={isBusy}
              activeOpacity={0.85}
            >
              {isBusy ? (
                <ActivityIndicator size="small" color={COLORS.text} />
              ) : (
                <Text style={styles.actionText}>
                  {item.watched ? 'İzlenmedi Yap' : 'İzlendi İşaretle'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.deleteButton, isBusy && styles.disabledButton]}
              onPress={() => handleDelete(item)}
              disabled={isBusy}
              activeOpacity={0.85}
            >
              <Text style={styles.actionText}>Sil</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
     <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>İzleme Listem</Text>
            <Text style={styles.headerSubtitle}>
              {items.length} kayıt • {items.filter((x) => x.watched).length} izlendi
            </Text>
          </View>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => void loadWatchlist(true)}
            disabled={refreshing || loading}
          >
            <Text style={styles.refreshButtonText}>
              {refreshing ? 'Yenileniyor...' : 'Yenile'}
            </Text>
          </TouchableOpacity>
        </View>
      </View> 

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.infoText}>Listen yükleniyor...</Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => void loadWatchlist(false)}>
            <Text style={styles.retryButtonText}>Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadWatchlist(true)}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.infoText}>
                İzleme listen henüz boş. Ana sayfadaki içeriklerden ekleyebilirsin.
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
    backgroundColor: COLORS.background,
    paddingTop: SPACING.lg,
  },
  header: {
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  refreshButton: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  refreshButtonText: {
    color: COLORS.text,
    fontSize: 13,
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
    width: 92,
    height: 136,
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
  statusBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textGray,
    marginTop: 6,
  },
  watchedBadge: {
    color: SUCCESS_COLOR,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  toggleButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: SPACING.xs + 3,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 34,
  },
  unwatchButton: {
    backgroundColor: '#374151',
  },
  deleteButton: {
    backgroundColor: DANGER_COLOR,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 34,
  },
  disabledButton: {
    opacity: 0.65,
  },
  actionText: {
    color: COLORS.text,
    fontSize: 12,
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
    color: DANGER_COLOR,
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