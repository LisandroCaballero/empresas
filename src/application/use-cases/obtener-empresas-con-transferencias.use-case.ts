import { Injectable, Inject } from '@nestjs/common';
import { IEmpresaRepository } from '../../domain/repositories/empresa.repository.interface';
import { ITransferenciaRepository } from '../../domain/repositories/transferencia.repository.interface';
import { Empresa } from '../../domain/entities/empresa.entity';
import { EmpresaResponseDto } from '../dtos/empresa-response.dto';

@Injectable()
export class ObtenerEmpresasConTransferenciasUseCase {
  constructor(
    @Inject('IEmpresaRepository')
    private readonly empresaRepository: IEmpresaRepository,
    @Inject('ITransferenciaRepository')
    private readonly transferenciaRepository: ITransferenciaRepository,
  ) {}

  async ejecutar(): Promise<EmpresaResponseDto[]> {
    const empresasIds =
      await this.transferenciaRepository.obtenerEmpresasIdsConTransferenciasEnUltimoMes();

    const empresas: Empresa[] = [];
    for (const empresaId of empresasIds) {
      const empresa = await this.empresaRepository.buscarPorId(empresaId);
      if (empresa) {
        empresas.push(empresa);
      }
    }

    return empresas.map((empresa) => this.mapearADto(empresa));
  }

  private mapearADto(empresa: Empresa): EmpresaResponseDto {
    return {
      id: empresa.id,
      nombre: empresa.nombre,
      cuit: empresa.cuit,
      tipo: empresa.getTipo(),
      fechaAdhesion: empresa.fechaAdhesion,
    };
  }
}
