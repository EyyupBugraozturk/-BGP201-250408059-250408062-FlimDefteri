import React, { useState } from 'react';
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { signOut } from 'firebase/auth';
import { useAppContext } from '../context/AppContext';
import { auth } from '../services/firebase';
import { SPACING } from '../constants/theme';

export default function ProfileScreen(): React.JSX.Element {
  const { user, watchlist, themeMode, colors, toggleTheme } = useAppContext();
  const [signingOut, setSigningOut] = useState<boolean>(false);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  async function handlePickFromGallery(): Promise<void> {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Galeri İzni Gerekli',
        'Profil fotoğrafı seçmek için galeri izni vermelisin. İstersen cihaz ayarlarından izni açabilirsin.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setAvatarUri(result.assets[0].uri);
    }
  }

  async function handleTakePhoto(): Promise<void> {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Kamera İzni Gerekli',
        'Fotoğraf çekmek için kamera izni vermelisin. İstersen cihaz ayarlarından izni açabilirsin.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets.length > 0) {
      setAvatarUri(result.assets[0].uri);
    }
  }

  function handleSelectAvatar(): void {
    Alert.alert('Profil Fotoğrafı', 'Bir kaynak seç:', [
      { text: 'Galeriden Seç', onPress: () => void handlePickFromGallery() },
      { text: 'Kamera ile Çek', onPress: () => void handleTakePhoto() },
      { text: 'İptal', style: 'cancel' },
    ]);
  }

  async function handleLogout(): Promise<void> {
    try {
      setSigningOut(true);
      await signOut(auth);
    } catch {
      Alert.alert('Hata', 'Çıkış yapılırken bir sorun oluştu.');
      setSigningOut(false);
    }
  }

  const fallbackLetter = (user?.email?.[0] ?? 'F').toUpperCase();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Profil</Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.profileTopRow}>
          <TouchableOpacity
            style={[
              styles.avatarCircle,
              { backgroundColor: colors.primary, borderColor: colors.border },
            ]}
            onPress={handleSelectAvatar}
            activeOpacity={0.85}
          >
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarLetter}>{fallbackLetter}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.profileInfo}>
            <Text style={[styles.label, { color: colors.textGray }]}>
              Aktif Hesap
            </Text>
            <Text style={[styles.email, { color: colors.text }]}>
              {user?.email ?? 'Kullanıcı bilgisi yok'}
            </Text>
            <TouchableOpacity
              style={[
                styles.photoButton,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
              onPress={handleSelectAvatar}
              activeOpacity={0.8}
            >
              <Text style={[styles.photoButtonText, { color: colors.text }]}>
                {avatarUri ? 'Fotoğrafı Değiştir' : 'Fotoğraf Ekle'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.statText, { color: colors.textGray }]}>
          İzleme Listesi: {watchlist.length} içerik (
          {watchlist.filter((x) => x.watched).length} izlendi)
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.label, { color: colors.textGray }]}>
          Görünüm Teması
        </Text>
        <View style={styles.themeRow}>
          <Text style={[styles.themeValue, { color: colors.text }]}>
            {themeMode === 'dark' ? 'Karanlık Tema' : 'Aydınlık Tema'}
          </Text>
          <TouchableOpacity
            style={[
              styles.themeButton,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
              },
            ]}
            onPress={toggleTheme}
            activeOpacity={0.8}
          >
            <Text style={[styles.themeButtonText, { color: colors.text }]}>
              {themeMode === 'dark' ? 'Aydınlık Yap' : 'Karanlık Yap'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.logoutButton,
          { backgroundColor: colors.primary },
          signingOut && styles.disabledButton,
        ]}
        onPress={handleLogout}
        disabled={signingOut}
        activeOpacity={0.8}
      >
        <Text style={[styles.logoutText, { color: colors.text }]}>
          {signingOut ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarLetter: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
  },
  photoButton: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 8,
  },
  photoButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  label: {
    fontSize: 12,
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    fontWeight: '600',
  },
  statText: {
    fontSize: 13,
    marginTop: 12,
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  themeValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  themeButton: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  themeButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  logoutButton: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  disabledButton: {
    opacity: 0.6,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
