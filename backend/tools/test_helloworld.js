import crypto from 'crypto';
import axios from 'axios';
import https from 'https';
import dns from 'dns';

dns.setDefaultResultOrder('ipv4first');

const APIKEY = process.env.APIKEY;
const SECRET = process.env.SECRET;

const RP = '/vdp/helloworld';     
const body = '';                   
const ts = Math.floor(Date.now()/1000).toString();
const qs = `apikey=${APIKEY}`;
const prehash = ts + RP + qs + body;
const hmac = crypto.createHmac('sha256', SECRET).update(prehash).digest('hex');
const xpt = `xv2:${ts}:${hmac}`;

const agent = new https.Agent({ family: 4, keepAlive: true });

console.log({ ts, RP, qs, xpt });

axios.get(`https://sandbox.api.visa.com${RP}?${qs}`, {
  headers: { 'x-pay-token': xpt },
  httpsAgent: agent,
  timeout: 10000
}).then(r => {
  console.log('STATUS', r.status);
  console.log('DATA', r.data);
}).catch(e => {
  console.error('ERR', e.response?.status || e.code, e.response?.data || e.message);
});
