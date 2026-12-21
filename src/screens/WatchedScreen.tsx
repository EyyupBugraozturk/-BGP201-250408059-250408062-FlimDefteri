import React, { useMemo } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppContext } from '../context/AppContext';
import { getPosterUrl } from '../services/tmdb';
import { MediaItem, RootStackParamList, WatchlistItem } from '../types';
import { SPACING } from '../constants/theme';

export default function WatchedScreen(): React.JSX.Element {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { watchlist, toggleWatched, colors } = useAppContext();

  const watchedItems = useMemo(
    () => watchlist.filter((item) => item.watched),
    [watchlist]
  );

  const averageRating = useMemo(() => {
    if (watchedItems.length === 0) {
      return '0.0';
    }
    const sum = watchedItems.reduce((acc, item) => acc + item.voteAverage, 0);
    return (sum / watchedItems.length).toFixed(1);
  }, [watchedItems]);

  const openDetail = (item: WatchlistItem): void => {
    const mediaPayload: MediaItem = {
      id: item.mediaId || item.tmdbId || Number(item.id),
      title: item.mediaType === 'movie' ? item.title : undefined,
      name: item.mediaType === 'tv' ? item.title : undefined,
      overview: '',
      poster_path: item.posterPath,
      vote_average: item.voteAverage,
      release_date: item.releaseDate,
      first_air_date: item.releaseDate,
      media_type: item.mediaType,
    };
    navigation.navigate('Detail', { item: mediaPayload });
  };

  const renderItem = ({ item }: { item: WatchlistItem }): React.JSX.Element => {
    const posterUrl = getPosterUrl(item.posterPath);

    return (
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={() => openDetail(item)}
        activeOpacity={0.8}
      >
        {posterUrl ? (
          <Image source={{ uri: posterUrl }} style={styles.poster} />
        ) : (
          <View
            style={[
              styles.posterPlaceholder,
              { backgroundColor: colors.background },
            ]}
          >
            <Text style={[styles.placeholderText, { color: colors.textGray }]}>
              Afiş Yok
            </Text>
          </View>
        )}

        <View style={styles.cardBody}>
          <Text
            style={[styles.cardTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <Text style={[styles.cardMeta, { color: colors.textGray }]}>
            {item.mediaType === 'movie' ? 'Film' : 'Dizi'} • ⭐{' '}
            {item.voteAverage.toFixed(1)}
          </Text>

          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
            onPress={() => void toggleWatched(item)}
          >
            <Text style={[styles.actionText, { color: colors.text }]}>
              İzlenmedi Olarak İşaretle
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.summaryCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: colors.primary }]}>
            {watchedItems.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textGray }]}>
            İzlenen
          </Text>
        </View>

        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {watchlist.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textGray }]}>
            Toplam Liste
          </Text>
        </View>

        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: colors.success }]}>
            {averageRating}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textGray }]}>
            Ort. Puan
          </Text>
        </View>
      </View>

      <FlatList
        data={watchedItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyText, { color: colors.textGray }]}>
              Henüz izlendi olarak işaretlenmiş bir içerik yok.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: SPACING.md,
    marginBottom: SPACING.md,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  listContent: {
    paddingBottom: SPACING.lg,
  },
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  poster: {
    width: 84,
    height: 120,
  },
  posterPlaceholder: {
    width: 84,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 11,
  },
  cardBody: {
    flex: 1,
    padding: SPACING.sm,
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardMeta: {
    fontSize: 12,
    marginTop: 4,
  },
  actionButton: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: SPACING.sm,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyBox: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});