import { Injectable, Inject } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { IEmpresaRepository } from '../../domain/repositories/empresa.repository.interface';
import { Empresa } from '../../domain/entities/empresa.entity';
import { EmpresaPyme } from '../../domain/entities/empresa-pyme.entity';
import { EmpresaCorporativa } from '../../domain/entities/empresa-corporativa.entity';
import { RegistrarAdhesionDto } from '../dtos/registrar-adhesion.dto';
import { EmpresaResponseDto } from '../dtos/empresa-response.dto';

@Injectable()
export class RegistrarAdhesionUseCase {
  constructor(
    @Inject('IEmpresaRepository')
    private readonly empresaRepository: IEmpresaRepository,
  ) {}

  async ejecutar(dto: RegistrarAdhesionDto): Promise<EmpresaResponseDto> {
    const empresaExistente = await this.empresaRepository.buscarPorCuit(
      dto.cuit,
    );
    if (empresaExistente) {
      throw new Error(`Ya existe una empresa con el CUIT ${dto.cuit}`);
    }

    const id = randomUUID();
    const fechaAdhesion = new Date();

    let empresa: Empresa;
    if (dto.tipo === 'Pyme') {
      empresa = new EmpresaPyme(id, dto.nombre, dto.cuit, fechaAdhesion);
    } else if (dto.tipo === 'Corporativa') {
      empresa = new EmpresaCorporativa(id, dto.nombre, dto.cuit, fechaAdhesion);
    } else {
      throw new Error(`Tipo de empresa inválido: ${String(dto.tipo)}`);
    }

    await this.empresaRepository.guardar(empresa);

    return {
      id: empresa.id,
      nombre: empresa.nombre,
      cuit: empresa.cuit,
      tipo: empresa.getTipo(),
      fechaAdhesion: empresa.fechaAdhesion,
    };
  }
}
