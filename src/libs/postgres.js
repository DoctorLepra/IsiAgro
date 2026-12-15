const { Pool } = require('pg');
require('dotenv').config();

let pool = null;

function getPool() {
    if (!pool) {
        if (!process.env.DATABASE_URL) {
            throw new Error('Falta configurar la variable DATABASE_URL en el archivo .env');
        }

        pool = new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: {
                rejectUnauthorized: false
            }
        });

        pool.on('error', (err) => {
            console.error('Error inesperado en cliente PostgreSQL inactivo:', err.message);
        });

        console.log('Pool de conexión a Supabase (PostgreSQL) inicializado');
    }

    return pool;
}

module.exports = getPool;
