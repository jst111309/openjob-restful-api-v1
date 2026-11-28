import pg from 'pg';

// Credentials are read by pg from PGUSER, PGPASSWORD, PGDATABASE, PGHOST, PGPORT.
const pool = new pg.Pool();

export default pool;
