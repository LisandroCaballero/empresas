/**
 * Script para inicializar datos de prueba en data.json
 * Ejecutar con: node scripts/inicializar-datos.js
 */

const fs = require('fs');
const path = require('path');

const dataFilePath = path.join(__dirname, '..', 'data.json');

// Calcular fechas relativas al momento actual
const ahora = new Date();
const haceDosMeses = new Date(
  ahora.getFullYear(),
  ahora.getMonth() - 2,
  ahora.getDate(),
);
const haceUnMes = new Date(
  ahora.getFullYear(),
  ahora.getMonth() - 1,
  ahora.getDate(),
);
const haceQuinceDias = new Date(ahora.getTime() - 15 * 24 * 60 * 60 * 1000);
const haceCincoDias = new Date(ahora.getTime() - 5 * 24 * 60 * 60 * 1000);

const datos = {
  empresas: [
    {
      id: '1',
      nombre: 'Empresa Antigua 1',
      cuit: '20-12345678-9',
      tipo: 'Pyme',
      fechaAdhesion: haceDosMeses.toISOString(),
    },
    {
      id: '2',
      nombre: 'Empresa Antigua 2',
      cuit: '20-23456789-0',
      tipo: 'Corporativa',
      fechaAdhesion: haceDosMeses.toISOString(),
    },
    {
      id: '3',
      nombre: 'Nueva Pyme',
      cuit: '20-34567890-1',
      tipo: 'Pyme',
      fechaAdhesion: haceUnMes.toISOString(),
    },
    {
      id: '4',
      nombre: 'Nueva Corporativa',
      cuit: '20-45678901-2',
      tipo: 'Corporativa',
      fechaAdhesion: haceQuinceDias.toISOString(),
    },
  ],
  transferencias: [
    {
      id: 't1',
      empresaId: '1',
      monto: 10000,
      fecha: haceDosMeses.toISOString(),
      descripcion: 'Transferencia antigua 1',
    },
    {
      id: 't2',
      empresaId: '2',
      monto: 20000,
      fecha: haceDosMeses.toISOString(),
      descripcion: 'Transferencia antigua 2',
    },
    {
      id: 't3',
      empresaId: '1',
      monto: 5000,
      fecha: haceQuinceDias.toISOString(),
      descripcion: 'Transferencia reciente 1',
    },
    {
      id: 't4',
      empresaId: '3',
      monto: 15000,
      fecha: haceQuinceDias.toISOString(),
      descripcion: 'Transferencia reciente 2',
    },
    {
      id: 't5',
      empresaId: '1',
      monto: 8000,
      fecha: haceCincoDias.toISOString(),
      descripcion: 'Transferencia reciente 3',
    },
  ],
};

try {
  fs.writeFileSync(dataFilePath, JSON.stringify(datos, null, 2), 'utf-8');
  console.log('✅ Datos de prueba inicializados correctamente en data.json');
  console.log(`📁 Archivo: ${dataFilePath}`);
  console.log(`📊 Empresas: ${datos.empresas.length}`);
  console.log(`💸 Transferencias: ${datos.transferencias.length}`);
} catch (error) {
  console.error('❌ Error al inicializar datos:', error.message);
  process.exit(1);
}

