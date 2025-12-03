/**
 * Script para consultar y mostrar los datos en MongoDB
 * 
 * Ejecutar con: node scripts/consultar-mongodb.js
 */

const { MongoClient } = require('mongodb');

const uri =
  process.env.MONGODB_URI ||
  'mongodb+srv://lisandrocaballero13_db_user:UwhvWDGErQcoMaGu@cluster0.t7kdqwq.mongodb.net/?appName=Cluster0';
const dbName = process.env.MONGODB_DB_NAME || 'api-transferencias';

async function consultarDatos() {
  const client = new MongoClient(uri);

  try {
    console.log('🔌 Conectando a MongoDB...');
    await client.connect();
    console.log('✅ Conectado a MongoDB\n');

    const db = client.db(dbName);
    const empresasCollection = db.collection('empresas');
    const transferenciasCollection = db.collection('transferencias');

    // Contar documentos
    const totalEmpresas = await empresasCollection.countDocuments();
    const totalTransferencias = await transferenciasCollection.countDocuments();

    console.log('📊 RESUMEN:');
    console.log(`   Empresas: ${totalEmpresas}`);
    console.log(`   Transferencias: ${totalTransferencias}\n`);

    // Mostrar todas las empresas
    console.log('🏢 EMPRESAS:');
    console.log('='.repeat(80));
    const empresas = await empresasCollection.find({}).sort({ fechaAdhesion: -1 }).toArray();
    
    if (empresas.length === 0) {
      console.log('   No hay empresas en la base de datos');
    } else {
      empresas.forEach((empresa, index) => {
        console.log(`\n${index + 1}. ${empresa.nombre}`);
        console.log(`   ID: ${empresa.id}`);
        console.log(`   CUIT: ${empresa.cuit}`);
        console.log(`   Tipo: ${empresa.tipo}`);
        console.log(`   Fecha Adhesión: ${new Date(empresa.fechaAdhesion).toLocaleString('es-AR')}`);
      });
    }

    // Mostrar transferencias recientes
    console.log('\n\n💸 TRANSFERENCIAS (últimas 10):');
    console.log('='.repeat(80));
    const transferencias = await transferenciasCollection
      .find({})
      .sort({ fecha: -1 })
      .limit(10)
      .toArray();

    if (transferencias.length === 0) {
      console.log('   No hay transferencias en la base de datos');
    } else {
      transferencias.forEach((transferencia, index) => {
        console.log(`\n${index + 1}. ${transferencia.descripcion || 'Sin descripción'}`);
        console.log(`   ID: ${transferencia.id}`);
        console.log(`   Empresa ID: ${transferencia.empresaId}`);
        console.log(`   Monto: $${transferencia.monto.toLocaleString('es-AR')}`);
        console.log(`   Fecha: ${new Date(transferencia.fecha).toLocaleString('es-AR')}`);
      });
    }

    // Estadísticas
    console.log('\n\n📈 ESTADÍSTICAS:');
    console.log('='.repeat(80));
    
    const ahora = new Date();
    const ultimoMes = new Date(
      ahora.getFullYear(),
      ahora.getMonth() - 1,
      ahora.getDate(),
    );

    const empresasAdheridasUltimoMes = await empresasCollection.countDocuments({
      fechaAdhesion: { $gte: ultimoMes },
    });

    const transferenciasUltimoMes = await transferenciasCollection.countDocuments({
      fecha: { $gte: ultimoMes },
    });

    const empresasConTransferencias = await transferenciasCollection.distinct('empresaId', {
      fecha: { $gte: ultimoMes },
    });

    console.log(`   Empresas adheridas en el último mes: ${empresasAdheridasUltimoMes}`);
    console.log(`   Transferencias en el último mes: ${transferenciasUltimoMes}`);
    console.log(`   Empresas con transferencias en el último mes: ${empresasConTransferencias.length}`);

    // Empresas por tipo
    const pymes = await empresasCollection.countDocuments({ tipo: 'Pyme' });
    const corporativas = await empresasCollection.countDocuments({ tipo: 'Corporativa' });
    console.log(`   Pymes: ${pymes}`);
    console.log(`   Corporativas: ${corporativas}`);

  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await client.close();
    console.log('\n🔌 Conexión cerrada');
  }
}

// Ejecutar
consultarDatos()
  .then(() => {
    console.log('\n✅ Consulta completada');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error al consultar:', error);
    process.exit(1);
  });

