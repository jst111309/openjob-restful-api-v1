# OpenJob RESTful API Versi 2

Submission ini terdiri dari dua proyek Node.js yang dijalankan terpisah:

| Folder | Isi | Menjalankan |
|---|---|---|
| [`openjob-api/`](openjob-api) | RESTful API (Express): upload PDF, caching Redis, producer RabbitMQ | `npm run start:dev` |
| [`openjob-consumer/`](openjob-consumer) | Consumer RabbitMQ: mengirim email notifikasi ke pemilik lowongan (Nodemailer) | `npm run start` |

## Langkah singkat

1. Di masing-masing folder: salin `.env.example` menjadi `.env` lalu isi kredensialnya, kemudian `npm install`.
2. `openjob-api`: `npm run migrate up`, lalu `npm run start:dev`.
3. `openjob-consumer` (terminal lain): `npm run start`.

Detail ada di README masing-masing folder.
