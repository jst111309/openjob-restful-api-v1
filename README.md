# OpenJob RESTful API Versi 1

RESTful API untuk aplikasi rekrutmen internal, dibangun dengan Node.js, Express 5, PostgreSQL, Joi, dan JWT.

## Menjalankan

1. Salin `.env.example` menjadi `.env`, lalu isi kredensial PostgreSQL serta `ACCESS_TOKEN_KEY` dan `REFRESH_TOKEN_KEY`.
2. Buat database: `createdb -U postgres openjob`
3. Instal dependency: `npm install`
4. Jalankan migration: `npm run migrate up`
5. Jalankan server: `npm run start:dev`
6. (Opsional) Jalankan pengujian Postman di terminal lain: `npm run test:postman`

## Struktur

```
migrations/          node-pg-migrate (nama file bertimestamp)
src/
  config/db.js       pool PostgreSQL (membaca PG* dari .env)
  controllers/       handler HTTP
  services/          query database
  routes/index.js    definisi endpoint
  middlewares/       auth (JWT), validate (Joi), errorHandler
  validators/        schema Joi
  exceptions/        ClientError, InvariantError, AuthenticationError, NotFoundError
  utils/             token manager, id generator
ERD-OpenJob-versi-1.png
```

## Catatan

- Access token berlaku 3 jam (`ACCESS_TOKEN_AGE=10800`), payload berisi `id` user.
- Refresh token diverifikasi dengan signature dan harus terdaftar di tabel `authentications`.
- Unique constraint: `users.email` dan `bookmarks(user_id, job_id)`.
- Pencarian job: `GET /jobs?title=...&company-name=...` (case-insensitive).
