export abstract class Empresa {
  constructor(
    public readonly id: string,
    public readonly nombre: string,
    public readonly cuit: string,
    public readonly fechaAdhesion: Date,
  ) {
    this.validar();
  }

  abstract getTipo(): string;

  private validar(): void {
    if (!this.id || this.id.trim() === '') {
      throw new Error('El ID de la empresa es requerido');
    }
    if (!this.nombre || this.nombre.trim() === '') {
      throw new Error('El nombre de la empresa es requerido');
    }
    if (!this.cuit || this.cuit.trim() === '') {
      throw new Error('El CUIT de la empresa es requerido');
    }
    if (!this.fechaAdhesion) {
      throw new Error('La fecha de adhesión es requerida');
    }
  }

  seAdhirioEnUltimoMes(): boolean {
    const ahora = new Date();
    const ultimoMes = new Date(
      ahora.getFullYear(),
      ahora.getMonth() - 1,
      ahora.getDate(),
    );
    return this.fechaAdhesion >= ultimoMes;
  }
}
