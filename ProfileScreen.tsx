import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { signOut } from 'firebase/auth';
import { useAppContext } from '../context/AppContext';
import { auth } from '../services/firebase';
import { COLORS, SPACING } from '../constants/theme';

export default function ProfileScreen(): React.JSX.Element {
  const { user, watchlist } = useAppContext();
  const [signingOut, setSigningOut] = useState<boolean>(false);

  async function handleLogout(): Promise<void> {
    try {
      setSigningOut(true);
      await signOut(auth);
    } catch {
      Alert.alert('Hata', 'Çıkış yapılırken bir sorun oluştu.');
      setSigningOut(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profil</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Aktif Hesap</Text>
        <Text style={styles.email}>{user?.email ?? 'Kullanıcı bilgisi yok'}</Text>
        <Text style={styles.statText}>
          İzleme Listesi: {watchlist.length} içerik ({watchlist.filter((x) => x.watched).length} izlendi)
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.logoutButton, signingOut && styles.disabledButton]}
        onPress={handleLogout}
        disabled={signingOut}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutText}>
          {signingOut ? 'Çıkış yapılıyor...' : 'Çıkış Yap'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    justifyContent: 'center',
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  label: {
    color: COLORS.textGray,
    fontSize: 12,
    marginBottom: 4,
  },
  email: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  statText: {
    color: COLORS.textGray,
    fontSize: 13,
    marginTop: 8,
  },
  logoutButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  logoutText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
});