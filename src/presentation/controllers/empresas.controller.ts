import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { ObtenerEmpresasConTransferenciasUseCase } from '../../application/use-cases/obtener-empresas-con-transferencias.use-case';
import { ObtenerEmpresasAdheridasUseCase } from '../../application/use-cases/obtener-empresas-adheridas.use-case';
import { RegistrarAdhesionUseCase } from '../../application/use-cases/registrar-adhesion.use-case';
import { EmpresaResponseDto } from '../../application/dtos/empresa-response.dto';
import { RegistrarAdhesionDto } from '../../application/dtos/registrar-adhesion.dto';

@Controller('empresas')
export class EmpresasController {
  constructor(
    private readonly obtenerEmpresasConTransferenciasUseCase: ObtenerEmpresasConTransferenciasUseCase,
    private readonly obtenerEmpresasAdheridasUseCase: ObtenerEmpresasAdheridasUseCase,
    private readonly registrarAdhesionUseCase: RegistrarAdhesionUseCase,
  ) {}

  @Get('con-transferencias')
  async obtenerEmpresasConTransferencias(): Promise<EmpresaResponseDto[]> {
    try {
      return await this.obtenerEmpresasConTransferenciasUseCase.ejecutar();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Error al obtener empresas con transferencias';
      throw new HttpException(message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('adheridas')
  async obtenerEmpresasAdheridas(): Promise<EmpresaResponseDto[]> {
    try {
      return await this.obtenerEmpresasAdheridasUseCase.ejecutar();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Error al obtener empresas adheridas';
      throw new HttpException(message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('adhesion')
  @HttpCode(HttpStatus.CREATED)
  async registrarAdhesion(
    @Body() dto: RegistrarAdhesionDto,
  ): Promise<EmpresaResponseDto> {
    try {
      if (!dto.nombre || !dto.cuit || !dto.tipo) {
        throw new HttpException(
          'Faltan campos requeridos: nombre, cuit, tipo',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (dto.tipo !== 'Pyme' && dto.tipo !== 'Corporativa') {
        throw new HttpException(
          'El tipo debe ser "Pyme" o "Corporativa"',
          HttpStatus.BAD_REQUEST,
        );
      }

      return await this.registrarAdhesionUseCase.ejecutar(dto);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      if (error instanceof Error) {
        const message = error.message;
        if (message.includes('Ya existe') || message.includes('inválido')) {
          throw new HttpException(message, HttpStatus.BAD_REQUEST);
        }
        throw new HttpException(
          message || 'Error al registrar adhesión',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
      throw new HttpException(
        'Error al registrar adhesión',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
