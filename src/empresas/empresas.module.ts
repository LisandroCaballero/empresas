import { Module } from '@nestjs/common';
import { EmpresasController } from '../presentation/controllers/empresas.controller';
import { ObtenerEmpresasConTransferenciasUseCase } from '../application/use-cases/obtener-empresas-con-transferencias.use-case';
import { ObtenerEmpresasAdheridasUseCase } from '../application/use-cases/obtener-empresas-adheridas.use-case';
import { RegistrarAdhesionUseCase } from '../application/use-cases/registrar-adhesion.use-case';
import { EmpresaMongoDBRepository } from '../infrastructure/persistence/repositories/empresa-mongodb.repository';
import { TransferenciaMongoDBRepository } from '../infrastructure/persistence/repositories/transferencia-mongodb.repository';
import { DatosInicialesMongoDBService } from '../infrastructure/persistence/services/datos-iniciales-mongodb.service';
import { MongoDBService } from '../infrastructure/persistence/services/mongodb.service';

@Module({
  controllers: [EmpresasController],
  providers: [
    MongoDBService,
    ObtenerEmpresasConTransferenciasUseCase,
    ObtenerEmpresasAdheridasUseCase,
    RegistrarAdhesionUseCase,
    {
      provide: 'IEmpresaRepository',
      useClass: EmpresaMongoDBRepository,
    },
    {
      provide: 'ITransferenciaRepository',
      useClass: TransferenciaMongoDBRepository,
    },
    EmpresaMongoDBRepository,
    TransferenciaMongoDBRepository,
    DatosInicialesMongoDBService,
  ],
  exports: [EmpresaMongoDBRepository, TransferenciaMongoDBRepository],
})
export class EmpresasModule {}
