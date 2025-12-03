export class Transferencia {
  constructor(
    public readonly id: string,
    public readonly empresaId: string,
    public readonly monto: number,
    public readonly fecha: Date,
    public readonly descripcion?: string,
  ) {
    this.validar();
  }

  private validar(): void {
    if (!this.id || this.id.trim() === '') {
      throw new Error('El ID de la transferencia es requerido');
    }
    if (!this.empresaId || this.empresaId.trim() === '') {
      throw new Error('El ID de la empresa es requerido');
    }
    if (this.monto <= 0) {
      throw new Error('El monto debe ser mayor a cero');
    }
    if (!this.fecha) {
      throw new Error('La fecha de la transferencia es requerida');
    }
  }

  fueRealizadaEnUltimoMes(): boolean {
    const ahora = new Date();
    const ultimoMes = new Date(
      ahora.getFullYear(),
      ahora.getMonth() - 1,
      ahora.getDate(),
    );
    return this.fecha >= ultimoMes;
  }
}
