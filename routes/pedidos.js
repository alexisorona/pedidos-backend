const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * POST /api/sincronizar-pedidos
 * Sincroniza pedidos desde la app móvil
 * Usa transacciones para garantizar atomicidad
 */
router.post('/sincronizar-pedidos', async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const { pedidos } = req.body;

    // Validación
    if (!pedidos || !Array.isArray(pedidos) || pedidos.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Se requiere un array de pedidos no vacío' 
      });
    }

    console.log(`📦 Recibiendo ${pedidos.length} items de pedido...`);

    // Iniciar transacción
    await connection.beginTransaction();

    const insertQuery = `
      INSERT INTO Pedidos (
        idCliente,
        idVendedor,
        idArticulo,
        PED_CODIGO,
        PED_CANTIDAD,
        PED_PU,
        PED_MONTO,
        PED_FECHA,
        PED_SUBIDO,
        PED_ESTADO,
        idEmpresa,
        lDownloaded
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), 0, ?, 0)
    `;

    // Insertar todos los pedidos
    for (const pedido of pedidos) {
      const {
        idCliente,
        idVendedor,
        idArticulo,
        PED_CODIGO,
        PED_CANTIDAD,
        PED_PU,
        PED_MONTO,
        PED_FECHA,
        idEmpresa
      } = pedido;

      // Validar campos requeridos
      if (!idCliente || !idVendedor || !idArticulo || !PED_CODIGO || 
          !PED_CANTIDAD || !PED_PU || !PED_MONTO) {
        throw new Error(`Faltan campos requeridos en pedido: ${JSON.stringify(pedido)}`);
      }

      await connection.execute(insertQuery, [
        idCliente,
        idVendedor,
        idArticulo,
        PED_CODIGO,
        PED_CANTIDAD,
        PED_PU,
        PED_MONTO,
        PED_FECHA || new Date(),
        idEmpresa || 1
      ]);
    }

    // Si todo sale bien, confirmar transacción
    await connection.commit();

    console.log(`✅ ${pedidos.length} items insertados correctamente`);

    res.json({ 
      success: true,
      message: `${pedidos.length} items sincronizados correctamente`,
      insertados: pedidos.length
    });

  } catch (error) {
    // Si hay error, revertir transacción
    await connection.rollback();
    
    console.error('❌ Error en sincronización:', error.message);
    
    res.status(500).json({ 
      success: false, 
      error: error.message,
      detalles: 'La transacción fue revertida. Ningún pedido fue insertado.'
    });
  } finally {
    connection.release();
  }
});

/**
 * GET /api/pedidos-pendientes/:idVendedor
 * Obtiene pedidos pendientes de un vendedor
 */
router.get('/pedidos-pendientes/:idVendedor', async (req, res) => {
  try {
    const { idVendedor } = req.params;

    const [rows] = await db.execute(
      `SELECT * FROM Pedidos 
       WHERE idVendedor = ? AND lDownloaded = 0
       ORDER BY PED_FECHA DESC`,
      [idVendedor]
    );

    res.json({ 
      success: true, 
      pedidos: rows 
    });

  } catch (error) {
    console.error('Error obteniendo pedidos:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;
