# Lambda Function: Adhesión de Empresa

Lambda Function de AWS para registrar la adhesión de nuevas empresas al sistema.

## 📋 Descripción

Esta Lambda Function recibe solicitudes de adhesión de empresas (Pyme o Corporativa), valida los datos y los almacena en DynamoDB.

## 🏗️ Arquitectura

```
API Gateway → Lambda Function → DynamoDB
```

- **API Gateway**: Expone el endpoint HTTP
- **Lambda Function**: Procesa la lógica de negocio
- **DynamoDB**: Almacena los datos de empresas

## 📦 Estructura de la Tabla DynamoDB

### Tabla: `empresas`

| Atributo | Tipo | Descripción |
|----------|------|-------------|
| `id` | String (PK) | ID único de la empresa (UUID) |
| `nombre` | String | Nombre de la empresa |
| `cuit` | String | CUIT de la empresa |
| `tipo` | String | Tipo: "Pyme" o "Corporativa" |
| `fechaAdhesion` | String | Fecha de adhesión (ISO 8601) |
| `createdAt` | String | Fecha de creación del registro |
| `updatedAt` | String | Fecha de última actualización |

### Global Secondary Index (GSI): `CuitIndex`

- **Partition Key**: `cuit`
- **Propósito**: Permitir búsquedas rápidas por CUIT para validar duplicados

## 🔧 Configuración

### Variables de Entorno

- `AWS_REGION`: Región de AWS (default: `us-east-1`)
- `EMPRESAS_TABLE_NAME`: Nombre de la tabla DynamoDB (default: `empresas`)

### Permisos IAM Requeridos

La Lambda necesita los siguientes permisos:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:Query"
      ],
      "Resource": [
        "arn:aws:dynamodb:REGION:ACCOUNT:table/empresas",
        "arn:aws:dynamodb:REGION:ACCOUNT:table/empresas/index/CuitIndex"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    }
  ]
}
```

## 📥 Input

### Formato JSON

```json
{
  "nombre": "Mi Nueva Pyme",
  "cuit": "20-12345678-9",
  "tipo": "Pyme"
}
```

### Validaciones

- **nombre**: Requerido, no vacío
- **cuit**: Requerido, formato `XX-XXXXXXXX-X`
- **tipo**: Requerido, debe ser `"Pyme"` o `"Corporativa"`

## 📤 Output

### Respuesta Exitosa (201 Created)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "nombre": "Mi Nueva Pyme",
  "cuit": "20-12345678-9",
  "tipo": "Pyme",
  "fechaAdhesion": "2024-12-15T10:30:00.000Z"
}
```

### Respuestas de Error

#### 400 Bad Request - Validación fallida
```json
{
  "error": "El nombre es requerido, El CUIT es requerido",
  "statusCode": 400
}
```

#### 409 Conflict - CUIT duplicado
```json
{
  "error": "Ya existe una empresa con el CUIT 20-12345678-9",
  "statusCode": 409
}
```

#### 500 Internal Server Error
```json
{
  "error": "Error interno del servidor",
  "statusCode": 500
}
```

## 🚀 Despliegue

### 1. Compilar TypeScript

```bash
cd lambda/adhesion-empresa
npm install
npm run build
```

### 2. Crear el paquete ZIP

```bash
npm run package
```

### 3. Crear la Lambda en AWS

```bash
aws lambda create-function \
  --function-name adhesion-empresa \
  --runtime nodejs20.x \
  --role arn:aws:iam::ACCOUNT:role/lambda-empresas-role \
  --handler index.handler \
  --zip-file fileb://function.zip \
  --timeout 30 \
  --memory-size 256
```

### 4. Configurar API Gateway

Crear un endpoint REST API que invoque la Lambda:

- **Método**: POST
- **Path**: `/empresas/adhesion`
- **Integration**: Lambda Function
- **Function**: `adhesion-empresa`

## 🧪 Testing Local

Para probar localmente, puedes usar el AWS SAM CLI o crear un script de prueba:

```typescript
// test-local.ts
import { handler } from './index';

const event = {
  httpMethod: 'POST',
  body: JSON.stringify({
    nombre: 'Test Pyme',
    cuit: '20-11111111-1',
    tipo: 'Pyme'
  })
};

handler(event as any).then(console.log).catch(console.error);
```

## 📊 Monitoreo

La Lambda genera logs en CloudWatch con:
- Eventos recibidos
- Errores de validación
- Errores de DynamoDB
- Empresas creadas exitosamente

## 🔒 Seguridad

- Validación de input en la Lambda
- Prevención de sobrescritura con `ConditionExpression`
- CORS configurado para API Gateway
- Logs sin información sensible

