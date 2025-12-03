import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

const TABLE_NAME = process.env.EMPRESAS_TABLE_NAME || 'empresas';

interface AdhesionEmpresaInput {
  nombre: string;
  cuit: string;
  tipo: 'Pyme' | 'Corporativa';
}

interface AdhesionEmpresaOutput {
  id: string;
  nombre: string;
  cuit: string;
  tipo: string;
  fechaAdhesion: string;
}

export const handler = async (
  event: APIGatewayProxyEvent,
): Promise<APIGatewayProxyResult> => {
  console.log('Evento recibido:', JSON.stringify(event, null, 2));

  try {
    if (!event.body) {
      return crearRespuestaError(400, 'El body de la petición es requerido');
    }

    let input: AdhesionEmpresaInput;
    try {
      input = JSON.parse(event.body);
    } catch (error) {
      return crearRespuestaError(400, 'El body debe ser un JSON válido');
    }

    const erroresValidacion = validarInput(input);
    if (erroresValidacion.length > 0) {
      return crearRespuestaError(400, erroresValidacion.join(', '));
    }

    const empresaExistente = await buscarEmpresaPorCuit(input.cuit);
    if (empresaExistente) {
      return crearRespuestaError(
        409,
        `Ya existe una empresa con el CUIT ${input.cuit}`,
      );
    }

    const empresa = crearEmpresa(input);
    await guardarEmpresa(empresa);

    return crearRespuestaExitoso(201, empresa);
  } catch (error) {
    console.error('Error en la Lambda:', error);
    return crearRespuestaError(
      500,
      error instanceof Error ? error.message : 'Error interno del servidor',
    );
  }
};

function validarInput(input: AdhesionEmpresaInput): string[] {
  const errores: string[] = [];

  if (!input.nombre || input.nombre.trim() === '') {
    errores.push('El nombre es requerido');
  }

  if (!input.cuit || input.cuit.trim() === '') {
    errores.push('El CUIT es requerido');
  } else {
    const cuitRegex = /^\d{2}-\d{8}-\d{1}$/;
    if (!cuitRegex.test(input.cuit)) {
      errores.push('El CUIT debe tener el formato XX-XXXXXXXX-X');
    }
  }

  if (!input.tipo) {
    errores.push('El tipo es requerido');
  } else if (input.tipo !== 'Pyme' && input.tipo !== 'Corporativa') {
    errores.push('El tipo debe ser "Pyme" o "Corporativa"');
  }

  return errores;
}

async function buscarEmpresaPorCuit(cuit: string): Promise<any | null> {
  try {
    const command = new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'CuitIndex',
      KeyConditionExpression: 'cuit = :cuit',
      ExpressionAttributeValues: {
        ':cuit': cuit,
      },
      Limit: 1,
    });

    const result = await docClient.send(command);
    return result.Items && result.Items.length > 0 ? result.Items[0] : null;
  } catch (error) {
    console.error('Error al buscar empresa por CUIT:', error);
    throw error;
  }
}

function crearEmpresa(input: AdhesionEmpresaInput): AdhesionEmpresaOutput {
  const id = generarIdUnico();
  const fechaAdhesion = new Date().toISOString();

  return {
    id,
    nombre: input.nombre.trim(),
    cuit: input.cuit.trim(),
    tipo: input.tipo,
    fechaAdhesion,
  };
}

/**
 * Genera un ID único (UUID v4)
 */
function generarIdUnico(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function guardarEmpresa(empresa: AdhesionEmpresaOutput): Promise<void> {
  try {
    const command = new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        id: empresa.id,
        nombre: empresa.nombre,
        cuit: empresa.cuit,
        tipo: empresa.tipo,
        fechaAdhesion: empresa.fechaAdhesion,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      ConditionExpression: 'attribute_not_exists(id)',
    });

    await docClient.send(command);
    console.log('Empresa guardada exitosamente:', empresa.id);
  } catch (error: any) {
    if (error.name === 'ConditionalCheckFailedException') {
      throw new Error('La empresa ya existe');
    }
    throw error;
  }
}

function crearRespuestaExitoso(
  statusCode: number,
  data: AdhesionEmpresaOutput,
): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify(data, null, 2),
  };
}

function crearRespuestaError(
  statusCode: number,
  mensaje: string,
): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify(
      {
        error: mensaje,
        statusCode,
      },
      null,
      2,
    ),
  };
}

