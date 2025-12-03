# API de Transferencias - Challenge Interbanking

API desarrollada en **NestJS** con **TypeScript** y **Arquitectura Hexagonal** para gestionar empresas y sus transferencias.

## 📋 Descripción

Esta API permite gestionar información sobre empresas (Pyme y Corporativas) y sus transferencias. Implementa los siguientes endpoints:

1. **Obtener empresas que realizaron transferencias en el último mes**
2. **Obtener empresas que se adhirieron en el último mes**
3. **Registrar la adhesión de una nueva empresa** (Pyme o Corporativa)

## 🏗️ Arquitectura

El proyecto está estructurado siguiendo los principios de **Arquitectura Hexagonal** (también conocida como Arquitectura de Puertos y Adaptadores), lo que garantiza:

- **Separación de responsabilidades**: Cada capa tiene una responsabilidad clara
- **Independencia del framework**: El dominio no depende de NestJS
- **Testabilidad**: Fácil de testear gracias a la inversión de dependencias
- **Mantenibilidad**: Código organizado y fácil de mantener

### Estructura del Proyecto

```
src/
├── domain/                    # Capa de Dominio (Núcleo del negocio)
│   ├── entities/             # Entidades de dominio
│   │   ├── empresa.entity.ts
│   │   ├── empresa-pyme.entity.ts
│   │   ├── empresa-corporativa.entity.ts
│   │   └── transferencia.entity.ts
│   └── repositories/         # Interfaces de repositorios (puertos)
│       ├── empresa.repository.interface.ts
│       └── transferencia.repository.interface.ts
│
├── application/              # Capa de Aplicación (Casos de uso)
│   ├── use-cases/            # Casos de uso del negocio
│   │   ├── obtener-empresas-con-transferencias.use-case.ts
│   │   ├── obtener-empresas-adheridas.use-case.ts
│   │   └── registrar-adhesion.use-case.ts
│   └── dtos/                 # DTOs de aplicación
│       ├── empresa-response.dto.ts
│       └── registrar-adhesion.dto.ts
│
├── infrastructure/           # Capa de Infraestructura (Adaptadores)
│   └── persistence/          # Implementaciones de persistencia
│       ├── repositories/     # Repositorios en memoria
│       │   ├── empresa.repository.ts
│       │   └── transferencia.repository.ts
│       └── services/         # Servicios de infraestructura
│           └── datos-iniciales.service.ts
│
└── presentation/             # Capa de Presentación (Controladores)
    └── controllers/
        └── empresas.controller.ts
```

### Flujo de Datos

1. **Controller** (Presentation): Recibe las peticiones HTTP
2. **Use Case** (Application): Ejecuta la lógica de negocio
3. **Repository Interface** (Domain): Define el contrato
4. **Repository Implementation** (Infrastructure): Implementa la persistencia

## 🚀 Instalación y Ejecución

### Prerrequisitos

- Node.js >= 18.x
- npm o yarn
- MongoDB Atlas (cuenta gratuita) o MongoDB local
- Postman (opcional, para probar los endpoints)

### Pasos para ejecutar

1. **Instalar dependencias:**
```bash
npm install
```

2. **Generar datos de prueba en MongoDB (recomendado):**
```bash
npm run seed:mongodb
```

Este script genera:
- ✅ **20 empresas adheridas en el último mes** (para `/empresas/adheridas`)
- ✅ **20 empresas con transferencias en el último mes** (para `/empresas/con-transferencias`)
- ✅ 49 transferencias distribuidas en el último mes
- ✅ Índices optimizados para consultas rápidas

> **Nota:** Si no ejecutas este script, la API inicializará automáticamente 4 empresas y 5 transferencias básicas al arrancar.

3. **Ejecutar en modo desarrollo:**
```bash
npm run start:dev
```

La API estará disponible en `http://localhost:3000`

Al iniciar, verás en la consola:
```
✅ Conectado a MongoDB exitosamente
📊 Base de datos: api-transferencias
✅ Índices de MongoDB inicializados
📦 Inicializando datos de prueba en MongoDB...
✅ Datos de prueba inicializados en MongoDB
🚀 API corriendo en http://localhost:3000
📡 Endpoints disponibles:
   GET  http://localhost:3000/empresas/con-transferencias
   GET  http://localhost:3000/empresas/adheridas
   POST http://localhost:3000/empresas/adhesion
```

4. **Compilar para producción:**
```bash
npm run build
npm run start:prod
```

### 🔄 Regenerar Datos de Prueba

Si necesitas regenerar los datos de prueba (limpia y recrea todo):

```bash
npm run seed:mongodb
```

Este comando:
- 🧹 Limpia las colecciones existentes
- 📦 Genera 20 empresas adheridas en el último mes
- 💸 Genera 20 empresas con transferencias en el último mes
- 📇 Crea índices optimizados

### 🔍 Consultar y Verificar Datos en MongoDB

**Ver todas las empresas y transferencias:**
```bash
npm run query:mongodb
```

**Verificar una empresa específica por CUIT o ID:**
```bash
npm run verify:empresa 20-30505080-1
```

Estos scripts te permiten verificar que los datos se están guardando correctamente en MongoDB.

### 🗄️ Persistencia con MongoDB

El proyecto usa **MongoDB Atlas (Cloud)** para persistir los datos:
- ✅ Datos persistentes en la nube
- ✅ Escalable y confiable
- ✅ Inicialización automática de datos de prueba
- ✅ Índices optimizados para consultas rápidas
- ✅ Sin necesidad de archivos locales

**Colecciones:**
- `empresas`: Almacena las empresas (Pyme y Corporativas)
- `transferencias`: Almacena las transferencias realizadas

**Índices creados automáticamente:**
- `cuit` (único) en empresas - Para prevenir duplicados
- `fechaAdhesion` en empresas - Para consultas de "último mes"
- `empresaId` en transferencias - Para búsquedas por empresa
- `fecha` en transferencias - Para consultas de "último mes"

## 📬 Probar con Postman



### Colección de Requests

#### 1. Obtener empresas con transferencias
- **Método:** `GET`
- **URL:** `http://localhost:3000/empresas/con-transferencias`
- **Headers:** No requiere headers especiales
- **Expected:** Array de empresas que realizaron transferencias en el último mes

#### 2. Obtener empresas adheridas
- **Método:** `GET`
- **URL:** `http://localhost:3000/empresas/adheridas`
- **Headers:** No requiere headers especiales
- **Expected:** Array de empresas adheridas en el último mes

#### 3. Registrar adhesión - Pyme
- **Método:** `POST`
- **URL:** `http://localhost:3000/empresas/adhesion`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body (raw JSON):**
  ```json
  {
    "nombre": "Mi Nueva Pyme",
    "cuit": "20-11111111-1",
    "tipo": "Pyme"
  }
  ```
- **Expected:** 201 Created con la empresa creada

#### 4. Registrar adhesión - Corporativa
- **Método:** `POST`
- **URL:** `http://localhost:3000/empresas/adhesion`
- **Headers:**
  ```
  Content-Type: application/json
  ```
- **Body (raw JSON):**
  ```json
  {
    "nombre": "Mi Nueva Corporativa",
    "cuit": "20-22222222-2",
    "tipo": "Corporativa"
  }
  ```
- **Expected:** 201 Created con la empresa creada

#### 5. Error - CUIT duplicado
- **Método:** `POST`
- **URL:** `http://localhost:3000/empresas/adhesion`
- **Body (raw JSON):**
  ```json
  {
    "nombre": "Empresa Duplicada",
    "cuit": "20-12345678-9",
    "tipo": "Pyme"
  }
  ```
- **Expected:** 400 Bad Request con mensaje de error

#### 6. Error - Tipo inválido
- **Método:** `POST`
- **URL:** `http://localhost:3000/empresas/adhesion`
- **Body (raw JSON):**
  ```json
  {
    "nombre": "Empresa Inválida",
    "cuit": "20-33333333-3",
    "tipo": "TipoInvalido"
  }
  ```
- **Expected:** 400 Bad Request con mensaje de error


## 🧪 Pruebas

### Ejecutar pruebas unitarias:
```bash
npm run test
```

### Ejecutar pruebas con cobertura:
```bash
npm run test:cov
```

### Ejecutar pruebas en modo watch:
```bash
npm run test:watch
```

### Estructura de Tests

El proyecto incluye pruebas unitarias para:
- ✅ Entidades de dominio (`empresa.entity.spec.ts`, `transferencia.entity.spec.ts`)
- ✅ Casos de uso (`obtener-empresas-con-transferencias.use-case.spec.ts`, etc.)
- ✅ Controladores (`empresas.controller.spec.ts`)

Las pruebas utilizan **Jest** y siguen el patrón AAA (Arrange, Act, Assert).

## 📡 Endpoints

### 1. Obtener empresas con transferencias en el último mes

**GET** `http://localhost:3000/empresas/con-transferencias`

**Descripción:** Retorna todas las empresas que realizaron al menos una transferencia en el último mes.

**Respuesta exitosa (200):**
```json
[
  {
    "id": "1",
    "nombre": "Empresa Antigua 1",
    "cuit": "20-12345678-9",
    "tipo": "Pyme",
    "fechaAdhesion": "2024-01-15T00:00:00.000Z"
  }
]
```

**Ejemplo en Postman:**
- Método: `GET`
- URL: `http://localhost:3000/empresas/con-transferencias`
- Headers: No requiere headers especiales

---

### 2. Obtener empresas adheridas en el último mes

**GET** `http://localhost:3000/empresas/adheridas`

**Descripción:** Retorna todas las empresas que se adhirieron al sistema en el último mes.

**Respuesta exitosa (200):**
```json
[
  {
    "id": "3",
    "nombre": "Nueva Pyme",
    "cuit": "20-34567890-1",
    "tipo": "Pyme",
    "fechaAdhesion": "2024-02-15T00:00:00.000Z"
  },
  {
    "id": "4",
    "nombre": "Nueva Corporativa",
    "cuit": "20-45678901-2",
    "tipo": "Corporativa",
    "fechaAdhesion": "2024-03-01T00:00:00.000Z"
  }
]
```

**Ejemplo en Postman:**
- Método: `GET`
- URL: `http://localhost:3000/empresas/adheridas`
- Headers: No requiere headers especiales

---

### 3. Registrar adhesión de una empresa

**POST** `http://localhost:3000/empresas/adhesion`

**Descripción:** Registra la adhesión de una nueva empresa (Pyme o Corporativa) al sistema.

**Body (JSON):**
```json
{
  "nombre": "Mi Nueva Empresa",
  "cuit": "20-99999999-9",
  "tipo": "Pyme"
}
```

**Campos requeridos:**
- `nombre` (string): Nombre de la empresa
- `cuit` (string): CUIT de la empresa (debe ser único)
- `tipo` (string): Tipo de empresa, debe ser `"Pyme"` o `"Corporativa"`

**Respuesta exitosa (201 Created):**
```json
{
  "id": "uuid-generado-automáticamente",
  "nombre": "Mi Nueva Empresa",
  "cuit": "20-99999999-9",
  "tipo": "Pyme",
  "fechaAdhesion": "2024-03-15T10:30:00.000Z"
}
```

**Ejemplo en Postman:**
- Método: `POST`
- URL: `http://localhost:3000/empresas/adhesion`
- Headers:
  ```
  Content-Type: application/json
  ```
- Body (raw JSON):
  ```json
  {
    "nombre": "Mi Nueva Empresa",
    "cuit": "20-99999999-9",
    "tipo": "Pyme"
  }
  ```

**Ejemplo para empresa Corporativa:**
```json
{
  "nombre": "Mi Nueva Corporativa",
  "cuit": "20-88888888-8",
  "tipo": "Corporativa"
}
```

**Errores posibles:**

- **400 Bad Request**: 
  - Campos requeridos faltantes
  - Tipo inválido (debe ser "Pyme" o "Corporativa")
  - CUIT duplicado
  ```json
  {
    "statusCode": 400,
    "message": "Ya existe una empresa con el CUIT 20-12345678-9"
  }
  ```

- **500 Internal Server Error**: Error interno del servidor


### . Datos de Prueba

Al iniciar la aplicación, se cargan automáticamente datos de prueba:
- Empresas antiguas (no adheridas en el último mes)
- Empresas nuevas (adheridas en el último mes)
- Transferencias asociadas

Esto permite probar los endpoints inmediatamente.




Desarrollado para el Challenge Técnico de Interbanking

---

**Nota**: Este proyecto fue desarrollado siguiendo las mejores prácticas de Clean Architecture y Clean Code, priorizando la mantenibilidad, testabilidad y escalabilidad del código. La arquitectura hexagonal permite que el código sea fácil de entender, testear y extender.
