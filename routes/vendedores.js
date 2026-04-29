const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * GET /api/vendedores
 * Obtiene todos los vendedores activos
 */
router.get('/vendedores', async (req, res) => {
  try {
    console.log('👨‍💼 Obteniendo todos los vendedores activos');

    const [rows] = await db.execute(
      'SELECT * FROM Vendedores WHERE activo = 1 ORDER BY descrip ASC'
    );

    console.log(`✅ ${rows.length} vendedores encontrados`);

    res.json({ 
      success: true,
      vendedores: rows,
      total: rows.length
    });

  } catch (error) {
    console.error('Error obteniendo vendedores:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * GET /api/vendedores/:id
 * Obtiene un vendedor específico por ID
 */
router.get('/vendedores/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      'SELECT * FROM Vendedores WHERE id = ? AND activo = 1',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Vendedor no encontrado' 
      });
    }

    res.json({ 
      success: true,
      vendedor: rows[0]
    });

  } catch (error) {
    console.error('Error obteniendo vendedor:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;
