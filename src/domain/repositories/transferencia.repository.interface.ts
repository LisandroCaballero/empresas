import { Transferencia } from '../entities/transferencia.entity';

/**
 * Interfaz del repositorio de transferencias
 * Define el contrato para la persistencia de transferencias
 */
export interface ITransferenciaRepository {
  /**
   * Guarda una transferencia
   */
  guardar(transferencia: Transferencia): Promise<void>;

  /**
   * Busca transferencias por ID de empresa
   */
  buscarPorEmpresaId(empresaId: string): Promise<Transferencia[]>;

  /**
   * Obtiene todas las transferencias realizadas en el último mes
   */
  obtenerDelUltimoMes(): Promise<Transferencia[]>;

  /**
   * Obtiene los IDs únicos de empresas que realizaron transferencias en el último mes
   */
  obtenerEmpresasIdsConTransferenciasEnUltimoMes(): Promise<string[]>;
}
