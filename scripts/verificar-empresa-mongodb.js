/**
 * Script para verificar una empresa específica en MongoDB
 * 
 * Uso: node scripts/verificar-empresa-mongodb.js <cuit|id>
 * Ejemplo: node scripts/verificar-empresa-mongodb.js 20-30505080-1
 */

const { MongoClient } = require('mongodb');

const uri =
  process.env.MONGODB_URI ||
  'mongodb+srv://lisandrocaballero13_db_user:UwhvWDGErQcoMaGu@cluster0.t7kdqwq.mongodb.net/?appName=Cluster0';
const dbName = process.env.MONGODB_DB_NAME || 'api-transferencias';

async function verificarEmpresa(busqueda) {
  const client = new MongoClient(uri);

  try {
    console.log('🔌 Conectando a MongoDB...');
    await client.connect();
    console.log('✅ Conectado a MongoDB\n');

    const db = client.db(dbName);
    const empresasCollection = db.collection('empresas');

    // Intentar buscar por CUIT o ID
    let empresa = await empresasCollection.findOne({ cuit: busqueda });
    if (!empresa) {
      empresa = await empresasCollection.findOne({ id: busqueda });
    }

    if (empresa) {
      console.log('✅ EMPRESA ENCONTRADA EN MONGODB:');
      console.log('='.repeat(80));
      console.log(`   ID: ${empresa.id}`);
      console.log(`   Nombre: ${empresa.nombre}`);
      console.log(`   CUIT: ${empresa.cuit}`);
      console.log(`   Tipo: ${empresa.tipo}`);
      console.log(`   Fecha Adhesión: ${new Date(empresa.fechaAdhesion).toLocaleString('es-AR')}`);
      console.log(`   Fecha Adhesión (ISO): ${empresa.fechaAdhesion}`);
    } else {
      console.log(`❌ No se encontró ninguna empresa con CUIT o ID: ${busqueda}`);
      console.log('\n📋 Empresas recientes en MongoDB:');
      const recientes = await empresasCollection
        .find({})
        .sort({ fechaAdhesion: -1 })
        .limit(5)
        .toArray();
      
      recientes.forEach((emp, index) => {
        console.log(`   ${index + 1}. ${emp.nombre} - CUIT: ${emp.cuit} - ID: ${emp.id}`);
      });
    }

    // Mostrar total
    const total = await empresasCollection.countDocuments();
    console.log(`\n📊 Total de empresas en MongoDB: ${total}`);

  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await client.close();
    console.log('\n🔌 Conexión cerrada');
  }
}

// Obtener argumento de línea de comandos
const busqueda = process.argv[2];

if (!busqueda) {
  console.log('❌ Debes proporcionar un CUIT o ID para buscar');
  console.log('Uso: node scripts/verificar-empresa-mongodb.js <cuit|id>');
  console.log('Ejemplo: node scripts/verificar-empresa-mongodb.js 20-30505080-1');
  process.exit(1);
}

verificarEmpresa(busqueda)
  .then(() => {
    console.log('\n✅ Verificación completada');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error al verificar:', error);
    process.exit(1);
  });

