# OpenJob API (Versi 2)

RESTful API untuk aplikasi rekrutmen internal, dibangun dengan Node.js, Express 5, PostgreSQL, Joi, dan JWT.
Versi 2 menambahkan upload CV (PDF), caching dengan Redis, dan producer RabbitMQ.
Email notifikasi dikirim oleh proyek terpisah di folder `../openjob-consumer`.

## Kebutuhan

- Node.js 22
- PostgreSQL
- Redis
- RabbitMQ

## Menjalankan

1. Salin `.env.example` menjadi `.env`, lalu isi semua kredensial (PostgreSQL, JWT, Redis, RabbitMQ).
2. Buat database: `createdb -U postgres openjob`
3. Instal dependency: `npm install`
4. Jalankan migration: `npm run migrate up`
5. Jalankan server: `npm run start:dev`
6. (Opsional) Jalankan pengujian Postman di terminal lain: `npm run test:postman`
   (folder `[Mandatory] Documents` diuji manual karena butuh unggah file).

## Fitur Versi 2

### Upload dokumen PDF (multer)

| Method | Endpoint | Auth | Keterangan |
|---|---|---|---|
| POST | `/documents` | Ya | Unggah PDF pada field `document` (maks. 5 MB, MIME `application/pdf`) |
| GET | `/documents` | Tidak | Daftar dokumen |
| GET | `/documents/:id` | Tidak | Menampilkan berkas PDF (`Content-Type: application/pdf`) |
| DELETE | `/documents/:id` | Ya | Hapus dokumen milik sendiri |

Nama berkas disimpan di tabel `documents`, berkasnya di folder `uploads/`.

### Caching (Redis)

Cache disimpan selama 1 jam. Header `X-Data-Source` bernilai `cache` atau `database`.

| Endpoint | Dihapus ketika |
|---|---|
| `GET /companies/:id` | create / update / delete company |
| `GET /users/:id` | update user (`PUT /users/:id`, hanya untuk user itu sendiri) |
| `GET /applications/:id` | update / delete lamaran |
| `GET /applications/user/:userId` | create / update / delete lamaran |
| `GET /applications/job/:jobId` | create / update / delete lamaran, delete job |
| `GET /bookmarks` | create / delete bookmark |

### Producer RabbitMQ

Saat lamaran dibuat, API mengirim message `{ "application_id": "..." }` ke queue `application:created`.
Message diproses oleh `openjob-consumer`.

## Environment variable

| Variabel | Kegunaan |
|---|---|
| `HOST`, `PORT` | Alamat HTTP server |
| `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGHOST`, `PGPORT` | PostgreSQL |
| `ACCESS_TOKEN_KEY`, `REFRESH_TOKEN_KEY`, `ACCESS_TOKEN_AGE` | JWT |
| `REDIS_HOST`, `REDIS_PORT` | Redis |
| `RABBITMQ_HOST`, `RABBITMQ_PORT`, `RABBITMQ_USER`, `RABBITMQ_PASSWORD` | RabbitMQ (atau `AMQP_URL`) |

## Struktur

```
migrations/          node-pg-migrate (nama file bertimestamp)
src/
  server.js          HTTP server
  config/            PostgreSQL, RabbitMQ
  controllers/       handler HTTP
  services/          query database, cache (Redis), producer (RabbitMQ)
  routes/index.js    definisi endpoint
  middlewares/       auth (JWT), validate (Joi), upload (multer), errorHandler
  validators/        schema Joi
  exceptions/        ClientError, InvariantError, AuthenticationError, NotFoundError
  utils/             token manager, id generator
uploads/             berkas PDF yang diunggah
ERD-OpenJob-versi-2.png
```
