const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * GET /api/articulos
 * Obtiene artículos activos, opcionalmente filtrados por fecha de modificación
 * Query params: modif (opcional) - formato YYYY-MM-DD HH:MM:SS
 */
router.get('/articulos', async (req, res) => {
  try {
    const { modif } = req.query;

    let query = 'SELECT * FROM Articulos WHERE activo = 1';
    const params = [];

    if (modif) {
      query += ' AND modif > ?';
      params.push(modif);
      console.log(`📦 Buscando artículos modificados después de: ${modif}`);
    } else {
      console.log('📦 Obteniendo todos los artículos activos');
    }

    query += ' ORDER BY descrip ASC';

    const [rows] = await db.execute(query, params);

    console.log(`✅ ${rows.length} artículos encontrados`);

    res.json({ 
      success: true,
      articulos: rows,
      total: rows.length,
      filtrado: !!modif
    });

  } catch (error) {
    console.error('Error obteniendo artículos:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * GET /api/articulos/:id
 * Obtiene un artículo específico por ID
 */
router.get('/articulos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      'SELECT * FROM Articulos WHERE id = ? AND activo = 1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Artículo no encontrado' 
      });
    }

    res.json({ 
      success: true,
      articulo: rows[0]
    });

  } catch (error) {
    console.error('Error obteniendo artículo:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;
