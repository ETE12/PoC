import crypto from 'crypto';
import axios from 'axios';
import https from 'https';
import dns from 'dns';

dns.setDefaultResultOrder('ipv4first');

const APIKEY = process.env.APIKEY;
const SECRET = process.env.SECRET;
const RP = '/pav/v1/cardvalidation';
const body = '{}';

const ts = Math.floor(Date.now()/1000).toString();
const qs = `apikey=${APIKEY}`;
const prehash = ts + RP + qs + body;
const hmac = crypto.createHmac('sha256', SECRET).update(prehash).digest('hex');
const xpt = `xv2:${ts}:${hmac}`;

const agent = new https.Agent({ family: 4, keepAlive: true });

console.log({ secret_len: SECRET.length, ts, RP, qs, body, xpt });

axios.post(`https://sandbox.api.visa.com${RP}?${qs}`, body, {
  headers: { 'Content-Type':'application/json', 'x-pay-token': xpt },
  httpsAgent: agent,
  timeout: 8000,
}).then(r => {
  console.log('STATUS', r.status, 'DATA', r.data);
}).catch(e => {
  console.error('ERR', e.code || e.response?.status, e.response?.data || e.message);
});
