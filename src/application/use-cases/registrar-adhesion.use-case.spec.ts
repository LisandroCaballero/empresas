import { Test, TestingModule } from '@nestjs/testing';
import { RegistrarAdhesionUseCase } from './registrar-adhesion.use-case';
import { IEmpresaRepository } from '../../domain/repositories/empresa.repository.interface';
import { EmpresaPyme } from '../../domain/entities/empresa-pyme.entity';
import { RegistrarAdhesionDto } from '../dtos/registrar-adhesion.dto';

describe('RegistrarAdhesionUseCase', () => {
  let useCase: RegistrarAdhesionUseCase;
  let empresaRepository: jest.Mocked<IEmpresaRepository>;

  beforeEach(async () => {
    const mockEmpresaRepository = {
      guardar: jest.fn(),
      buscarPorId: jest.fn(),
      buscarPorCuit: jest.fn(),
      obtenerAdheridasEnUltimoMes: jest.fn(),
      obtenerTodas: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegistrarAdhesionUseCase,
        {
          provide: 'IEmpresaRepository',
          useValue: mockEmpresaRepository,
        },
      ],
    }).compile();

    useCase = module.get<RegistrarAdhesionUseCase>(RegistrarAdhesionUseCase);
    empresaRepository = module.get('IEmpresaRepository');
  });

  it('debería estar definido', () => {
    expect(useCase).toBeDefined();
  });

  it('debería registrar una empresa Pyme correctamente', async () => {
    const dto: RegistrarAdhesionDto = {
      nombre: 'Mi Pyme',
      cuit: '20-12345678-9',
      tipo: 'Pyme',
    };

    empresaRepository.buscarPorCuit.mockResolvedValue(null);
    empresaRepository.guardar.mockResolvedValue(undefined);

    const result = await useCase.ejecutar(dto);

    expect(result.nombre).toBe('Mi Pyme');
    expect(result.cuit).toBe('20-12345678-9');
    expect(result.tipo).toBe('Pyme');
    expect(result.id).toBeDefined();
    expect(result.fechaAdhesion).toBeInstanceOf(Date);
    expect(empresaRepository.buscarPorCuit).toHaveBeenCalledWith(
      '20-12345678-9',
    );
    expect(empresaRepository.guardar).toHaveBeenCalled();
  });

  it('debería registrar una empresa Corporativa correctamente', async () => {
    const dto: RegistrarAdhesionDto = {
      nombre: 'Mi Corporativa',
      cuit: '20-98765432-1',
      tipo: 'Corporativa',
    };

    empresaRepository.buscarPorCuit.mockResolvedValue(null);
    empresaRepository.guardar.mockResolvedValue(undefined);

    const result = await useCase.ejecutar(dto);

    expect(result.nombre).toBe('Mi Corporativa');
    expect(result.cuit).toBe('20-98765432-1');
    expect(result.tipo).toBe('Corporativa');
    expect(empresaRepository.guardar).toHaveBeenCalled();
  });

  it('debería lanzar error si el CUIT ya existe', async () => {
    const dto: RegistrarAdhesionDto = {
      nombre: 'Mi Pyme',
      cuit: '20-12345678-9',
      tipo: 'Pyme',
    };

    const empresaExistente = new EmpresaPyme(
      '1',
      'Otra Pyme',
      '20-12345678-9',
      new Date(),
    );
    empresaRepository.buscarPorCuit.mockResolvedValue(empresaExistente);

    await expect(useCase.ejecutar(dto)).rejects.toThrow(
      'Ya existe una empresa con el CUIT 20-12345678-9',
    );
    expect(empresaRepository.guardar).not.toHaveBeenCalled();
  });

  it('debería lanzar error si el tipo es inválido', async () => {
    const dto = {
      nombre: 'Mi Empresa',
      cuit: '20-12345678-9',
      tipo: 'InvalidType',
    } as any;

    empresaRepository.buscarPorCuit.mockResolvedValue(null);

    await expect(useCase.ejecutar(dto)).rejects.toThrow(
      'Tipo de empresa inválido: InvalidType',
    );
  });
});
