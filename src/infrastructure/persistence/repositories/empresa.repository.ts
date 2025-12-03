import { Injectable } from '@nestjs/common';
import { IEmpresaRepository } from '../../../domain/repositories/empresa.repository.interface';
import { Empresa } from '../../../domain/entities/empresa.entity';
import { EmpresaPyme } from '../../../domain/entities/empresa-pyme.entity';
import { EmpresaCorporativa } from '../../../domain/entities/empresa-corporativa.entity';
import { JsonStorageService } from '../services/json-storage.service';

/**
 * Implementación del repositorio de empresas usando archivo JSON
 */
@Injectable()
export class EmpresaRepository implements IEmpresaRepository {
  constructor(private readonly jsonStorage: JsonStorageService) {}

  async guardar(empresa: Empresa): Promise<void> {
    const empresaData = {
      id: empresa.id,
      nombre: empresa.nombre,
      cuit: empresa.cuit,
      tipo: empresa.getTipo() as 'Pyme' | 'Corporativa',
      fechaAdhesion: empresa.fechaAdhesion.toISOString(),
    };
    await this.jsonStorage.guardarEmpresa(empresaData);
  }

  async buscarPorId(id: string): Promise<Empresa | null> {
    const empresaData = await Promise.resolve(
      this.jsonStorage.buscarEmpresaPorId(id),
    );
    if (!empresaData) {
      return null;
    }
    return this.mapearDesdeData(empresaData);
  }

  async buscarPorCuit(cuit: string): Promise<Empresa | null> {
    const empresaData = await Promise.resolve(
      this.jsonStorage.buscarEmpresaPorCuit(cuit),
    );
    if (!empresaData) {
      return null;
    }
    return this.mapearDesdeData(empresaData);
  }

  async obtenerAdheridasEnUltimoMes(): Promise<Empresa[]> {
    const empresasData = await Promise.resolve(this.jsonStorage.getEmpresas());
    const empresas: Empresa[] = empresasData.map((data) =>
      this.mapearDesdeData(data),
    );

    return empresas.filter((empresa) => empresa.seAdhirioEnUltimoMes());
  }

  async obtenerTodas(): Promise<Empresa[]> {
    const empresasData = await Promise.resolve(this.jsonStorage.getEmpresas());
    return empresasData.map((data) => this.mapearDesdeData(data));
  }

  /**
   * Mapea los datos del JSON a una entidad Empresa
   */
  private mapearDesdeData(data: {
    id: string;
    nombre: string;
    cuit: string;
    tipo: 'Pyme' | 'Corporativa';
    fechaAdhesion: string;
  }): Empresa {
    const fechaAdhesion = new Date(data.fechaAdhesion);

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

  /**
   * Método auxiliar para inicializar datos de prueba
   * Ahora delega al servicio JSON
   */
  async inicializarDatosPrueba(): Promise<void> {
    await this.jsonStorage.inicializarDatosPruebaSiVacio();
  }
}
