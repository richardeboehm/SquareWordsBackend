import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
    user: 'richard',
    host: 'localhost',
    database: 'squarewords',
    password: process.env.DB_PASSWORD,
    port: 5432
});

export default pool;