import crypto from 'crypto';
import axios from 'axios';

const APIKEY = process.env.APIKEY;
const SECRET = process.env.SECRET; 
const RP = '/pav/v1/cardvalidation';

const bodyObj = {
  primaryAccountNumber: '4111111111111111',
  cardExpiryDate: '12-2030',
  cardCvv2Value: '123'
};
const body = JSON.stringify(bodyObj);

const ts = Math.floor(Date.now()/1000).toString();
const qs = `apikey=${APIKEY}`;

const prehash = ts + RP + qs + body;
const hmac = crypto.createHmac('sha256', SECRET).update(prehash).digest('hex');
const xpt = `xv2:${ts}:${hmac}`;

console.log('LEN', {
  secret_len: SECRET.length,
  ts: ts.length, rp: RP.length, qs: qs.length, body: body.length, prehash: prehash.length
});
console.log('DBG', { ts, RP, qs, body, xpt });

axios.post(`https://sandbox.api.visa.com${RP}?${qs}`, body, {
  headers: { 'Content-Type':'application/json', 'x-pay-token': xpt }
}).then(r => {
  console.log('STATUS', r.status);
  console.log('DATA', r.data);
}).catch(e => {
  console.error('ERR', e.response?.status, e.response?.data || e.message);
});
