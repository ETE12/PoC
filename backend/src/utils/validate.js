const NAME_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,60}$/; 
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isVisa(cardNumber) {
  const digits = String(cardNumber || '').replace(/\D/g, '');
  if (!/^4\d{15}$/.test(digits)) return false;
  let sum = 0, dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (dbl) { n *= 2; if (n > 9) n -= 9; }
    sum += n; dbl = !dbl;
  }
  return sum % 10 === 0;
}

function validMonth(mm) { return /^(0[1-9]|1[0-2])$/.test(String(mm || '')); }
function validYearYY(yy) { return /^\d{2}$/.test(String(yy || '')); }
function toFourDigitYear(yy) {
  const n = Number(yy);
  return (2000 + n).toString();
}
function validCVV(cvv) { return /^\d{3}$/.test(String(cvv || '')); }

export const Validators = {
  NAME_RE,
  EMAIL_RE,
  isVisa,
  validMonth,
  validYearYY,
  toFourDigitYear,
  validCVV
};
