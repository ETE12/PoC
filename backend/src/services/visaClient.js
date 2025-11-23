// clientVisa.js
import fs from 'fs';
import https from 'https';
import axios from 'axios';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths por defecto (ajusta si tus .pem están en otra carpeta)
const KEY_PATH = process.env.VISA_KEY_PATH || path.resolve(__dirname, '../../certs/key.pem');
const CERT_PATH = process.env.VISA_CERT_PATH || path.resolve(__dirname, '../../certs/cert.pem');
const CA_PATH = process.env.VISA_CA_PATH || path.resolve(__dirname, '../../certs/visa_ca.pem');

// Credenciales/API keys desde .env
const API_KEY = process.env.VISA_API_KEY;
const SHARED_SECRET = process.env.VISA_SHARED_SECRET;
const VISA_BASE_URL = process.env.VISA_BASE_URL || 'https://cert.api.visa.com'; // sandbox host ejemplo

// Crea https.Agent con mutual TLS
let httpsAgent = null;
try {
  if (!fs.existsSync(KEY_PATH) || !fs.existsSync(CERT_PATH)) {
    console.error('[VisaClient] No se encontraron certificados en las rutas configuradas:', KEY_PATH, CERT_PATH);
  } else {
    const key = fs.readFileSync(KEY_PATH);
    const cert = fs.readFileSync(CERT_PATH);
    const ca = fs.existsSync(CA_PATH) ? fs.readFileSync(CA_PATH) : undefined;

    httpsAgent = new https.Agent({
      key,
      cert,
      ca,
      rejectUnauthorized: true // importante: en sandbox puede usarse false para pruebas, en prod debe ser true
    });
    console.log('[VisaClient] https.Agent configurado con MTLS.');
  }
} catch (err) {
  console.error('[VisaClient] Error al cargar certificados:', err.message);
}

/**
 * Genera x-pay-token (xv2:timestamp:hex_hmac)
 * Según Visa: message = timestamp + resource_path + query_string + request_body
 * token = "xv2:" + timestamp + ":" + HMAC_SHA256(shared_secret, message)
 * (Fuente: Visa Developer - X-Pay Token guide).
 */
function generateXPayToken(resourcePathForToken, queryString = '', requestBody = '') {
  if (!SHARED_SECRET) throw new Error('VISA_SHARED_SECRET no configurado');
  const timestamp = Math.floor(Date.now() / 1000).toString();
  // Asegúrate de que queryString está ordenado lexicográficamente y sin leading '?'
  const preHash = timestamp + resourcePathForToken + queryString + requestBody;
  const hmac = crypto.createHmac('sha256', SHARED_SECRET);
  hmac.update(preHash, 'utf8');
  const digest = hmac.digest('hex').toLowerCase();
  return `xv2:${timestamp}:${digest}`;
}

/**
 * Construye la query string para la llamada e incluye apikey
 * queryParams es un objeto con pares clave/valor.
 * Devuelve string sin '?' al inicio (ej: 'apikey=XXX&foo=bar').
 */
function buildQueryString(queryParams = {}) {
  const params = { ...queryParams };
  if (!params.apikey) params.apikey = API_KEY;
  // Orden lexicográfico
  return Object.keys(params)
    .sort()
    .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join('&');
}

/**
 * Función genérica para llamar a Visa usando x-pay-token + MTLS
 * resourcePathForToken: valor que participa en la x-pay-token (ver docs Visa)
 * apiPath: ruta completa a concatenar con VISA_BASE_URL (p. ej. '/vpa/...') para la llamada HTTP
 * method: 'GET'|'POST'...
 * queryParams: objeto de query (no incluye apikey - se agregará)
 * bodyObj: objeto JSON (si aplica)
 */
export async function sendVisaRequest({
  resourcePathForToken,
  apiPath,
  method = 'POST',
  queryParams = {},
  bodyObj = null,
  timeout = 15000
}) {
  if (!httpsAgent) throw new Error('MTLS no configurado (falta cert/key/ca)');
  if (!API_KEY || !SHARED_SECRET) throw new Error('Faltan VISA_API_KEY o VISA_SHARED_SECRET en .env');

  const bodyString = bodyObj ? JSON.stringify(bodyObj) : '';
  const queryString = buildQueryString(queryParams); // lexicográficamente ordenada
  const xpayToken = generateXPayToken(resourcePathForToken, queryString, bodyString);

  const url = `${VISA_BASE_URL}${apiPath}${queryString ? ('?' + queryString) : ''}`;

  try {
    const headers = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'x-pay-token': xpayToken
    };

    const axiosConfig = {
      method,
      url,
      headers,
      httpsAgent,
      timeout
    };

    if (bodyObj) axiosConfig.data = bodyObj;

    const start = Date.now();
    const resp = await axios(axiosConfig);
    const duration = Date.now() - start;

    return {
      success: true,
      status: resp.status,
      data: resp.data,
      latencyMs: duration,
      raw: resp
    };
  } catch (err) {
    // Si visa responde con status
    if (err.response) {
      return {
        success: false,
        status: err.response.status,
        data: err.response.data,
        error: err.message
      };
    }
    // Otros errores de red/ssl/tiempo
    throw new Error(`[VisaClient] Error de conexión: ${err.message}`);
  }
}

/**
 * Ejemplo específico: ProcessPayment (B2B Virtual Account Payment Method)
 * Ajusta el payload según tu cuenta/sandbox y la API Reference de B2B VPA.
 *
 * NOTA: Debes reemplazar los campos buyerId, supplierId, etc. según tu integración.
 */
export async function procesarPagoVPA(datosCompra) {
  // Ejemplo mínimo: datosCompra: { amount, currency, buyerId, supplierId, reference }
  const { amount, currency = 'USD', buyerId, supplierId, reference } = datosCompra;

  if (!buyerId || !supplierId) throw new Error('buyerId y supplierId son requeridos para ProcessPayment');

  // Construye payload acorde a la especificación ProcessPayment (revisa API Reference)
  const messageId = `MSG-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  const payload = {
    messageId,
    buyerId,
    supplierId,
    paymentItems: [
      {
        amount: amount,
        currency: currency,
        reference: reference || messageId
      }
    ],
    // ... otros campos obligatorios por la API (ajusta según tu proveedor/issuer)
  };

  // resourcePathForToken: lo que Visa pide usar al calcular x-pay-token.
  // Lee la docs de VPA: para muchos productos se usa por ejemplo 'processPayment' o la parte relevante.
  // Aquí lo dejamos configurable: asumimos 'processPayment' pero ajusta si tu API Reference indica otra cosa.
  const resourcePathForToken = 'processPayment'; // **AJUSTA** si la doc lo indica distinto
  const apiPath = '/vpa/paymentservices/processPayment'; // **EJEMPLO**: ajústalo a la ruta exacta del API Reference

  const resp = await sendVisaRequest({
    resourcePathForToken,
    apiPath,
    method: 'POST',
    queryParams: {}, // apikey se agrega automáticamente
    bodyObj: payload
  });

  if (!resp.success) {
    // maneja errores específicos
    throw new Error(`Visa ProcessPayment failed: status ${resp.status} - ${JSON.stringify(resp.data)}`);
  }

  return {
    success: true,
    messageId,
    visaResponse: resp.data,
    statusCode: resp.status
  };
}
