import 'dotenv/config';
import app from './app.js';
import { initCache } from './services/cacheService.js';

const host = process.env.HOST || 'localhost';
const port = Number(process.env.PORT) || 3000;

// Hubungkan ke Redis sejak awal agar request pertama sudah bisa memakai cache.
initCache();

app.listen(port, host, () => {
  console.log(`Server berjalan pada http://${host}:${port}`);
});
