#!/bin/bash

# Script de prueba del backend
# Asegúrate de que el servidor esté corriendo antes de ejecutar este script

API_URL="http://localhost:3000"

echo "🧪 Probando API de Pedidos..."
echo ""

# Test 1: Health check
echo "1️⃣  Test: Health Check"
curl -s $API_URL/health | json_pp
echo ""

# Test 2: Endpoint principal
echo "2️⃣  Test: Endpoint Principal"
curl -s $API_URL/ | json_pp
echo ""

# Test 3: Obtener artículos
echo "3️⃣  Test: Obtener Artículos"
curl -s $API_URL/api/articulos | json_pp | head -50
echo ""

# Test 4: Obtener clientes
echo "4️⃣  Test: Obtener Clientes"
curl -s $API_URL/api/clientes | json_pp | head -50
echo ""

# Test 5: Obtener vendedores
echo "5️⃣  Test: Obtener Vendedores"
curl -s $API_URL/api/vendedores | json_pp
echo ""

# Test 6: Sincronizar pedido de prueba
echo "6️⃣  Test: Sincronizar Pedido (simulado)"
curl -s -X POST $API_URL/api/sincronizar-pedidos \
  -H "Content-Type: application/json" \
  -d '{
    "pedidos": [
      {
        "idCliente": 1,
        "idVendedor": 1,
        "idArticulo": 1,
        "PED_CODIGO": "1234567890",
        "PED_CANTIDAD": 5.00,
        "PED_PU": 100.50,
        "PED_MONTO": 502.50,
        "PED_FECHA": "2024-01-15 10:30:00",
        "idEmpresa": 1
      }
    ]
  }' | json_pp
echo ""

echo "✅ Tests completados"
