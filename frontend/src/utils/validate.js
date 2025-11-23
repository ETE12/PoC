export const NAME_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,60}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function onlyDigits(s=''){ return s.replace(/\D/g,''); }

export function isVisa(number) {
  const digits = onlyDigits(number);
  if (!/^4\d{15}$/.test(digits)) return false;
  // Luhn
  let sum=0, dbl=false;
  for (let i=digits.length-1; i>=0; i--) {
    let n = Number(digits[i]);
    if (dbl) { n*=2; if (n>9) n-=9; }
    sum+=n; dbl=!dbl;
  }
  return sum%10===0;
}

export const validMonth = (mm) => /^(0[1-9]|1[0-2])$/.test(String(mm||''));
export const validYearYY = (yy) => /^\d{2}$/.test(String(yy||''));
export const validCVV = (cvv) => /^\d{3}$/.test(String(cvv||''));
export function validateRequiredText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateRequiredNumber(value) {
  return typeof value === "number" && !Number.isNaN(value);
}

