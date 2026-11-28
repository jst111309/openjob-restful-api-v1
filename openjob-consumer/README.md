# OpenJob Consumer (Versi 2)

Program consumer RabbitMQ untuk OpenJob. Program ini memproses message lamaran baru secara
asynchronous dari queue `application:created` (dikirim oleh `../openjob-api`), lalu mengirim
email notifikasi ke **pemilik lowongan** menggunakan Nodemailer.

## Alur

1. Menerima message `{ "application_id": "..." }`.
2. Query database untuk mencari data lamaran, pelamar, dan pemilik lowongan (job owner).
3. Mengirim email ke pemilik lowongan berisi nama pelamar, email pelamar, dan tanggal lamaran.

Semua data email (termasuk alamat tujuan) diambil dari database, bukan hardcoded.

## Menjalankan

1. Salin `.env.example` menjadi `.env`, lalu isi kredensial PostgreSQL, RabbitMQ, dan SMTP.
   Database yang dipakai sama dengan `openjob-api`.
2. Instal dependency: `npm install`
3. Jalankan consumer: `npm run start`

## Environment variable

| Variabel | Kegunaan |
|---|---|
| `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGHOST`, `PGPORT` | PostgreSQL |
| `RABBITMQ_HOST`, `RABBITMQ_PORT`, `RABBITMQ_USER`, `RABBITMQ_PASSWORD` | RabbitMQ (atau `AMQP_URL`) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM` | SMTP Nodemailer |
