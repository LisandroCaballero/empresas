import { Injectable, OnModuleInit } from '@nestjs/common';
import { EmpresaRepository } from '../repositories/empresa.repository';
import { TransferenciaRepository } from '../repositories/transferencia.repository';
import { JsonStorageService } from './json-storage.service';

/**
 * Servicio para inicializar datos de prueba al arrancar la aplicación
 */
@Injectable()
export class DatosInicialesService implements OnModuleInit {
  constructor(
    private readonly empresaRepository: EmpresaRepository,
    private readonly transferenciaRepository: TransferenciaRepository,
    private readonly jsonStorage: JsonStorageService,
  ) {}

  async onModuleInit() {
    // Inicializar datos de prueba solo si el archivo está vacío
    await this.jsonStorage.inicializarDatosPruebaSiVacio();
  }
}
