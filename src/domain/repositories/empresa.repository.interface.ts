import { Empresa } from '../entities/empresa.entity';

export interface IEmpresaRepository {
  guardar(empresa: Empresa): Promise<void>;
  buscarPorId(id: string): Promise<Empresa | null>;
  buscarPorCuit(cuit: string): Promise<Empresa | null>;
  obtenerAdheridasEnUltimoMes(): Promise<Empresa[]>;
  obtenerTodas(): Promise<Empresa[]>;
}
