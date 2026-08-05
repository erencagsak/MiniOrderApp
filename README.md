## Değerlendirme Soruları

**1. Uygulama nasıl çalıştırılır?**
* **Backend (.NET):** .NET8 bilgisayarınızda kurulu olması gerekiyor ardından `backend/MiniOrderApp.Api` dizininde terminali açıp `dotnet restore` ve ardından `dotnet run` komutlarını çalıştırarak (veya Visual Studio üzerinden F5 ile) API'yi ayağa kaldırabilirsiniz. Veritabanı (SQLite kullanıldı.) uygulama ilk kalktığında otomatik oluşur. Test için `dotnet test veya visual studio üst menüden Test diyerek testi başlatabilirsiniz.`
* **Frontend (React):** `frontend` dizininde terminali açıp bağımlılıkları yüklemek için `npm i`, ardından projeyi başlatmak için `npm run dev` komutunu çalıştırabilirsiniz.

**2. Problemi hangi parçalara ayırdınız?**
Sistemi iki ana katmana böldüm:
* **Backend:** REST API, Business (Servisler) ve Data (Entity/Repository) olarak ayırdım. İş kurallarını (indirim, stok kontrolü) API controller'ından soyutlayarak Service katmanına taşıdım.
* **Frontend:** Sorumluluk ayrılığı prensibiyle; UI bileşenleri (`components`), sayfalar (`pages`), state yönetimi (`context`), API iletişimi (`services`), Tipler (`types`) ve yardımcı fonksiyonlar (`utils`) olarak parçalara ayırdım.

**3. Database modelini neden bu şekilde oluşturdunuz?**
Veri tekrarını önlemek ve normalizasyonu sağlamak için ilişkisel bir model tercih ettim. `Product` (katalog ve stok tutar), `Order` (müşteri ve toplam tutar tutar), ve `OrderItem` (siparişin hangi ürünlerden kaçar tane, hangi birim fiyatla alındığını tutar.) olarak 3 ana tablo tasarladım. Bu yapı, ürün fiyatı sonradan değişse bile geçmiş siparişlerin tutarının bozulmamasını (OrderItem içerisindeki UnitPrice sayesinde) güvence altına alır.

**4. Kod organizasyonunu neden bu şekilde tercih ettiniz?**
Bakımı, okunabilirliği ve test edilebilirliği artırmak için. Frontend tarafında Redux gibi ağır bir kütüphane yerine uygulamanın ölçeğine uygun olan React Context API'yi merkezi sepet yönetimi için kullandım. Fonksiyonları (tarih/fiyat formatlama vb.) `utils` klasöründe toplayarak kod tekrarının önüne geçtim.

**5. Sipariş ve stok işlemlerinde veri bütünlüğünü nasıl sağladınız?**
* **Frontend:** Kullanıcının stoktan fazla ürün seçmesi veya stoğu olmayan ürünü sepete atması UI seviyesinde engellendi.
* **Backend:** Bir siparişteki ürünlerden sadece birinin bile stoğu yetersizse, tüm işlem reddedilir ve hiçbir ürünün stoğu düşürülmez. Bu durum `OrderServiceTests` içerisinde Unit Testler ile güvence altına alınmıştır.

**6. Cache'i nerede ve neden kullandınız?**
`IMemoryCache` yapısını **Ürün Listeleme (Katalog)** metodunda kullandım. E-ticaret sistemlerinde ürün listesi, sipariş oluşturmaya göre çok daha sık okunan bir veridir. Veritabanına giden gereksiz okuma yükünü azaltmak ve yanıt süresini hızlandırmak için ürünleri önbelleğe aldım.

**7. Stok değiştiğinde cache'i nasıl yönettiniz?**
Stok verisi sipariş anında değiştiği için, `CreateOrderAsync` metodu başarıyla tamamlanıp stok düştüğünde, ürün listesine ait cache anahtarını sildim. Böylece bir sonraki ürün listeleme isteğinde veritabanından en güncel stok bilgisi çekilip tekrar cache'e alınır.

**8. Süre nedeniyle tamamlamadığınız veya sadeleştirdiğiniz noktalar nelerdir?**
* Kullanıcı giriş/kayıt sistemi eklemedim, müşteri adı sipariş anında manuel alınıyor. Kayıt ve giriş sistemiyle birlikte manuel kısımda kaldırılabilirdi.
* Dağıtık bir sistem (Microservices) kurgulanmadığı için Redis yerine `IMemoryCache` kullanıldı.

**9. Hangi AI araçlarını kullandınız?**
Kod kısmında aldığım hatalarda, debuglarda ve takıldığım yerlerde Gemini kullandım, arayüz tasarımında Claude'dan destek aldım ama fazla yaptırmamaya özen gösterdim çünkü pro plan kullanmıyorum her ikisinde de.

**10. AI tarafından üretilen kodları nasıl kontrol ettiniz?**
AI tarafından üretilen kodları doğrudan projeye entegre etmek yerine; Manuel olarak gözden geçirdim. Hatalı yerleri veya 5 satırda halledilecek ama 10 satırda tamamladığı yerleri düzenledim. Bunun yanı sıra projeyi bitirdikten sonra bütün kodu tekrar gözden geçirdim ve kodları optimize ettim.

**11. Çalışmaya yaklaşık ne kadar zaman ayırdınız?**
Projenin analizi, dökümantasyon, backend ve frontend mimarisinin kurulması, backend kodlama, frontend kodlama, UI/UX tarafında yapılan iyileştirmeler, testlerin yazılması dahil olmak üzere yaklaşık **8-9 saat** ayırdım.