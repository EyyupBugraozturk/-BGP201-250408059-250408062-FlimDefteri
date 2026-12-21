import React, { type ComponentRef, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { useAppContext } from '../context/AppContext';
import { auth } from '../services/firebase';
import { SPACING } from '../constants/theme';

// 1. import satırları (React, React Native, Firebase, AppContext, auth, SPACING):
//       - Ekranda kutu/buton çizmek için React Native bileşenlerini alıyoruz.
//       - createUserWithEmailAndPassword ve signInWithEmailAndPassword Firebase Auth'tan geliyor.
//       - auth servisini ../services/firebase'den, renk temasını AppContext'ten, boşlukları SPACING'den alıyoruz.

function getAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/invalid-email':
        return 'Lütfen geçerli bir e-posta adresi girin.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'E-posta veya şifre hatalı.';
      case 'auth/email-already-in-use':
        return 'Bu e-posta adresi zaten kayıtlı.';
      case 'auth/weak-password':
        return 'Şifre en az 6 karakter olmalıdır.';
      case 'auth/network-request-failed':
        return 'Ağ bağlantısı kurulamadı. İnternet bağlantınızı kontrol edin.';
      default:
        return `Kimlik doğrulama hatası (${error.code}).`;
    }
  }
  return 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.';
}
// 2. getAuthErrorMessage(error):
//       - Firebase'in İngilizce hata kodlarını (ör. yanlış şifre, zayıf şifre, internet yok) yakalayıp
//         kullanıcıya Türkçe ve anlaşılır mesaj döndürüyor.

export default function LoginScreen(): React.JSX.Element {
  const { colors } = useAppContext();

  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  //  useState satırları (isRegisterMode, email, password, errorMessage, isSubmitting):
  //     - isRegisterMode: Şu an Giriş modunda mı Kayıt modunda mı onu tutuyor.
  //     - email / password: Kullanıcının yazdığı e-posta ve şifre.
  //     - errorMessage: Ekranda kırmızı çıkan hata metni.
  //     - isSubmitting: İstek atılırken butonu kilitleyip yükleniyor dönmesini sağlayan bayrak.

  const passwordInputRef = useRef<ComponentRef<typeof TextInput>>(null);
// passwordInputRef (useRef):
      // - E-posta kutusunda klavyeden "İleri"ye basınca imleci doğrudan şifre kutusuna atlıyor.
  const validateForm = (): string | null => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      return 'E-posta alanı boş bırakılamaz.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return 'Geçerli bir e-posta formatı girin (ör. ad@alanadi.com).';
    }
    if (!password) {
      return 'Şifre alanı boş bırakılamaz.';
    }
    if (password.length < 6) {
      return 'Şifre en az 6 karakter olmalıdır.';
    }
    return null;
  };
// 5. validateForm():
//       - Firebase'e istek atmadan önce önden kontrol yapıyor: e-posta boş mu, formatı doğru mu,
//         şifre boş mu ve en az 6 karakter mi.



  const handleSubmit = async (): Promise<void> => {
    setErrorMessage(null);

    // handleSubmit():
    //   - Önce validateForm ile kontrol ediyor; hata varsa duruyor.
    //   - E-postayı trim() ve toLowerCase() ile temizliyor.
    //   - Kayıt modundaysa createUserWithEmailAndPassword, giriş modundaysa signInWithEmailAndPassword çalıştırıyor.
    //   - catch ile hatayı yakalayıp Türkçe mesaja çeviriyor.
      // - finally ile işlem bitince (başarılı ya da hatalı) isSubmitting'i kapatıyor.

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (isRegisterMode) {
        await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      } else {
        await signInWithEmailAndPassword(auth, normalizedEmail, password);
      }
    } catch (err: unknown) {
      setErrorMessage(getAuthErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleMode = (): void => {
    setIsRegisterMode((prev) => !prev);
    setErrorMessage(null);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBox}>
          <Text style={[styles.appTitle, { color: colors.primary }]}>
            FlimDefteri
          </Text>
          <Text style={[styles.subtitle, { color: colors.textGray }]}>
            {isRegisterMode
              ? 'Yeni hesap oluştur ve izleme listeni kaydetmeye başla.'
              : 'İzlemek istediğin film ve dizilere ulaşmak için giriş yap.'}
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.formTitle, { color: colors.text }]}>
            {isRegisterMode ? 'Kayıt Ol' : 'Giriş Yap'}
          </Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textGray }]}>
              E-posta
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="ornek@eposta.com"
              placeholderTextColor={colors.textGray}
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() => passwordInputRef.current?.focus()}
              blurOnSubmit={false}
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errorMessage) setErrorMessage(null);
              }}
              editable={!isSubmitting}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textGray }]}>
              Şifre
            </Text>
            <TextInput
              ref={passwordInputRef}
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              placeholder="En az 6 karakter"
              placeholderTextColor={colors.textGray}
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={() => {
                void handleSubmit();
              }}
              autoCapitalize="none"
              autoCorrect={false}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errorMessage) setErrorMessage(null);
              }}
              editable={!isSubmitting}
            />
          </View>

          {errorMessage ? (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: colors.dangerSoft,
                  borderColor: colors.danger,
                },
              ]}
            >
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {errorMessage}
              </Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[
              styles.primaryButton,
              { backgroundColor: colors.primary },
              isSubmitting && styles.disabledButton,
            ]}
            onPress={() => {
              void handleSubmit();
            }}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.text} />
            ) : (
              <Text style={[styles.primaryButtonText, { color: colors.text }]}>
                {isRegisterMode ? 'Kayıt Ol' : 'Giriş Yap'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={handleToggleMode}
            disabled={isSubmitting}
          >
            <Text style={[styles.switchText, { color: colors.textGray }]}>
              {isRegisterMode
                ? 'Zaten hesabın var mı? Giriş yap'
                : 'Henüz hesabın yok mu? Kayıt ol'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  headerBox: {
    marginBottom: SPACING.xl,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    borderRadius: 16,
    padding: SPACING.lg,
    borderWidth: 1,
    elevation: 3,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  inputGroup: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: 15,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
  },
  primaryButton: {
    borderRadius: 10,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  disabledButton: {
    opacity: 0.65,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  switchButton: {
    marginTop: SPACING.md,
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  switchText: {
    fontSize: 14,
  },
});




// Yorum Satırları
/* ============================================================================
   SUNUM NOTLARI — LoginScreen.tsx (Hoca sorarsa buradan oku)
   ============================================================================

   1. import satırları (React, React Native, Firebase, AppContext, auth, SPACING):
      - Ekranda kutu/buton çizmek için React Native bileşenlerini alıyoruz.
      - createUserWithEmailAndPassword ve signInWithEmailAndPassword Firebase Auth'tan geliyor.
      - auth servisini ../services/firebase'den, renk temasını AppContext'ten, boşlukları SPACING'den alıyoruz.

   2. getAuthErrorMessage(error):
      - Firebase'in İngilizce hata kodlarını (ör. yanlış şifre, zayıf şifre, internet yok) yakalayıp
        kullanıcıya Türkçe ve anlaşılır mesaj döndürüyor.

   3. useState satırları (isRegisterMode, email, password, errorMessage, isSubmitting):
      - isRegisterMode: Şu an Giriş modunda mı Kayıt modunda mı onu tutuyor.
      - email / password: Kullanıcının yazdığı e-posta ve şifre.
      - errorMessage: Ekranda kırmızı çıkan hata metni.
      - isSubmitting: İstek atılırken butonu kilitleyip yükleniyor dönmesini sağlayan bayrak.

   4. passwordInputRef (useRef):
      - E-posta kutusunda klavyeden "İleri"ye basınca imleci doğrudan şifre kutusuna atlıyor.

   5. validateForm():
      - Firebase'e istek atmadan önce önden kontrol yapıyor: e-posta boş mu, formatı doğru mu,
        şifre boş mu ve en az 6 karakter mi.

   6. handleSubmit():
      - Önce validateForm ile kontrol ediyor; hata varsa duruyor.
      - E-postayı trim() ve toLowerCase() ile temizliyor.
      - Kayıt modundaysa createUserWithEmailAndPassword, giriş modundaysa signInWithEmailAndPassword çalıştırıyor.
      - catch ile hatayı yakalayıp Türkçe mesaja çeviriyor.
      - finally ile işlem bitince (başarılı ya da hatalı) isSubmitting'i kapatıyor.

   7. handleToggleMode():
      - Giriş Yap ile Kayıt Ol arasında geçiş yapıyor ve önceki hata mesajını temizliyor.

   8. KeyboardAvoidingView + ScrollView:
      - Klavye açılınca formun ekranın altında kalmaması için sarmalayıcı.

   9. TextInput (E-posta ve Şifre):
      - Ekrandaki giriş kutuları; yazıldıkça state'i güncelliyor ve isSubmitting varken kilitleniyor.

   10. errorMessage ? <View> ... : null:
       - Hata varsa kırmızı uyarı kutusunu gösteriyor, yoksa ekranda yer kaplamıyor.

   11. Giriş/Kayıt butonu (TouchableOpacity + ActivityIndicator):
       - İstek sürerken dönen yüklenme çarkı, normalde "Giriş Yap" veya "Kayıt Ol" yazısı gösteriyor.

   12. switchButton:
       - "Hesabın yok mu? Kayıt ol" / "Zaten hesabın var mı? Giriş yap" geçiş butonu.

   13. StyleSheet.create (styles):
       - Kart, kutu, buton ve yazıların boyut, kenarlık, köşe yuvarlama ve boşluk ayarları.
   ============================================================================ */