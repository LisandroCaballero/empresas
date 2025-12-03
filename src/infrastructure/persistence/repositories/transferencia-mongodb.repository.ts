import { Injectable } from '@nestjs/common';
import { ITransferenciaRepository } from '../../../domain/repositories/transferencia.repository.interface';
import { Transferencia } from '../../../domain/entities/transferencia.entity';
import { MongoDBService } from '../services/mongodb.service';

interface TransferenciaMongoData {
  id: string;
  empresaId: string;
  monto: number;
  fecha: Date | string;
  descripcion?: string;
}

@Injectable()
export class TransferenciaMongoDBRepository implements ITransferenciaRepository {
  constructor(private readonly mongoService: MongoDBService) {}

  async guardar(transferencia: Transferencia): Promise<void> {
    const collection = this.mongoService.getTransferenciasCollection();
    const transferenciaData = {
      id: transferencia.id,
      empresaId: transferencia.empresaId,
      monto: transferencia.monto,
      fecha: transferencia.fecha,
      descripcion: transferencia.descripcion,
    };

    await collection.updateOne(
      { id: transferencia.id },
      { $set: transferenciaData },
      { upsert: true },
    );
  }

  async buscarPorEmpresaId(empresaId: string): Promise<Transferencia[]> {
    const collection = this.mongoService.getTransferenciasCollection();
    const transferenciasData = await collection.find({ empresaId }).toArray();

    return transferenciasData.map((data) =>
      this.mapearDesdeData(data as unknown as TransferenciaMongoData),
    );
  }

  async obtenerDelUltimoMes(): Promise<Transferencia[]> {
    const collection = this.mongoService.getTransferenciasCollection();
    const ahora = new Date();
    const ultimoMes = new Date(
      ahora.getFullYear(),
      ahora.getMonth() - 1,
      ahora.getDate(),
    );

    const transferenciasData = await collection
      .find({
        fecha: { $gte: ultimoMes },
      })
      .toArray();

    return transferenciasData.map((data) =>
      this.mapearDesdeData(data as unknown as TransferenciaMongoData),
    );
  }

  async obtenerEmpresasIdsConTransferenciasEnUltimoMes(): Promise<string[]> {
    const collection = this.mongoService.getTransferenciasCollection();
    const ahora = new Date();
    const ultimoMes = new Date(
      ahora.getFullYear(),
      ahora.getMonth() - 1,
      ahora.getDate(),
    );

    const empresasIds = (await collection.distinct('empresaId', {
      fecha: { $gte: ultimoMes },
    })) as string[];

    return empresasIds;
  }

  private mapearDesdeData(data: TransferenciaMongoData): Transferencia {
    const fecha =
      data.fecha instanceof Date ? data.fecha : new Date(data.fecha);

    return new Transferencia(
      data.id,
      data.empresaId,
      data.monto,
      fecha,
      data.descripcion,
    );
  }
}
