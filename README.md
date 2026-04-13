# Wibesoft E-Commerce Backend API

NestJS (TypeScript) ile geliştirilmiş e-ticaret backend API projesi.

## Kullanılan Teknolojiler

- **NestJS** — Backend framework
- **TypeScript** — Tip güvenliği
- **PostgreSQL** — Veritabanı
- **TypeORM** — ORM (synchronize: true ile auto-migration)
- **Swagger / OpenAPI** — API dokümantasyonu
- **class-validator / class-transformer** — DTO validation
- **JWT + Passport** — Kimlik doğrulama
- **bcryptjs** — Şifre hashleme

## Proje Yapısı

```
src/
├── common/
│   ├── filters/           # Global exception filter
│   └── interceptors/      # Logging interceptor
└── modules/
    ├── products/          # Ürün yönetimi
    ├── cart/              # Sepet yönetimi
    ├── auth/              # JWT kimlik doğrulama
    └── orders/            # Sipariş yönetimi
```

## Kurulum ve Çalıştırma

### Gereksinimler

- Node.js >= 18
- PostgreSQL >= 14

### 1. Bağımlılıkları Yükle

```bash
npm install
```

### 2. Ortam Değişkenlerini Ayarla

```bash
cp .env.example .env
```

`.env` dosyasını kendi veritabanı bilgilerinize göre düzenleyin:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=wibesoft_ecommerce
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
```

### 3. Veritabanı Oluştur

```bash
psql -U postgres -c "CREATE DATABASE wibesoft_ecommerce;"
```

### 4. Uygulamayı Başlat

```bash
# Geliştirme modu
npm run start:dev

# Production
npm run build && npm run start:prod
```

### 5. Swagger UI

Uygulama çalıştıktan sonra: [http://localhost:3000/api](http://localhost:3000/api)

---

## API Endpoints

### Ürünler (`/products`)
| Method | Endpoint        | Açıklama              |
|--------|-----------------|-----------------------|
| GET    | /products       | Tüm ürünleri listele  |
| GET    | /products/:id   | Tekil ürün detayı     |
| POST   | /products       | Ürün oluştur          |
| PUT    | /products/:id   | Ürün güncelle         |
| DELETE | /products/:id   | Ürün sil              |

### Kimlik Doğrulama (`/auth`) — Bonus
| Method | Endpoint        | Açıklama              |
|--------|-----------------|-----------------------|
| POST   | /auth/register  | Kullanıcı kaydı       |
| POST   | /auth/login     | Kullanıcı girişi      |
| GET    | /auth/profile   | Profil (JWT gerekli)  |

### Sepet (`/cart`) — JWT Gerekli
| Method | Endpoint              | Açıklama                  |
|--------|-----------------------|---------------------------|
| GET    | /cart                 | Sepeti görüntüle          |
| POST   | /cart/items           | Sepete ürün ekle          |
| PUT    | /cart/items/:itemId   | Ürün adedini güncelle     |
| DELETE | /cart/items/:itemId   | Sepetten ürün çıkar       |

### Siparişler (`/orders`) — JWT Gerekli — Bonus
| Method | Endpoint        | Açıklama                      |
|--------|-----------------|-------------------------------|
| POST   | /orders         | Sepeti siparişe dönüştür      |
| GET    | /orders         | Siparişleri listele           |
| GET    | /orders/:id     | Sipariş detayı                |

---

## Varsayımlar ve Notlar

- **Sepet**: Kullanıcı bazlı (JWT ile oturum açmış kullanıcıya özel).
- **Stok kontrolü**: Ürün sepete eklenirken ve sipariş oluşturulurken stok kontrol edilir. Sipariş onaylandığında stok düşülür.
- **TypeORM synchronize**: Geliştirme kolaylığı için `synchronize: true` kullanılmıştır. Production'da migration kullanılmalıdır.
- **Ürün yönetimi**: Auth guard eklenmemiştir (admin paneli senaryosu değerlendirme dışı bırakılmıştır).
- **Bonus özellikler**: JWT kimlik doğrulama ve sipariş yönetimi tam olarak uygulanmıştır.
