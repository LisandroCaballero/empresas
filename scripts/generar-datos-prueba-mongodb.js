/**
 * Script para generar datos de prueba en MongoDB
 * Genera 20 empresas adheridas en el último mes y 20 empresas con transferencias en el último mes
 * 
 * Ejecutar con: node scripts/generar-datos-prueba-mongodb.js
 */

const { MongoClient } = require('mongodb');

const uri =
  process.env.MONGODB_URI ||
  'mongodb+srv://lisandrocaballero13_db_user:UwhvWDGErQcoMaGu@cluster0.t7kdqwq.mongodb.net/?appName=Cluster0';
const dbName = process.env.MONGODB_DB_NAME || 'api-transferencias';

async function generarDatosPrueba() {
  const client = new MongoClient(uri);

  try {
    console.log('🔌 Conectando a MongoDB...');
    await client.connect();
    console.log('✅ Conectado a MongoDB');

    const db = client.db(dbName);
    const empresasCollection = db.collection('empresas');
    const transferenciasCollection = db.collection('transferencias');

    // Limpiar colecciones existentes
    console.log('🧹 Limpiando colecciones existentes...');
    await empresasCollection.deleteMany({});
    await transferenciasCollection.deleteMany({});
    console.log('✅ Colecciones limpiadas');

    // Calcular fechas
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
    const haceVeinteDias = new Date(ahora.getTime() - 20 * 24 * 60 * 60 * 1000);
    const haceQuinceDias = new Date(ahora.getTime() - 15 * 24 * 60 * 60 * 1000);
    const haceDiezDias = new Date(ahora.getTime() - 10 * 24 * 60 * 60 * 1000);
    const haceCincoDias = new Date(ahora.getTime() - 5 * 24 * 60 * 60 * 1000);
    const haceTresDias = new Date(ahora.getTime() - 3 * 24 * 60 * 60 * 1000);
    const ayer = new Date(ahora.getTime() - 1 * 24 * 60 * 60 * 1000);

    // Generar 20 empresas ADHERIDAS en el último mes
    console.log('📦 Generando 20 empresas adheridas en el último mes...');
    const empresasAdheridas = [];
    for (let i = 1; i <= 20; i++) {
      const fechaAdhesion = new Date(
        haceUnMes.getTime() + (i - 1) * 24 * 60 * 60 * 1000,
      );
      empresasAdheridas.push({
        id: `adherida-${i}`,
        nombre: `Empresa Adherida ${i}`,
        cuit: `20-${String(i).padStart(8, '0')}-${i % 10}`,
        tipo: i % 2 === 0 ? 'Pyme' : 'Corporativa',
        fechaAdhesion: fechaAdhesion,
      });
    }

    // Generar 20 empresas CON TRANSFERENCIAS en el último mes
    // (pueden ser diferentes o algunas pueden coincidir)
    console.log('💸 Generando 20 empresas con transferencias en el último mes...');
    const empresasConTransferencias = [];
    for (let i = 1; i <= 20; i++) {
      empresasConTransferencias.push({
        id: `transferencia-${i}`,
        nombre: `Empresa con Transferencias ${i}`,
        cuit: `30-${String(i).padStart(8, '0')}-${i % 10}`,
        tipo: i % 3 === 0 ? 'Corporativa' : 'Pyme',
        fechaAdhesion: haceDosMeses, // Se adhirieron hace más de un mes
      });
    }

    // Combinar todas las empresas (algunas pueden tener ambas características)
    const todasLasEmpresas = [...empresasAdheridas, ...empresasConTransferencias];

    // Insertar empresas
    console.log(`📊 Insertando ${todasLasEmpresas.length} empresas...`);
    await empresasCollection.insertMany(todasLasEmpresas);
    console.log('✅ Empresas insertadas');

    // Generar transferencias para las empresas "con transferencias"
    console.log('💸 Generando transferencias del último mes...');
    const transferencias = [];
    let transferenciaId = 1;

    // Para cada empresa "con transferencias", crear 1-3 transferencias en el último mes
    empresasConTransferencias.forEach((empresa, index) => {
      const numTransferencias = (index % 3) + 1; // 1, 2 o 3 transferencias por empresa

      for (let j = 0; j < numTransferencias; j++) {
        // Fechas distribuidas en el último mes
        const fechas = [haceVeinteDias, haceQuinceDias, haceDiezDias, haceCincoDias, haceTresDias, ayer];
        const fecha = fechas[j % fechas.length];

        transferencias.push({
          id: `t${transferenciaId}`,
          empresaId: empresa.id,
          monto: 1000 * (transferenciaId * 10 + j * 100),
          fecha: fecha,
          descripcion: `Transferencia ${j + 1} de ${empresa.nombre}`,
        });
        transferenciaId++;
      }
    });

    // También agregar algunas transferencias para empresas adheridas (para que algunas tengan ambas características)
    empresasAdheridas.slice(0, 10).forEach((empresa, index) => {
      const fecha = new Date(ahora.getTime() - (index + 1) * 2 * 24 * 60 * 60 * 1000);
      transferencias.push({
        id: `t${transferenciaId}`,
        empresaId: empresa.id,
        monto: 5000 * (index + 1),
        fecha: fecha,
        descripcion: `Transferencia de ${empresa.nombre}`,
      });
      transferenciaId++;
    });

    // Insertar transferencias
    console.log(`💸 Insertando ${transferencias.length} transferencias...`);
    await transferenciasCollection.insertMany(transferencias);
    console.log('✅ Transferencias insertadas');

    // Crear índices
    console.log('📇 Creando índices...');
    await empresasCollection.createIndex({ cuit: 1 }, { unique: true });
    await empresasCollection.createIndex({ fechaAdhesion: 1 });
    await transferenciasCollection.createIndex({ empresaId: 1 });
    await transferenciasCollection.createIndex({ fecha: 1 });
    console.log('✅ Índices creados');

    // Resumen
    console.log('\n📊 Resumen de datos generados:');
    console.log(`   ✅ ${empresasAdheridas.length} empresas adheridas en el último mes`);
    console.log(`   ✅ ${empresasConTransferencias.length} empresas con transferencias en el último mes`);
    console.log(`   ✅ ${transferencias.length} transferencias totales`);
    console.log(`   ✅ ${todasLasEmpresas.length} empresas totales`);
    console.log('\n🎯 Endpoints para probar:');
    console.log('   GET http://localhost:3000/empresas/adheridas');
    console.log('   GET http://localhost:3000/empresas/con-transferencias');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await client.close();
    console.log('\n🔌 Conexión cerrada');
  }
}

// Ejecutar
generarDatosPrueba()
  .then(() => {
    console.log('\n✅ Datos de prueba generados exitosamente');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error al generar datos:', error);
    process.exit(1);
  });

