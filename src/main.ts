import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`🚀 API corriendo en http://localhost:${port}`);
  console.log(`📡 Endpoints disponibles:`);
  console.log(`   GET  http://localhost:${port}/empresas/con-transferencias`);
  console.log(`   GET  http://localhost:${port}/empresas/adheridas`);
  console.log(`   POST http://localhost:${port}/empresas/adhesion`);
}
void bootstrap();
