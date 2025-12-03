import { Injectable } from '@nestjs/common';
import { ITransferenciaRepository } from '../../../domain/repositories/transferencia.repository.interface';
import { Transferencia } from '../../../domain/entities/transferencia.entity';
import { JsonStorageService } from '../services/json-storage.service';

/**
 * Implementación del repositorio de transferencias usando archivo JSON
 */
@Injectable()
export class TransferenciaRepository implements ITransferenciaRepository {
  constructor(private readonly jsonStorage: JsonStorageService) {}

  async guardar(transferencia: Transferencia): Promise<void> {
    const transferenciaData = {
      id: transferencia.id,
      empresaId: transferencia.empresaId,
      monto: transferencia.monto,
      fecha: transferencia.fecha.toISOString(),
      descripcion: transferencia.descripcion,
    };
    await this.jsonStorage.guardarTransferencia(transferenciaData);
  }

  async buscarPorEmpresaId(empresaId: string): Promise<Transferencia[]> {
    const transferenciasData = await Promise.resolve(
      this.jsonStorage.buscarTransferenciasPorEmpresaId(empresaId),
    );
    return transferenciasData.map((data) => this.mapearDesdeData(data));
  }

  async obtenerDelUltimoMes(): Promise<Transferencia[]> {
    const transferenciasData = await Promise.resolve(
      this.jsonStorage.getTransferencias(),
    );
    const transferencias = transferenciasData.map((data) =>
      this.mapearDesdeData(data),
    );

    return transferencias.filter((transferencia) =>
      transferencia.fueRealizadaEnUltimoMes(),
    );
  }

  async obtenerEmpresasIdsConTransferenciasEnUltimoMes(): Promise<string[]> {
    const transferencias = await this.obtenerDelUltimoMes();
    const empresasIds = new Set<string>();

    for (const transferencia of transferencias) {
      empresasIds.add(transferencia.empresaId);
    }

    return Array.from(empresasIds);
  }

  /**
   * Mapea los datos del JSON a una entidad Transferencia
   */
  private mapearDesdeData(data: {
    id: string;
    empresaId: string;
    monto: number;
    fecha: string;
    descripcion?: string;
  }): Transferencia {
    return new Transferencia(
      data.id,
      data.empresaId,
      data.monto,
      new Date(data.fecha),
      data.descripcion,
    );
  }

  /**
   * Método auxiliar para inicializar datos de prueba
   * Ahora delega al servicio JSON
   */
  async inicializarDatosPrueba(): Promise<void> {
    await this.jsonStorage.inicializarDatosPruebaSiVacio();
  }
}
