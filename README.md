# FlimDefteri

FlimDefteri, **Expo** ve **React Native (TypeScript)** ile geliştirilmiş; kullanıcıların trend film ve dizileri keşfedebildiği, arama yapabildiği, detay bilgilerini inceleyebildiği ve **Firebase** altyapısıyla kişisel izleme listesini yönetebildiği bir mobil/çoklu platform uygulamasıdır.

## Özellikler

* **Kimlik Doğrulama (Firebase Auth):** E-posta ve şifre ile kayıt olma ve giriş yapma.
* **Keşfet ve Arama (TMDB API):** Popüler/trend film ve dizileri listeleme, anahtar kelime ile arama yapma ve boş sonuç durumlarını yönetme.
* **İçerik Detayı (`DetailScreen`):** Afiş, tür etiketi (Film/Dizi), puan, çıkış tarihi, özet bilgisi ve tek dokunuşla izleme listesine ekleme.
* **İzleme Listesi (`WatchlistScreen`):** Kullanıcının Firestore'daki listesini görüntüleme, yenileme, **İzlendi / İzlenmedi** durumunu güncelleme ve kayıt silme.
* **Profil Ekranı (`ProfileScreen`):** Kullanıcı oturum bilgileri ve çıkış işlemleri.

## Kullanılan Teknolojiler

* **Framework & Dil:** Expo, React Native, TypeScript
* **Navigasyon:** React Navigation (Stack + Bottom Tab Navigation)
* **Backend & Veritabanı:** Firebase Authentication & Cloud Firestore
* **Dış API:** The Movie Database (TMDB) API

## Ekranlar

* `LoginScreen` — Giriş ve kayıt ekranı
* `HomeScreen` — Trend içerikler ve arama ekranı
* `DetailScreen` — Film/dizi detay ve izleme listesine ekleme ekranı
* `WatchlistScreen` — Kişisel izleme listesi yönetimi
* `ProfileScreen` — Kullanıcı profil ve oturum ekranı

## Kurulum ve Çalıştırma

1. Depoyu klonlayın veya proje klasörüne girin:
   git clone <repo-url>
   cd FlimDefteri

2. Bağımlılıkları yükleyin:
   npm install

3. Ortam değişkenlerini ayarlayın:
   Proje kök dizininde `.env` dosyası oluşturup **TMDB API** ve **Firebase** yapılandırma bilgilerinizi tanımlayın.

4. Uygulamayı başlatın:
   npx expo start