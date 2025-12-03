import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';

/**
 * Interfaz para los datos almacenados en JSON
 */
interface DatosAlmacenados {
  empresas: EmpresaData[];
  transferencias: TransferenciaData[];
}

interface EmpresaData {
  id: string;
  nombre: string;
  cuit: string;
  tipo: 'Pyme' | 'Corporativa';
  fechaAdhesion: string; // ISO string
}

interface TransferenciaData {
  id: string;
  empresaId: string;
  monto: number;
  fecha: string; // ISO string
  descripcion?: string;
}

/**
 * Servicio para gestionar la persistencia en archivo JSON
 */
@Injectable()
export class JsonStorageService implements OnModuleInit {
  private readonly dataFilePath: string;
  private datos: DatosAlmacenados = {
    empresas: [],
    transferencias: [],
  };

  constructor() {
    // El archivo se guarda en la raíz del proyecto
    this.dataFilePath = path.join(process.cwd(), 'data.json');
  }

  async onModuleInit() {
    await this.cargarDatos();
  }

  /**
   * Carga los datos desde el archivo JSON
   * Si el archivo no existe o está vacío/corrupto, inicializa con datos vacíos
   */
  async cargarDatos(): Promise<void> {
    try {
      const contenido = await fs.readFile(this.dataFilePath, 'utf-8');

      // Verificar que el contenido no esté vacío o solo tenga espacios
      const contenidoLimpio = contenido.trim();
      if (!contenidoLimpio) {
        console.log(
          '⚠️  El archivo data.json está vacío, inicializando con datos vacíos',
        );
        this.datos = { empresas: [], transferencias: [] };
        await this.guardarDatos();
        return;
      }

      this.datos = JSON.parse(contenidoLimpio) as unknown as DatosAlmacenados;

      // Validar que tenga la estructura correcta
      if (!this.datos.empresas || !this.datos.transferencias) {
        console.log(
          '⚠️  El archivo data.json tiene estructura inválida, reinicializando',
        );
        this.datos = { empresas: [], transferencias: [] };
        await this.guardarDatos();
      }
    } catch (error) {
      const err = error as NodeJS.ErrnoException;

      // Si el archivo no existe, inicializar con datos vacíos
      if (err.code === 'ENOENT') {
        console.log(
          'ℹ️  El archivo data.json no existe, se creará automáticamente',
        );
        this.datos = { empresas: [], transferencias: [] };
        await this.guardarDatos();
      }
      // Si hay un error de parsing JSON (archivo corrupto o vacío)
      else if (error instanceof SyntaxError) {
        console.log(
          '⚠️  Error al parsear data.json (archivo corrupto o vacío), reinicializando',
        );
        this.datos = { empresas: [], transferencias: [] };
        await this.guardarDatos();
      }
      // Otros errores
      else {
        console.error('❌ Error inesperado al cargar data.json:', err.message);
        throw error;
      }
    }
  }

  /**
   * Guarda los datos en el archivo JSON
   */
  async guardarDatos(): Promise<void> {
    const contenido = JSON.stringify(this.datos, null, 2);
    await fs.writeFile(this.dataFilePath, contenido, 'utf-8');
  }

  /**
   * Obtiene todas las empresas
   */
  getEmpresas(): EmpresaData[] {
    return [...this.datos.empresas];
  }

  /**
   * Obtiene todas las transferencias
   */
  getTransferencias(): TransferenciaData[] {
    return [...this.datos.transferencias];
  }

  /**
   * Guarda una empresa
   */
  async guardarEmpresa(empresa: EmpresaData): Promise<void> {
    const index = this.datos.empresas.findIndex((e) => e.id === empresa.id);
    if (index >= 0) {
      this.datos.empresas[index] = empresa;
    } else {
      this.datos.empresas.push(empresa);
    }
    await this.guardarDatos();
  }

  /**
   * Guarda una transferencia
   */
  async guardarTransferencia(transferencia: TransferenciaData): Promise<void> {
    const index = this.datos.transferencias.findIndex(
      (t) => t.id === transferencia.id,
    );
    if (index >= 0) {
      this.datos.transferencias[index] = transferencia;
    } else {
      this.datos.transferencias.push(transferencia);
    }
    await this.guardarDatos();
  }

  /**
   * Busca una empresa por ID
   */
  buscarEmpresaPorId(id: string): EmpresaData | null {
    return this.datos.empresas.find((e) => e.id === id) || null;
  }

  /**
   * Busca una empresa por CUIT
   */
  buscarEmpresaPorCuit(cuit: string): EmpresaData | null {
    return this.datos.empresas.find((e) => e.cuit === cuit) || null;
  }

  /**
   * Busca transferencias por empresa ID
   */
  buscarTransferenciasPorEmpresaId(empresaId: string): TransferenciaData[] {
    return this.datos.transferencias.filter((t) => t.empresaId === empresaId);
  }

  /**
   * Inicializa con datos de prueba si el archivo está vacío
   * Las fechas se calculan dinámicamente para que siempre funcionen con "último mes"
   */
  async inicializarDatosPruebaSiVacio(): Promise<void> {
    if (
      this.datos.empresas.length === 0 &&
      this.datos.transferencias.length === 0
    ) {
      console.log('📦 Inicializando datos de prueba en data.json...');
      const ahora = new Date();
      const haceDosMeses = new Date(
        ahora.getFullYear(),
        ahora.getMonth() - 2,
        ahora.getDate(),
      );
      const haceUnMes = new Date(
        ahora.getFullYear(),
        ahora.getMonth() - 1,
        ahora.getDate(),
      );
      const haceQuinceDias = new Date(
        ahora.getTime() - 15 * 24 * 60 * 60 * 1000,
      );
      const haceCincoDias = new Date(ahora.getTime() - 5 * 24 * 60 * 60 * 1000);

      this.datos.empresas = [
        {
          id: '1',
          nombre: 'Empresa Antigua 1',
          cuit: '20-12345678-9',
          tipo: 'Pyme',
          fechaAdhesion: haceDosMeses.toISOString(),
        },
        {
          id: '2',
          nombre: 'Empresa Antigua 2',
          cuit: '20-23456789-0',
          tipo: 'Corporativa',
          fechaAdhesion: haceDosMeses.toISOString(),
        },
        {
          id: '3',
          nombre: 'Nueva Pyme',
          cuit: '20-34567890-1',
          tipo: 'Pyme',
          fechaAdhesion: haceUnMes.toISOString(),
        },
        {
          id: '4',
          nombre: 'Nueva Corporativa',
          cuit: '20-45678901-2',
          tipo: 'Corporativa',
          fechaAdhesion: haceQuinceDias.toISOString(),
        },
      ];

      this.datos.transferencias = [
        {
          id: 't1',
          empresaId: '1',
          monto: 10000,
          fecha: haceDosMeses.toISOString(),
          descripcion: 'Transferencia antigua 1',
        },
        {
          id: 't2',
          empresaId: '2',
          monto: 20000,
          fecha: haceDosMeses.toISOString(),
          descripcion: 'Transferencia antigua 2',
        },
        {
          id: 't3',
          empresaId: '1',
          monto: 5000,
          fecha: haceQuinceDias.toISOString(),
          descripcion: 'Transferencia reciente 1',
        },
        {
          id: 't4',
          empresaId: '3',
          monto: 15000,
          fecha: haceQuinceDias.toISOString(),
          descripcion: 'Transferencia reciente 2',
        },
        {
          id: 't5',
          empresaId: '1',
          monto: 8000,
          fecha: haceCincoDias.toISOString(),
          descripcion: 'Transferencia reciente 3',
        },
      ];

      await this.guardarDatos();
      console.log('✅ Datos de prueba inicializados en data.json');
    }
  }
}
