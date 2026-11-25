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
import { auth } from '../services/firebase';
import { addToWatchlist } from '../services/watchList';
import { RootStackParamList } from '../types';
import { getPosterUrl } from '../services/tmdb';
import { COLORS, SPACING } from '../constants/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

const SUCCESS_COLOR = '#22C55E';

export default function DetailScreen({ route }: Props): React.JSX.Element {
  const { item } = route.params;
  const [adding, setAdding] = useState<boolean>(false);
  const [added, setAdded] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const posterUri = getPosterUrl(item.poster_path ?? null);
  const title = item.title ?? item.name ?? 'İsimsiz İçerik';
  const releaseDate = item.release_date ?? item.first_air_date ?? 'Tarih bilgisi yok';
  const mediaLabel = item.media_type === 'tv' ? 'Dizi' : 'Film';
  const rating =
    typeof item.vote_average === 'number' ? item.vote_average.toFixed(1) : 'N/A';

  const handleAddToWatchlist = async (): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert('Oturum Gerekli', 'İzleme listesine eklemek için önce giriş yapmalısınız.');
      return;
    }

    setAdding(true);
    setStatusMessage(null);
    try {
      await addToWatchlist(item, currentUser.uid);
      setAdded(true);
      const feedback = `"${title}" izleme listene eklendi.`;
      setStatusMessage(feedback);
      Alert.alert('Eklendi', feedback);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'İzleme listesine eklenirken hata oluştu.';
      setStatusMessage(message);
      Alert.alert('Hata', message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {posterUri ? (
        <Image source={{ uri: posterUri }} style={styles.poster} resizeMode="cover" />
      ) : (
        <View style={styles.posterPlaceholder}>
          <Text style={styles.placeholderText}>Afiş Bulunamadı</Text>
        </View>
      )}

      <View style={styles.metaRow}>
        <Text style={styles.badge}>{mediaLabel}</Text>
        <Text style={styles.ratingText}>★ {rating}</Text>
        <Text style={styles.dateText}>{releaseDate}</Text>
      </View>

      <Text style={styles.title}>{title}</Text>

      <TouchableOpacity
        style={[
          styles.watchlistButton,
          added && styles.addedButton,
          adding && styles.disabledButton,
        ]}
        onPress={() => void handleAddToWatchlist()}
        disabled={adding}
        activeOpacity={0.85}
      >
        {adding ? (
          <ActivityIndicator size="small" color={COLORS.text} />
        ) : (
          <Text style={styles.watchlistButtonText}>
            {added ? 'İzleme Listesinde ✓' : '+ İzleme Listesine Ekle'}
          </Text>
        )}
      </TouchableOpacity>

      {statusMessage ? (
        <View style={styles.statusBox}>
          <Text style={styles.statusText}>{statusMessage}</Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Özet</Text>
        <Text style={styles.overview}>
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
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.lg * 2,
  },
  poster: {
    width: '100%',
    height: 360,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    marginBottom: SPACING.md,
  },
  posterPlaceholder: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  placeholderText: {
    color: COLORS.textGray,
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
    backgroundColor: COLORS.primary,
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  ratingText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  dateText: {
    color: COLORS.textGray,
    fontSize: 13,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  watchlistButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    minHeight: 44,
  },
  addedButton: {
    backgroundColor: SUCCESS_COLOR,
  },
  disabledButton: {
    opacity: 0.65,
  },
  watchlistButtonText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  statusBox: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: SUCCESS_COLOR,
  },
  statusText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '500',
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: SPACING.md,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  overview: {
    color: COLORS.textGray,
    fontSize: 15,
    lineHeight: 22,
  },
});