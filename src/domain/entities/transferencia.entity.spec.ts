import { Transferencia } from './transferencia.entity';

describe('Transferencia', () => {
  const fecha = new Date('2024-01-15');

  it('debería crear una transferencia correctamente', () => {
    const transferencia = new Transferencia(
      '1',
      'empresa-1',
      10000,
      fecha,
      'Pago a proveedor',
    );

    expect(transferencia.id).toBe('1');
    expect(transferencia.empresaId).toBe('empresa-1');
    expect(transferencia.monto).toBe(10000);
    expect(transferencia.fecha).toBe(fecha);
    expect(transferencia.descripcion).toBe('Pago a proveedor');
  });

  it('debería crear una transferencia sin descripción', () => {
    const transferencia = new Transferencia('1', 'empresa-1', 10000, fecha);

    expect(transferencia.descripcion).toBeUndefined();
  });

  it('debería lanzar error si falta el ID', () => {
    expect(() => {
      new Transferencia('', 'empresa-1', 10000, fecha);
    }).toThrow('El ID de la transferencia es requerido');
  });

  it('debería lanzar error si falta el ID de empresa', () => {
    expect(() => {
      new Transferencia('1', '', 10000, fecha);
    }).toThrow('El ID de la empresa es requerido');
  });

  it('debería lanzar error si el monto es cero', () => {
    expect(() => {
      new Transferencia('1', 'empresa-1', 0, fecha);
    }).toThrow('El monto debe ser mayor a cero');
  });

  it('debería lanzar error si el monto es negativo', () => {
    expect(() => {
      new Transferencia('1', 'empresa-1', -1000, fecha);
    }).toThrow('El monto debe ser mayor a cero');
  });

  it('debería lanzar error si falta la fecha', () => {
    expect(() => {
      new Transferencia('1', 'empresa-1', 10000, null as any);
    }).toThrow('La fecha de la transferencia es requerida');
  });

  it('debería identificar correctamente si fue realizada en el último mes', () => {
    const ahora = new Date();
    const haceQuinceDias = new Date(ahora.getTime() - 15 * 24 * 60 * 60 * 1000);
    const transferencia = new Transferencia(
      '1',
      'empresa-1',
      10000,
      haceQuinceDias,
    );

    expect(transferencia.fueRealizadaEnUltimoMes()).toBe(true);
  });

  it('debería identificar correctamente si NO fue realizada en el último mes', () => {
    const haceDosMeses = new Date();
    haceDosMeses.setMonth(haceDosMeses.getMonth() - 2);
    const transferencia = new Transferencia(
      '1',
      'empresa-1',
      10000,
      haceDosMeses,
    );

    expect(transferencia.fueRealizadaEnUltimoMes()).toBe(false);
  });
});
