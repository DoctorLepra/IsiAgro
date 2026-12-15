const mysql =  require('mysql2/promise');
require('dotenv').config();

let connection = null;

async function createConnection() {
    if(!connection){
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT
        });

        console.log(`Conexión exitosa a la BD: ${process.env.DB_NAME}`);
    }
    return connection
}

module.exports = createConnection;