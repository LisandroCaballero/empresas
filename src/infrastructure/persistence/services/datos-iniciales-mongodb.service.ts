import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { MongoDBService } from './mongodb.service';
import { EmpresaPyme } from '../../../domain/entities/empresa-pyme.entity';
import { EmpresaCorporativa } from '../../../domain/entities/empresa-corporativa.entity';
import { Transferencia } from '../../../domain/entities/transferencia.entity';

@Injectable()
export class DatosInicialesMongoDBService implements OnApplicationBootstrap {
  constructor(private readonly mongoService: MongoDBService) {}

  async onApplicationBootstrap() {
    await this.inicializarDatosPruebaSiVacio();
  }

  async inicializarDatosPruebaSiVacio(): Promise<void> {
    const empresasCollection = this.mongoService.getEmpresasCollection();
    const transferenciasCollection =
      this.mongoService.getTransferenciasCollection();

    const empresasCount = await empresasCollection.countDocuments();
    const transferenciasCount = await transferenciasCollection.countDocuments();

    if (empresasCount === 0 && transferenciasCount === 0) {
      console.log('📦 Inicializando datos de prueba en MongoDB...');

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
      const haceQuinceDias = new Date(
        ahora.getTime() - 15 * 24 * 60 * 60 * 1000,
      );
      const haceCincoDias = new Date(ahora.getTime() - 5 * 24 * 60 * 60 * 1000);

      const empresa1 = new EmpresaPyme(
        '1',
        'Empresa Antigua 1',
        '20-12345678-9',
        haceDosMeses,
      );
      const empresa2 = new EmpresaCorporativa(
        '2',
        'Empresa Antigua 2',
        '20-23456789-0',
        haceDosMeses,
      );
      const empresa3 = new EmpresaPyme(
        '3',
        'Nueva Pyme',
        '20-34567890-1',
        haceUnMes,
      );
      const empresa4 = new EmpresaCorporativa(
        '4',
        'Nueva Corporativa',
        '20-45678901-2',
        haceQuinceDias,
      );

      const transferencia1 = new Transferencia(
        't1',
        '1',
        10000,
        haceDosMeses,
        'Transferencia antigua 1',
      );
      const transferencia2 = new Transferencia(
        't2',
        '2',
        20000,
        haceDosMeses,
        'Transferencia antigua 2',
      );
      const transferencia3 = new Transferencia(
        't3',
        '1',
        5000,
        haceQuinceDias,
        'Transferencia reciente 1',
      );
      const transferencia4 = new Transferencia(
        't4',
        '3',
        15000,
        haceQuinceDias,
        'Transferencia reciente 2',
      );
      const transferencia5 = new Transferencia(
        't5',
        '1',
        8000,
        haceCincoDias,
        'Transferencia reciente 3',
      );

      const empresasRepo = this.mongoService.getEmpresasCollection();
      await empresasRepo.insertMany([
        {
          id: empresa1.id,
          nombre: empresa1.nombre,
          cuit: empresa1.cuit,
          tipo: empresa1.getTipo(),
          fechaAdhesion: empresa1.fechaAdhesion,
        },
        {
          id: empresa2.id,
          nombre: empresa2.nombre,
          cuit: empresa2.cuit,
          tipo: empresa2.getTipo(),
          fechaAdhesion: empresa2.fechaAdhesion,
        },
        {
          id: empresa3.id,
          nombre: empresa3.nombre,
          cuit: empresa3.cuit,
          tipo: empresa3.getTipo(),
          fechaAdhesion: empresa3.fechaAdhesion,
        },
        {
          id: empresa4.id,
          nombre: empresa4.nombre,
          cuit: empresa4.cuit,
          tipo: empresa4.getTipo(),
          fechaAdhesion: empresa4.fechaAdhesion,
        },
      ]);

      const transferenciasRepo =
        this.mongoService.getTransferenciasCollection();
      await transferenciasRepo.insertMany([
        {
          id: transferencia1.id,
          empresaId: transferencia1.empresaId,
          monto: transferencia1.monto,
          fecha: transferencia1.fecha,
          descripcion: transferencia1.descripcion,
        },
        {
          id: transferencia2.id,
          empresaId: transferencia2.empresaId,
          monto: transferencia2.monto,
          fecha: transferencia2.fecha,
          descripcion: transferencia2.descripcion,
        },
        {
          id: transferencia3.id,
          empresaId: transferencia3.empresaId,
          monto: transferencia3.monto,
          fecha: transferencia3.fecha,
          descripcion: transferencia3.descripcion,
        },
        {
          id: transferencia4.id,
          empresaId: transferencia4.empresaId,
          monto: transferencia4.monto,
          fecha: transferencia4.fecha,
          descripcion: transferencia4.descripcion,
        },
        {
          id: transferencia5.id,
          empresaId: transferencia5.empresaId,
          monto: transferencia5.monto,
          fecha: transferencia5.fecha,
          descripcion: transferencia5.descripcion,
        },
      ]);

      console.log('✅ Datos de prueba inicializados en MongoDB');
      console.log(`📊 Empresas: 4`);
      console.log(`💸 Transferencias: 5`);
    } else {
      console.log(
        `ℹ️  MongoDB ya contiene datos (${empresasCount} empresas, ${transferenciasCount} transferencias)`,
      );
    }
  }
}
