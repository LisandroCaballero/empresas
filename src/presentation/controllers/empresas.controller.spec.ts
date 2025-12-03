import { Test, TestingModule } from '@nestjs/testing';
import { EmpresasController } from './empresas.controller';
import { ObtenerEmpresasConTransferenciasUseCase } from '../../application/use-cases/obtener-empresas-con-transferencias.use-case';
import { ObtenerEmpresasAdheridasUseCase } from '../../application/use-cases/obtener-empresas-adheridas.use-case';
import { RegistrarAdhesionUseCase } from '../../application/use-cases/registrar-adhesion.use-case';
import { EmpresaResponseDto } from '../../application/dtos/empresa-response.dto';
import { RegistrarAdhesionDto } from '../../application/dtos/registrar-adhesion.dto';

describe('EmpresasController', () => {
  let controller: EmpresasController;
  let obtenerEmpresasConTransferenciasUseCase: jest.Mocked<ObtenerEmpresasConTransferenciasUseCase>;
  let obtenerEmpresasAdheridasUseCase: jest.Mocked<ObtenerEmpresasAdheridasUseCase>;
  let registrarAdhesionUseCase: jest.Mocked<RegistrarAdhesionUseCase>;

  beforeEach(async () => {
    const mockObtenerEmpresasConTransferenciasUseCase = {
      ejecutar: jest.fn(),
    };

    const mockObtenerEmpresasAdheridasUseCase = {
      ejecutar: jest.fn(),
    };

    const mockRegistrarAdhesionUseCase = {
      ejecutar: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmpresasController],
      providers: [
        {
          provide: ObtenerEmpresasConTransferenciasUseCase,
          useValue: mockObtenerEmpresasConTransferenciasUseCase,
        },
        {
          provide: ObtenerEmpresasAdheridasUseCase,
          useValue: mockObtenerEmpresasAdheridasUseCase,
        },
        {
          provide: RegistrarAdhesionUseCase,
          useValue: mockRegistrarAdhesionUseCase,
        },
      ],
    }).compile();

    controller = module.get<EmpresasController>(EmpresasController);
    obtenerEmpresasConTransferenciasUseCase = module.get(
      ObtenerEmpresasConTransferenciasUseCase,
    );
    obtenerEmpresasAdheridasUseCase = module.get(
      ObtenerEmpresasAdheridasUseCase,
    );
    registrarAdhesionUseCase = module.get(RegistrarAdhesionUseCase);
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('obtenerEmpresasConTransferencias', () => {
    it('debería retornar empresas con transferencias en el último mes', async () => {
      const empresasMock: EmpresaResponseDto[] = [
        {
          id: '1',
          nombre: 'Empresa 1',
          cuit: '20-12345678-9',
          tipo: 'Pyme',
          fechaAdhesion: new Date(),
        },
      ];

      obtenerEmpresasConTransferenciasUseCase.ejecutar.mockResolvedValue(
        empresasMock,
      );

      const result = await controller.obtenerEmpresasConTransferencias();

      expect(result).toEqual(empresasMock);
      expect(
        obtenerEmpresasConTransferenciasUseCase.ejecutar,
      ).toHaveBeenCalled();
    });

    it('debería retornar array vacío si no hay empresas', async () => {
      obtenerEmpresasConTransferenciasUseCase.ejecutar.mockResolvedValue([]);

      const result = await controller.obtenerEmpresasConTransferencias();

      expect(result).toEqual([]);
    });
  });

  describe('obtenerEmpresasAdheridas', () => {
    it('debería retornar empresas adheridas en el último mes', async () => {
      const empresasMock: EmpresaResponseDto[] = [
        {
          id: '3',
          nombre: 'Nueva Pyme',
          cuit: '20-34567890-1',
          tipo: 'Pyme',
          fechaAdhesion: new Date(),
        },
      ];

      obtenerEmpresasAdheridasUseCase.ejecutar.mockResolvedValue(empresasMock);

      const result = await controller.obtenerEmpresasAdheridas();

      expect(result).toEqual(empresasMock);
      expect(obtenerEmpresasAdheridasUseCase.ejecutar).toHaveBeenCalled();
    });
  });

  describe('registrarAdhesion', () => {
    it('debería registrar una empresa Pyme correctamente', async () => {
      const dto: RegistrarAdhesionDto = {
        nombre: 'Mi Nueva Pyme',
        cuit: '20-99999999-9',
        tipo: 'Pyme',
      };

      const empresaResponse: EmpresaResponseDto = {
        id: 'uuid-generado',
        nombre: 'Mi Nueva Pyme',
        cuit: '20-99999999-9',
        tipo: 'Pyme',
        fechaAdhesion: new Date(),
      };

      registrarAdhesionUseCase.ejecutar.mockResolvedValue(empresaResponse);

      const result = await controller.registrarAdhesion(dto);

      expect(result).toEqual(empresaResponse);
      expect(registrarAdhesionUseCase.ejecutar).toHaveBeenCalledWith(dto);
    });

    it('debería registrar una empresa Corporativa correctamente', async () => {
      const dto: RegistrarAdhesionDto = {
        nombre: 'Mi Nueva Corporativa',
        cuit: '20-88888888-8',
        tipo: 'Corporativa',
      };

      const empresaResponse: EmpresaResponseDto = {
        id: 'uuid-generado',
        nombre: 'Mi Nueva Corporativa',
        cuit: '20-88888888-8',
        tipo: 'Corporativa',
        fechaAdhesion: new Date(),
      };

      registrarAdhesionUseCase.ejecutar.mockResolvedValue(empresaResponse);

      const result = await controller.registrarAdhesion(dto);

      expect(result).toEqual(empresaResponse);
      expect(result.tipo).toBe('Corporativa');
    });

    it('debería propagar errores del caso de uso', async () => {
      const dto: RegistrarAdhesionDto = {
        nombre: 'Mi Empresa',
        cuit: '20-12345678-9',
        tipo: 'Pyme',
      };

      const error = new Error(
        'Ya existe una empresa con el CUIT 20-12345678-9',
      );
      registrarAdhesionUseCase.ejecutar.mockRejectedValue(error);

      await expect(controller.registrarAdhesion(dto)).rejects.toThrow(error);
    });
  });
});
