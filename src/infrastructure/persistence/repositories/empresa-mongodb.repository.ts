import { Injectable } from '@nestjs/common';
import { IEmpresaRepository } from '../../../domain/repositories/empresa.repository.interface';
import { Empresa } from '../../../domain/entities/empresa.entity';
import { EmpresaPyme } from '../../../domain/entities/empresa-pyme.entity';
import { EmpresaCorporativa } from '../../../domain/entities/empresa-corporativa.entity';
import { MongoDBService } from '../services/mongodb.service';

interface EmpresaMongoData {
  id: string;
  nombre: string;
  cuit: string;
  tipo: string;
  fechaAdhesion: Date | string;
}

@Injectable()
export class EmpresaMongoDBRepository implements IEmpresaRepository {
  constructor(private readonly mongoService: MongoDBService) {}

  async guardar(empresa: Empresa): Promise<void> {
    const collection = this.mongoService.getEmpresasCollection();
    const empresaData = {
      id: empresa.id,
      nombre: empresa.nombre,
      cuit: empresa.cuit,
      tipo: empresa.getTipo(),
      fechaAdhesion: empresa.fechaAdhesion,
    };

    const result = await collection.updateOne(
      { id: empresa.id },
      { $set: empresaData },
      { upsert: true },
    );

    if (result.upsertedCount > 0) {
      console.log(
        `✅ Nueva empresa guardada en MongoDB: ${empresa.nombre} (${empresa.id})`,
      );
    } else if (result.modifiedCount > 0) {
      console.log(
        `🔄 Empresa actualizada en MongoDB: ${empresa.nombre} (${empresa.id})`,
      );
    } else {
      console.log(
        `ℹ️  Empresa ya existe en MongoDB: ${empresa.nombre} (${empresa.id})`,
      );
    }
  }

  async buscarPorId(id: string): Promise<Empresa | null> {
    const collection = this.mongoService.getEmpresasCollection();
    const empresaData = await collection.findOne({ id });

    if (!empresaData) {
      return null;
    }

    return this.mapearDesdeData(empresaData as unknown as EmpresaMongoData);
  }

  async buscarPorCuit(cuit: string): Promise<Empresa | null> {
    const collection = this.mongoService.getEmpresasCollection();
    const empresaData = await collection.findOne({ cuit });

    if (!empresaData) {
      return null;
    }

    return this.mapearDesdeData(empresaData as unknown as EmpresaMongoData);
  }

  async obtenerAdheridasEnUltimoMes(): Promise<Empresa[]> {
    const collection = this.mongoService.getEmpresasCollection();
    const ahora = new Date();
    const ultimoMes = new Date(
      ahora.getFullYear(),
      ahora.getMonth() - 1,
      ahora.getDate(),
    );

    const empresasData = await collection
      .find({
        fechaAdhesion: { $gte: ultimoMes },
      })
      .toArray();

    return empresasData.map((data) =>
      this.mapearDesdeData(data as unknown as EmpresaMongoData),
    );
  }

  async obtenerTodas(): Promise<Empresa[]> {
    const collection = this.mongoService.getEmpresasCollection();
    const empresasData = await collection.find({}).toArray();
    return empresasData.map((data) =>
      this.mapearDesdeData(data as unknown as EmpresaMongoData),
    );
  }

  private mapearDesdeData(data: EmpresaMongoData): Empresa {
    const fechaAdhesion =
      data.fechaAdhesion instanceof Date
        ? data.fechaAdhesion
        : new Date(data.fechaAdhesion);

    if (data.tipo === 'Pyme') {
      return new EmpresaPyme(data.id, data.nombre, data.cuit, fechaAdhesion);
    } else {
      return new EmpresaCorporativa(
        data.id,
        data.nombre,
        data.cuit,
        fechaAdhesion,
      );
    }
  }
}
