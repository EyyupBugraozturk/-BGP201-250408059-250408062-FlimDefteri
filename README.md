# FlimDefteri

FlimDefteri, **Expo** ve **React Native (TypeScript)** ile geliştirilmiş; kullanıcıların trend film ve dizileri keşfedebildiği, arama ve filtreleme yapabildiği, detay bilgilerini inceleyebildiği ve **Firebase** altyapısıyla kişisel izleme listesini yönetebildiği bir mobil uygulamadır.

## Ekip ve Öğrenci Bilgileri

- **1. Öğrenci:** Eyyüp Buğra Öztürk — `250408059`
- **2. Öğrenci:** Ömer Mert GençDoğan — `250408062`
- **Ders / Proje:** BGP 201 Mobil Programlama — Dönem Projesi

## Görev Dağılımı

Yönerge gereği her üye zorunlu özelliklerden en az ikisinden sorumludur:

- **Eyyüp Buğra Öztürk (`250408059`):**
  - **10. Hafta (Asenkron Programlama / REST API):** TMDB API üzerinden veri çekme, yükleniyor ve hata durumlarının yönetimi
  - **11. Hafta (Listeler / Arama & Filtreleme):** `FlatList` ve `SectionList` ile dinamik listeleme, arama ve filtreleme yapısı
  - **13. Hafta (Cihaz Donanımı / Bonus):** Profil ekranında galeri/kamera ile fotoğraf seçme ve izin reddi yönetimi
- **Ömer Mert GençDoğan (`250408062`):**
  - **12. Hafta (Bulut Arka Uç / Firebase):** Firebase ile kayıt/giriş ve Firestore'da izleme listesi ekleme–listeleme–güncelleme–silme (CRUD) işlemleri
  - **9. Hafta (Formlar & Doğrulama) ve 6. Hafta (State Yönetimi):** Form doğrulama/hata uyarıları ve paylaşılan state/context akışı
  - **Grup Ekran & Ek Özellik Desteği:** 7 ekran yapısının ve karanlık/aydınlık tema geçişinin geliştirilmesine katkı

## Uygulamanın Amacı

Kullanıcıların güncel trend filmleri ve dizileri tek bir arayüzden takip edebilmesini, içerik detaylarına hızlıca ulaşabilmesini ve oturum açtıkları hesap üzerinden izleme listelerini kalıcı olarak yönetebilmesini sağlamaktır.

## Özellikler

- **Kimlik Doğrulama (Firebase Auth):** E-posta ve şifre ile kayıt olma, giriş yapma ve çıkış yapma.
- **Keşfet ve Arama (TMDB API):** Trend/popüler film ve dizileri listeleme, tür bazlı keşfetme, anahtar kelime ile arama yapma, yükleniyor, hata ve boş sonuç durumlarını yönetme.
- **İçerik Detayı (`DetailScreen`):** Afiş, tür etiketi (Film/Dizi), puan, çıkış tarihi, özet bilgisi ve tek dokunuşla izleme listesine ekleme.
- **İzleme Listem (`WatchlistScreen` & `WatchedScreen`):** Firestore'daki listeyi görüntüleme, yenileme, **İzlendi / İzlenmedi** durumunu güncelleme, kayıt silme ve gruplu/liste görünümü.
- **Profil ve Cihaz Donanımı (`ProfileScreen`):** Kullanıcı oturum bilgileri, izleme listesi özeti, karanlık/aydınlık tema geçişi, çıkış işlemi ve galeri/kameradan profil fotoğrafı seçme + izin yönetimi.
- **Grup Kapsamı:** 7 ekran (Login, Home, Categories, Detail, Watchlist, Watched, Profile) ve karanlık/aydınlık tema desteği eklenmiştir.

## Kullanılan Teknolojiler ve API'ler

- **Framework & Dil:** Expo, React Native, TypeScript
- **Navigasyon:** React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`)
- **Backend & Veritabanı:** Firebase Authentication & Cloud Firestore
- **Cihaz Donanımı:** `expo-image-picker`
- **Dış API:** The Movie Database (TMDB) API

## Kurulum ve Çalıştırma

1. Depoyu klonlayın ve proje klasörüne girin:

```bash
git clone https://github.com/EyyupBugraozturk/BGP201-250408059-250408062-FlimDefteri.git
cd BGP201-250408059-250408062-FlimDefteri
```
2. Bağımlılıkları yükleyin:
```bash
npm install
```
3. Kök dizinde `.env` dosyası oluşturup Firebase ve TMDB API anahtarlarınızı tanımlayın (`.env` dosyası `.gitignore` içinde olduğu için GitHub'a yüklenmez).
4. Uygulamayı başlatın:
```bash
npx expo start
```
Ekran Görüntüleri
- **Giriş / Kayıt Ekranı:** ![Giriş Ekranı](login.png)
- **Ana Sayfa ve Arama:** ![Ana Sayfa](home.png)
- **İçerik Detay Ekranı:** ![Detay Ekranı](detail.png)
- **İzleme Listem:** ![İzleme Listem](watchlist.png)
- **Profil Ekranı:** ![Profil Ekranı](profile.png)
- ## Demo Videosu
- [FlimDefteri Uygulama Demo Videosu (YouTube)](https://youtu.be/ch4gGAH_cgw)

## Yapay Zekâ Kullanım Beyanı

Bu projenin geliştirme sürecinde kod yazımı, hata ayıklama, TypeScript tip kontrolleri, dokümantasyon düzenleme ve proje yönergesi kontrolü aşamalarında yapay zekâ asistanından yardımcı araç olarak yararlanılmıştır. Tüm kodlar ekip üyeleri tarafından incelenmiş, test edilmiş ve sunumda açıklanabilecek şekilde düzenlenmiştir.
