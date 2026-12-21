import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppContext } from '../context/AppContext';
import { RootStackParamList } from '../types';
import { getPosterUrl } from '../services/tmdb';
import { SPACING } from '../constants/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

export default function DetailScreen({ route }: Props): React.JSX.Element {
  const { item } = route.params;
  const { user, watchlist, addItem, colors } = useAppContext();

  const [adding, setAdding] = useState<boolean>(false);
  const [added, setAdded] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isInWatchlist =
    added || watchlist.some((entry) => entry.mediaId === item.id);

  const posterUri = getPosterUrl(item.poster_path ?? null);
  const title = item.title ?? item.name ?? 'İsimsiz İçerik';
  const releaseDate =
    item.release_date ?? item.first_air_date ?? 'Tarih bilgisi yok';
  const mediaLabel = item.media_type === 'tv' ? 'Dizi' : 'Film';
  const rating =
    typeof item.vote_average === 'number'
      ? item.vote_average.toFixed(1)
      : 'N/A';

  const handleAddToWatchlist = async (): Promise<void> => {
    if (!user) {
      Alert.alert(
        'Oturum Gerekli',
        'İzleme listesine eklemek için önce giriş yapmalısınız.'
      );
      return;
    }

    setAdding(true);
    setStatusMessage(null);
    try {
      await addItem(item);
      setAdded(true);
      const feedback = `"${title}" izleme listene eklendi.`;
      setStatusMessage(feedback);
      Alert.alert('Eklendi', feedback);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'İzleme listesine eklenirken hata oluştu.';
      setStatusMessage(message);
      Alert.alert('Hata', message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {posterUri ? (
        <Image
          source={{ uri: posterUri }}
          style={[styles.poster, { backgroundColor: colors.card }]}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.posterPlaceholder,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.placeholderText, { color: colors.textGray }]}>
            Afiş Bulunamadı
          </Text>
        </View>
      )}

      <View style={styles.metaRow}>
        <Text
          style={[
            styles.badge,
            { backgroundColor: colors.primary, color: colors.text },
          ]}
        >
          {mediaLabel}
        </Text>
        <Text style={[styles.ratingText, { color: colors.text }]}>
          ★ {rating}
        </Text>
        <Text style={[styles.dateText, { color: colors.textGray }]}>
          {releaseDate}
        </Text>
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

      <TouchableOpacity
        style={[
          styles.watchlistButton,
          { backgroundColor: colors.primary },
          isInWatchlist && { backgroundColor: colors.success },
          adding && styles.disabledButton,
        ]}
        onPress={() => void handleAddToWatchlist()}
        disabled={adding}
        activeOpacity={0.85}
      >
        {adding ? (
          <ActivityIndicator size="small" color={colors.text} />
        ) : (
          <Text style={[styles.watchlistButtonText, { color: colors.text }]}>
            {isInWatchlist
              ? 'İzleme Listesinde ✓'
              : '+ İzleme Listesine Ekle'}
          </Text>
        )}
      </TouchableOpacity>

      {statusMessage ? (
        <View
          style={[
            styles.statusBox,
            {
              backgroundColor: colors.card,
              borderLeftColor: colors.success,
            },
          ]}
        >
          <Text style={[styles.statusText, { color: colors.text }]}>
            {statusMessage}
          </Text>
        </View>
      ) : null}

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Özet</Text>
        <Text style={[styles.overview, { color: colors.textGray }]}>
          {item.overview && item.overview.trim().length > 0
            ? item.overview
            : 'Bu içerik için Türkçe özet bilgisi bulunmuyor.'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.lg * 2,
  },
  poster: {
    width: '100%',
    height: 360,
    borderRadius: 12,
    marginBottom: SPACING.md,
  },
  posterPlaceholder: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  placeholderText: {
    fontSize: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
    flexWrap: 'wrap',
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 13,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  watchlistButton: {
    borderRadius: 10,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    minHeight: 44,
  },
  disabledButton: {
    opacity: 0.65,
  },
  watchlistButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusBox: {
    borderRadius: 10,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    borderLeftWidth: 3,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: SPACING.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  overview: {
    fontSize: 15,
    lineHeight: 22,
  },
});