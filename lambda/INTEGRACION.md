# Integración de Lambda con el Sistema Actual

## 🔄 Estrategia de Integración

### Opción 1: Reemplazo Gradual (Recomendada)

Reemplazar el endpoint actual de NestJS por una invocación a la Lambda Function.

#### Arquitectura Propuesta

```
Cliente (Postman/Frontend)
    ↓
API Gateway
    ↓
Lambda Function (adhesion-empresa)
    ↓
DynamoDB
```

#### Cambios en el Código NestJS

**1. Crear un servicio para invocar la Lambda:**

```typescript
// src/infrastructure/aws/lambda-adhesion.service.ts
import { Injectable } from '@nestjs/common';
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import { RegistrarAdhesionDto } from '../../application/dtos/registrar-adhesion.dto';
import { EmpresaResponseDto } from '../../application/dtos/empresa-response.dto';

@Injectable()
export class LambdaAdhesionService {
  private lambdaClient: LambdaClient;
  private functionName = process.env.LAMBDA_ADHESION_FUNCTION_NAME || 'adhesion-empresa';

  constructor() {
    this.lambdaClient = new LambdaClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
  }

  async registrarAdhesion(dto: RegistrarAdhesionDto): Promise<EmpresaResponseDto> {
    const payload = {
      httpMethod: 'POST',
      body: JSON.stringify(dto),
    };

    const command = new InvokeCommand({
      FunctionName: this.functionName,
      Payload: JSON.stringify(payload),
    });

    const response = await this.lambdaClient.send(command);
    const result = JSON.parse(Buffer.from(response.Payload!).toString());

    if (result.statusCode !== 201) {
      const error = JSON.parse(result.body);
      throw new Error(error.error);
    }

    return JSON.parse(result.body);
  }
}
```

**2. Actualizar el caso de uso para usar la Lambda:**

```typescript
@Injectable()
export class RegistrarAdhesionUseCase {
  constructor(
    private readonly lambdaAdhesionService: LambdaAdhesionService,
  ) {}

  async ejecutar(dto: RegistrarAdhesionDto): Promise<EmpresaResponseDto> {
    return await this.lambdaAdhesionService.registrarAdhesion(dto);
  }
}

@Injectable()
export class RegistrarAdhesionUseCase {
  constructor(
    @Inject('IEmpresaRepository')
    private readonly empresaRepository: IEmpresaRepository,
    private readonly lambdaAdhesionService: LambdaAdhesionService,
  ) {}

  async ejecutar(dto: RegistrarAdhesionDto): Promise<EmpresaResponseDto> {
    if (process.env.USE_LAMBDA === 'true') {
      try {
        return await this.lambdaAdhesionService.registrarAdhesion(dto);
      } catch (error) {
        console.error('Error al invocar Lambda, usando repositorio local:', error);
      }
    }

  }
}
```

### Opción 2: Sincronización Bidireccional

Mantener ambos sistemas (NestJS + Lambda) y sincronizar datos.

#### Flujo

1. Cliente → NestJS → Guarda en JSON local
2. NestJS → Lambda (async) → Guarda en DynamoDB
3. Lambda → EventBridge → Notifica a NestJS (opcional)

#### Implementación

```typescript
// src/infrastructure/aws/lambda-sync.service.ts
@Injectable()
export class LambdaSyncService {
  async sincronizarEmpresa(empresa: Empresa): Promise<void> {
    // Invocar Lambda de forma asíncrona
    const payload = {
      httpMethod: 'POST',
      body: JSON.stringify({
        nombre: empresa.nombre,
        cuit: empresa.cuit,
        tipo: empresa.getTipo(),
      }),
    };

    this.lambdaClient.send(
      new InvokeCommand({
        FunctionName: 'adhesion-empresa',
        InvocationType: 'Event', 
        Payload: JSON.stringify(payload),
      }),
    );
  }
}
```

### Opción 3: API Gateway Directo

Exponer la Lambda directamente a través de API Gateway, sin pasar por NestJS.

#### Configuración

- **Endpoint NestJS**: `GET /empresas/con-transferencias`, `GET /empresas/adheridas`
- **Endpoint Lambda**: `POST /empresas/adhesion` (vía API Gateway)

#### Ventajas

- Escalabilidad independiente
- Costos optimizados (solo paga por uso de Lambda)
- Separación de responsabilidades

## 📊 Comparación de Opciones

| Opción | Complejidad | Escalabilidad | Costo | Recomendación |
|--------|-------------|----------------|-------|---------------|
| Reemplazo Gradual | Media | Alta | Bajo |  Para producción |
| Sincronización | Alta | Media | Medio | Para migración gradual |
| API Gateway Directo | Baja | Alta | Muy Bajo |  Para nuevo desarrollo |

## 🔧 Configuración de AWS

### 1. Crear Tabla DynamoDB

```bash
aws dynamodb create-table \
  --table-name empresas \
  --attribute-definitions \
    AttributeName=id,AttributeType=S \
    AttributeName=cuit,AttributeType=S \
  --key-schema \
    AttributeName=id,KeyType=HASH \
  --global-secondary-indexes \
    IndexName=CuitIndex,KeySchema=[{AttributeName=cuit,KeyType=HASH}],Projection={ProjectionType=ALL},ProvisionedThroughput={ReadCapacityUnits=5,WriteCapacityUnits=5} \
  --billing-mode PROVISIONED \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5
```

### 2. Variables de Entorno Lambda

```bash
aws lambda update-function-configuration \
  --function-name adhesion-empresa \
  --environment Variables="{EMPRESAS_TABLE_NAME=empresas,AWS_REGION=us-east-1}"
```

### 3. Configurar API Gateway

```bash
aws apigateway create-rest-api --name empresas-api

# Crear recurso
aws apigateway create-resource \
  --rest-api-id API_ID \
  --parent-id ROOT_RESOURCE_ID \
  --path-part empresas

# Crear método POST
aws apigateway put-method \
  --rest-api-id API_ID \
  --resource-id RESOURCE_ID \
  --http-method POST \
  --authorization-type NONE

# Integrar con Lambda
aws apigateway put-integration \
  --rest-api-id API_ID \
  --resource-id RESOURCE_ID \
  --http-method POST \
  --type AWS_PROXY \
  --integration-http-method POST \
  --uri arn:aws:apigateway:REGION:lambda:path/2015-03-31/functions/arn:aws:lambda:REGION:ACCOUNT:function:adhesion-empresa/invocations
```

## 🧪 Testing de Integración

### Test Local con LocalStack

```typescript
// test/lambda-integration.spec.ts
import { handler } from '../../lambda/adhesion-empresa/index';

describe('Lambda Integration', () => {
  it('debería registrar una empresa correctamente', async () => {
    const event = {
      httpMethod: 'POST',
      body: JSON.stringify({
        nombre: 'Test Pyme',
        cuit: '20-11111111-1',
        tipo: 'Pyme',
      }),
    };

    const result = await handler(event as any);
    expect(result.statusCode).toBe(201);
    
    const body = JSON.parse(result.body);
    expect(body.nombre).toBe('Test Pyme');
  });
});
```

## 📝 Consideraciones

1. **Idempotencia**: La Lambda usa `ConditionExpression` para prevenir duplicados
2. **Retry Logic**: API Gateway tiene retry automático, pero se puede agregar lógica adicional
3. **Rate Limiting**: Configurar throttling en API Gateway si es necesario
4. **Monitoreo**: Usar CloudWatch para monitorear errores y latencia


## 🚀 Migración Paso a Paso

1. **Fase 1**: Desplegar Lambda y DynamoDB (solo lectura)
2. **Fase 2**: Implementar sincronización bidireccional
3. **Fase 3**: Migrar escrituras a Lambda
4. **Fase 4**: Deprecar repositorio local

