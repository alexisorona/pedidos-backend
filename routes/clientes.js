const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * GET /api/clientes
 * Obtiene clientes activos, opcionalmente filtrados por fecha de modificación
 * Query params: modif (opcional) - formato YYYY-MM-DD HH:MM:SS
 */
router.get('/clientes', async (req, res) => {
  try {
    const { modif } = req.query;

    let query = 'SELECT * FROM Clientes WHERE activo = 1';
    const params = [];

    if (modif) {
      query += ' AND modif > ?';
      params.push(modif);
      console.log(`👥 Buscando clientes modificados después de: ${modif}`);
    } else {
      console.log('👥 Obteniendo todos los clientes activos');
    }

    query += ' ORDER BY descrip ASC';

    const [rows] = await db.execute(query, params);

    console.log(`✅ ${rows.length} clientes encontrados`);

    res.json({ 
      success: true,
      clientes: rows,
      total: rows.length,
      filtrado: !!modif
    });

  } catch (error) {
    console.error('Error obteniendo clientes:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * GET /api/clientes/:id
 * Obtiene un cliente específico por ID
 */
router.get('/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      'SELECT * FROM Clientes WHERE id = ? AND activo = 1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Cliente no encontrado' 
      });
    }

    res.json({ 
      success: true,
      cliente: rows[0]
    });

  } catch (error) {
    console.error('Error obteniendo cliente:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;
