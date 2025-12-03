import { Injectable, Inject } from '@nestjs/common';
import { IEmpresaRepository } from '../../domain/repositories/empresa.repository.interface';
import { Empresa } from '../../domain/entities/empresa.entity';
import { EmpresaResponseDto } from '../dtos/empresa-response.dto';

@Injectable()
export class ObtenerEmpresasAdheridasUseCase {
  constructor(
    @Inject('IEmpresaRepository')
    private readonly empresaRepository: IEmpresaRepository,
  ) {}

  async ejecutar(): Promise<EmpresaResponseDto[]> {
    const empresas = await this.empresaRepository.obtenerAdheridasEnUltimoMes();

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
