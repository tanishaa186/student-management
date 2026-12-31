require('dotenv').config();

const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

pool.query('SELECT NOW()')
    .then(() => {
        console.log('Neon Cloud PostgreSQL connected successfully');
    })
    .catch((error) => {
        console.error('Database connection failed:', error.message);
    });

module.exports = pool;