import { Test, TestingModule } from '@nestjs/testing';
import { ObtenerEmpresasConTransferenciasUseCase } from './obtener-empresas-con-transferencias.use-case';
import { IEmpresaRepository } from '../../domain/repositories/empresa.repository.interface';
import { ITransferenciaRepository } from '../../domain/repositories/transferencia.repository.interface';
import { EmpresaPyme } from '../../domain/entities/empresa-pyme.entity';

describe('ObtenerEmpresasConTransferenciasUseCase', () => {
  let useCase: ObtenerEmpresasConTransferenciasUseCase;
  let empresaRepository: jest.Mocked<IEmpresaRepository>;
  let transferenciaRepository: jest.Mocked<ITransferenciaRepository>;

  beforeEach(async () => {
    const mockEmpresaRepository = {
      guardar: jest.fn(),
      buscarPorId: jest.fn(),
      buscarPorCuit: jest.fn(),
      obtenerAdheridasEnUltimoMes: jest.fn(),
      obtenerTodas: jest.fn(),
    };

    const mockTransferenciaRepository = {
      guardar: jest.fn(),
      buscarPorEmpresaId: jest.fn(),
      obtenerDelUltimoMes: jest.fn(),
      obtenerEmpresasIdsConTransferenciasEnUltimoMes: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ObtenerEmpresasConTransferenciasUseCase,
        {
          provide: 'IEmpresaRepository',
          useValue: mockEmpresaRepository,
        },
        {
          provide: 'ITransferenciaRepository',
          useValue: mockTransferenciaRepository,
        },
      ],
    }).compile();

    useCase = module.get<ObtenerEmpresasConTransferenciasUseCase>(
      ObtenerEmpresasConTransferenciasUseCase,
    );
    empresaRepository = module.get('IEmpresaRepository');
    transferenciaRepository = module.get('ITransferenciaRepository');
  });

  it('debería estar definido', () => {
    expect(useCase).toBeDefined();
  });

  it('debería obtener empresas con transferencias en el último mes', async () => {
    const ahora = new Date();
    const haceQuinceDias = new Date(ahora.getTime() - 15 * 24 * 60 * 60 * 1000);

    const empresasIds = ['1', '2'];
    const empresas = [
      new EmpresaPyme('1', 'Pyme 1', '20-11111111-1', haceQuinceDias),
      new EmpresaPyme('2', 'Pyme 2', '20-22222222-2', haceQuinceDias),
    ];

    transferenciaRepository.obtenerEmpresasIdsConTransferenciasEnUltimoMes.mockResolvedValue(
      empresasIds,
    );
    empresaRepository.buscarPorId.mockImplementation((id: string) => {
      const empresa = empresas.find((e) => e.id === id);
      return Promise.resolve(empresa || null);
    });

    const result = await useCase.ejecutar();

    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('1');
    expect(result[1].id).toBe('2');
    expect(
      transferenciaRepository.obtenerEmpresasIdsConTransferenciasEnUltimoMes,
    ).toHaveBeenCalled();
  });

  it('debería retornar array vacío si no hay empresas con transferencias', async () => {
    transferenciaRepository.obtenerEmpresasIdsConTransferenciasEnUltimoMes.mockResolvedValue(
      [],
    );

    const result = await useCase.ejecutar();

    expect(result).toHaveLength(0);
  });

  it('debería ignorar empresas que no existen', async () => {
    const empresasIds = ['1', '999'];
    const empresas = [
      new EmpresaPyme('1', 'Pyme 1', '20-11111111-1', new Date()),
    ];

    transferenciaRepository.obtenerEmpresasIdsConTransferenciasEnUltimoMes.mockResolvedValue(
      empresasIds,
    );
    empresaRepository.buscarPorId.mockImplementation((id: string) => {
      const empresa = empresas.find((e) => e.id === id);
      return Promise.resolve(empresa || null);
    });

    const result = await useCase.ejecutar();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });
});
