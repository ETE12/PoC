export const RATES = {
  MXN: 1,
  USD: 0.054,  
  EUR: 0.050   
};

export function convertFromMXN(centsMXN, toCurrency='MXN') {
  const rate = RATES[toCurrency] ?? 1;
  return Math.round(centsMXN * rate);
}
