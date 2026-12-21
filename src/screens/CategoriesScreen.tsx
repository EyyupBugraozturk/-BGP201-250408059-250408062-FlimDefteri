import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { fetchMediaByGenre, getPosterUrl } from '../services/tmdb';
import { MediaItem, RootStackParamList } from '../types';
import { SPACING } from '../constants/theme';

interface GenreOption {
  id: number;
  label: string;
}

const MOVIE_GENRES: GenreOption[] = [
  { id: 28, label: 'Aksiyon' },
  { id: 35, label: 'Komedi' },
  { id: 18, label: 'Dram' },
  { id: 27, label: 'Korku' },
  { id: 878, label: 'Bilim Kurgu' },
];

const TV_GENRES: GenreOption[] = [
  { id: 10759, label: 'Aksiyon & Macera' },
  { id: 35, label: 'Komedi' },
  { id: 18, label: 'Dram' },
  { id: 9648, label: 'Gizem' },
  { id: 10765, label: 'Bilim Kurgu & Fantastik' },
];

export default function CategoriesScreen(): React.JSX.Element {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors } = useAppContext();

  const [mediaType, setMediaType] = useState<'movie' | 'tv'>('movie');
  const genres = mediaType === 'movie' ? MOVIE_GENRES : TV_GENRES;
  const [selectedGenreId, setSelectedGenreId] = useState<number>(
    MOVIE_GENRES[0].id
  );
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelectMediaType = (type: 'movie' | 'tv'): void => {
    setMediaType(type);
    const nextGenres = type === 'movie' ? MOVIE_GENRES : TV_GENRES;
    setSelectedGenreId(nextGenres[0].id);
  };

  const loadByGenre = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await fetchMediaByGenre(mediaType, selectedGenreId);
      setItems(results);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'İçerikler yüklenirken hata oluştu.'
      );
    } finally {
      setLoading(false);
    }
  }, [mediaType, selectedGenreId]);

  useEffect(() => {
    void loadByGenre();
  }, [loadByGenre]);

  const renderItem = ({ item }: { item: MediaItem }): React.JSX.Element => {
    const posterUrl = getPosterUrl(item.poster_path);
    const title = item.title || item.name || 'İsimsiz İçerik';
    const year = (item.release_date || item.first_air_date || '').slice(0, 4);

    return (
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={() =>
          navigation.navigate('Detail', {
            item: { ...item, media_type: item.media_type ?? mediaType },
          })
        }
        activeOpacity={0.8}
      >
        {posterUrl ? (
          <Image
            source={{ uri: posterUrl }}
            style={styles.poster}
            resizeMode="cover"
          />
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

        <View style={styles.cardInfo}>
          <Text
            style={[styles.cardTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {title}
          </Text>
          <Text style={[styles.cardMeta, { color: colors.textGray }]}>
            {year || 'Tarih yok'} • ⭐ {item.vote_average.toFixed(1)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.typeRow}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            {
              backgroundColor:
                mediaType === 'movie' ? colors.primary : colors.card,
              borderColor: colors.border,
            },
          ]}
          onPress={() => handleSelectMediaType('movie')}
        >
          <Text
            style={[
              styles.typeText,
              {
                color: mediaType === 'movie' ? '#ffffff' : colors.text,
              },
            ]}
          >
            Filmler
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.typeButton,
            {
              backgroundColor: mediaType === 'tv' ? colors.primary : colors.card,
              borderColor: colors.border,
            },
          ]}
          onPress={() => handleSelectMediaType('tv')}
        >
          <Text
            style={[
              styles.typeText,
              {
                color: mediaType === 'tv' ? '#ffffff' : colors.text,
              },
            ]}
          >
            Diziler
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.genreWrapper}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={genres}
          keyExtractor={(g) => String(g.id)}
          style={styles.genreList}
          contentContainerStyle={styles.genreContent}
          renderItem={({ item: genre }) => {
            const active = genre.id === selectedGenreId;
            return (
              <TouchableOpacity
                style={[
                  styles.genreChip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedGenreId(genre.id)}
              >
                <Text
                  style={[
                    styles.genreText,
                    { color: active ? '#ffffff' : colors.text },
                  ]}
                >
                  {genre.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={styles.centerBox}>
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {error}
          </Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={() => void loadByGenre()}
          >
            <Text style={styles.retryText}>Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => `${mediaType}-${item.id}`}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.gridContent}
          renderItem={renderItem}
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={[styles.emptyText, { color: colors.textGray }]}>
                Bu türde içerik bulunamadı.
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
    paddingTop: SPACING.md,
  },
  typeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  typeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  genreWrapper: {
    minHeight: 48,
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  genreList: {
    flexGrow: 0,
  },
  genreContent: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    gap: SPACING.sm,
    alignItems: 'center',
  },
  genreChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  genreText: {
    fontSize: 13,
    fontWeight: '600',
  },
  gridContent: {
    padding: SPACING.md,
    paddingTop: SPACING.sm,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  card: {
    width: '48%',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  poster: {
    width: '100%',
    height: 210,
  },
  posterPlaceholder: {
    width: '100%',
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 12,
  },
  cardInfo: {
    padding: SPACING.sm,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  cardMeta: {
    fontSize: 12,
    marginTop: 4,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});