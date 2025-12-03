import { EmpresaPyme } from './empresa-pyme.entity';
import { EmpresaCorporativa } from './empresa-corporativa.entity';

describe('Empresa', () => {
  const fechaAdhesion = new Date('2024-01-15');

  describe('EmpresaPyme', () => {
    it('debería crear una empresa Pyme correctamente', () => {
      const empresa = new EmpresaPyme(
        '1',
        'Mi Pyme',
        '20-12345678-9',
        fechaAdhesion,
      );

      expect(empresa.id).toBe('1');
      expect(empresa.nombre).toBe('Mi Pyme');
      expect(empresa.cuit).toBe('20-12345678-9');
      expect(empresa.fechaAdhesion).toBe(fechaAdhesion);
      expect(empresa.getTipo()).toBe('Pyme');
    });

    it('debería lanzar error si falta el ID', () => {
      expect(() => {
        new EmpresaPyme('', 'Mi Pyme', '20-12345678-9', fechaAdhesion);
      }).toThrow('El ID de la empresa es requerido');
    });

    it('debería lanzar error si falta el nombre', () => {
      expect(() => {
        new EmpresaPyme('1', '', '20-12345678-9', fechaAdhesion);
      }).toThrow('El nombre de la empresa es requerido');
    });

    it('debería lanzar error si falta el CUIT', () => {
      expect(() => {
        new EmpresaPyme('1', 'Mi Pyme', '', fechaAdhesion);
      }).toThrow('El CUIT de la empresa es requerido');
    });

    it('debería identificar correctamente si se adhirió en el último mes', () => {
      const ahora = new Date();
      const haceQuinceDias = new Date(
        ahora.getTime() - 15 * 24 * 60 * 60 * 1000,
      );
      const empresa = new EmpresaPyme(
        '1',
        'Mi Pyme',
        '20-12345678-9',
        haceQuinceDias,
      );

      expect(empresa.seAdhirioEnUltimoMes()).toBe(true);
    });

    it('debería identificar correctamente si NO se adhirió en el último mes', () => {
      const haceDosMeses = new Date();
      haceDosMeses.setMonth(haceDosMeses.getMonth() - 2);
      const empresa = new EmpresaPyme(
        '1',
        'Mi Pyme',
        '20-12345678-9',
        haceDosMeses,
      );

      expect(empresa.seAdhirioEnUltimoMes()).toBe(false);
    });
  });

  describe('EmpresaCorporativa', () => {
    it('debería crear una empresa Corporativa correctamente', () => {
      const empresa = new EmpresaCorporativa(
        '1',
        'Mi Corporativa',
        '20-12345678-9',
        fechaAdhesion,
      );

      expect(empresa.id).toBe('1');
      expect(empresa.nombre).toBe('Mi Corporativa');
      expect(empresa.cuit).toBe('20-12345678-9');
      expect(empresa.fechaAdhesion).toBe(fechaAdhesion);
      expect(empresa.getTipo()).toBe('Corporativa');
    });
  });
});
