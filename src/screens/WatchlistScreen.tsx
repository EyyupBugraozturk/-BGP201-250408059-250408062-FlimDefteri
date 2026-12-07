import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAppContext } from '../context/AppContext';
import { WatchlistItem } from '../types';
import { SPACING } from '../constants/theme';
import WatchlistCard from '../components/WatchlistCard';

interface WatchlistSection {
  title: string;
  data: WatchlistItem[];
}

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
    colors,
  } = useAppContext();

  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [groupedView, setGroupedView] = useState<boolean>(true);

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
          error instanceof Error
            ? error.message
            : 'İzleme listesi yüklenirken bir hata oluştu.';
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
        error instanceof Error
          ? error.message
          : 'İzlenme durumu güncellenemedi.';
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

  const sections = useMemo<WatchlistSection[]>(() => {
    const unwatched = items.filter((entry) => !entry.watched);
    const watched = items.filter((entry) => entry.watched);
    const result: WatchlistSection[] = [];

    if (unwatched.length > 0) {
      result.push({ title: 'İzlenecekler', data: unwatched });
    }
    if (watched.length > 0) {
      result.push({ title: 'İzlenenler', data: watched });
    }
    return result;
  }, [items]);

  const renderCardItem = ({
    item,
  }: {
    item: WatchlistItem;
  }): React.JSX.Element => (
    <WatchlistCard
      item={item}
      yearLabel={extractYear(item)}
      isUpdating={busyId === item.id}
      onToggleWatched={(target) => void handleToggleWatched(target)}
      onRemove={(target) => void handleDelete(target)}
    />
  );

  const renderSectionHeader = ({
    section,
  }: {
    section: WatchlistSection;
  }): React.JSX.Element => (
    <View
      style={[
        styles.sectionHeader,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        {section.title}
      </Text>
      <Text style={[styles.sectionCount, { color: colors.primary }]}>
        {section.data.length}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.primary }]}>
              İzleme Listem
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textGray }]}>
              {items.length} kayıt • {items.filter((x) => x.watched).length}{' '}
              izlendi
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[
                styles.modeButton,
                {
                  backgroundColor: groupedView ? colors.primary : colors.card,
                  borderColor: groupedView ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setGroupedView((prev) => !prev)}
            >
              <Text
                style={[
                  styles.modeButtonText,
                  { color: groupedView ? '#ffffff' : colors.text },
                ]}
              >
                {groupedView ? 'Gruplu' : 'Liste'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.refreshButton,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={() => void loadWatchlist(true)}
              disabled={refreshing || loading}
            >
              <Text style={[styles.refreshButtonText, { color: colors.text }]}>
                {refreshing ? 'Yenileniyor...' : 'Yenile'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.infoText, { color: colors.textGray }]}>
            Listen yükleniyor...
          </Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.centerBox}>
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {errorMessage}
          </Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={() => void loadWatchlist(false)}
          >
            <Text style={[styles.retryButtonText, { color: colors.text }]}>
              Tekrar Dene
            </Text>
          </TouchableOpacity>
        </View>
      ) : groupedView ? (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderCardItem}
          renderSectionHeader={renderSectionHeader}
          SectionSeparatorComponent={() => <View style={styles.sectionGap} />}
          ItemSeparatorComponent={() => <View style={styles.itemGap} />}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadWatchlist(true)}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={[styles.infoText, { color: colors.textGray }]}>
                İzleme listen henüz boş. Ana sayfadaki içeriklerden
                ekleyebilirsin.
              </Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderCardItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadWatchlist(true)}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={[styles.infoText, { color: colors.textGray }]}>
                İzleme listen henüz boş. Ana sayfadaki içeriklerden
                ekleyebilirsin.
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
  header: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  modeButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  modeButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  refreshButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  refreshButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionGap: {
    height: SPACING.md,
  },
  itemGap: {
    height: SPACING.md,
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
    fontSize: 14,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
