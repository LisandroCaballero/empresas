import { Empresa } from './empresa.entity';

export class EmpresaPyme extends Empresa {
  constructor(id: string, nombre: string, cuit: string, fechaAdhesion: Date) {
    super(id, nombre, cuit, fechaAdhesion);
  }

  getTipo(): string {
    return 'Pyme';
  }
}
