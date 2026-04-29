const mysql = require('mysql2/promise');
require('dotenv').config();

// Pool de conexiones para mejor rendimiento
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+00:00'
});

// Verificar conexión al inicio
pool.getConnection()
  .then(connection => {
    console.log('✅ Conexión exitosa a MariaDB');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Error de conexión a MariaDB:', err.message);
  });

module.exports = pool;
