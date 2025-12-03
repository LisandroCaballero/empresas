import { Test, TestingModule } from '@nestjs/testing';
import { ObtenerEmpresasAdheridasUseCase } from './obtener-empresas-adheridas.use-case';
import { IEmpresaRepository } from '../../domain/repositories/empresa.repository.interface';
import { EmpresaPyme } from '../../domain/entities/empresa-pyme.entity';
import { EmpresaCorporativa } from '../../domain/entities/empresa-corporativa.entity';

describe('ObtenerEmpresasAdheridasUseCase', () => {
  let useCase: ObtenerEmpresasAdheridasUseCase;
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
        ObtenerEmpresasAdheridasUseCase,
        {
          provide: 'IEmpresaRepository',
          useValue: mockEmpresaRepository,
        },
      ],
    }).compile();

    useCase = module.get<ObtenerEmpresasAdheridasUseCase>(
      ObtenerEmpresasAdheridasUseCase,
    );
    empresaRepository = module.get('IEmpresaRepository');
  });

  it('debería estar definido', () => {
    expect(useCase).toBeDefined();
  });

  it('debería obtener empresas adheridas en el último mes', async () => {
    const ahora = new Date();
    const haceQuinceDias = new Date(ahora.getTime() - 15 * 24 * 60 * 60 * 1000);

    const empresas = [
      new EmpresaPyme('1', 'Pyme 1', '20-11111111-1', haceQuinceDias),
      new EmpresaCorporativa(
        '2',
        'Corporativa 1',
        '20-22222222-2',
        haceQuinceDias,
      ),
    ];

    empresaRepository.obtenerAdheridasEnUltimoMes.mockResolvedValue(empresas);

    const result = await useCase.ejecutar();

    expect(result).toHaveLength(2);
    expect(result[0].nombre).toBe('Pyme 1');
    expect(result[0].tipo).toBe('Pyme');
    expect(result[1].nombre).toBe('Corporativa 1');
    expect(result[1].tipo).toBe('Corporativa');
    expect(empresaRepository.obtenerAdheridasEnUltimoMes).toHaveBeenCalled();
  });

  it('debería retornar array vacío si no hay empresas adheridas', async () => {
    empresaRepository.obtenerAdheridasEnUltimoMes.mockResolvedValue([]);

    const result = await useCase.ejecutar();

    expect(result).toHaveLength(0);
  });
});
