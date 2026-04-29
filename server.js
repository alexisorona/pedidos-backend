const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rutas
const pedidosRoutes = require('./routes/pedidos');
const articulosRoutes = require('./routes/articulos');
const clientesRoutes = require('./routes/clientes');
const vendedoresRoutes = require('./routes/vendedores');

app.use('/api', pedidosRoutes);
app.use('/api', articulosRoutes);
app.use('/api', clientesRoutes);
app.use('/api', vendedoresRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ 
    status: 'online', 
    message: 'API de Pedidos funcionando correctamente',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Ruta de health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores globales
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Error interno del servidor',
    message: err.message 
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   🚀 Servidor corriendo en puerto ${PORT}   ║
║   📡 API: http://localhost:${PORT}       ║
╚═══════════════════════════════════════╝
  `);
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
  console.log('SIGTERM recibido. Cerrando servidor...');
  process.exit(0);
});

module.exports = app;