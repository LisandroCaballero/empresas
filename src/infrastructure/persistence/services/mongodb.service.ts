import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { MongoClient, Db, Collection } from 'mongodb';

@Injectable()
export class MongoDBService implements OnModuleInit, OnModuleDestroy {
  private client: MongoClient;
  private db: Db;
  private readonly uri: string;
  private readonly dbName: string;

  constructor() {
    this.uri =
      process.env.MONGODB_URI ||
      'mongodb+srv://lisandrocaballero13_db_user:UwhvWDGErQcoMaGu@cluster0.t7kdqwq.mongodb.net/?appName=Cluster0';
    this.dbName = process.env.MONGODB_DB_NAME || 'api-transferencias';
  }

  async onModuleInit() {
    try {
      this.client = new MongoClient(this.uri);
      await this.client.connect();
      this.db = this.client.db(this.dbName);
      console.log('✅ Conectado a MongoDB exitosamente');
      console.log(`📊 Base de datos: ${this.dbName}`);

      await this.inicializarIndices();
    } catch (error) {
      console.error('❌ Error al conectar a MongoDB:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.close();
      console.log('🔌 Conexión a MongoDB cerrada');
    }
  }

  isConnected(): boolean {
    return this.db !== undefined && this.client !== undefined;
  }

  getEmpresasCollection(): Collection {
    if (!this.db) {
      throw new Error(
        'MongoDB no está conectado. Asegúrate de que onModuleInit se haya completado.',
      );
    }
    return this.db.collection('empresas');
  }

  getTransferenciasCollection(): Collection {
    if (!this.db) {
      throw new Error(
        'MongoDB no está conectado. Asegúrate de que onModuleInit se haya completado.',
      );
    }
    return this.db.collection('transferencias');
  }

  private async inicializarIndices(): Promise<void> {
    try {
      const empresasCollection = this.getEmpresasCollection();
      await empresasCollection.createIndex({ cuit: 1 }, { unique: true });
      await empresasCollection.createIndex({ fechaAdhesion: 1 });

      const transferenciasCollection = this.getTransferenciasCollection();
      await transferenciasCollection.createIndex({ empresaId: 1 });
      await transferenciasCollection.createIndex({ fecha: 1 });

      console.log('✅ Índices de MongoDB inicializados');
    } catch (error) {
      console.warn('⚠️  Error al crear índices (puede que ya existan):', error);
    }
  }
}
