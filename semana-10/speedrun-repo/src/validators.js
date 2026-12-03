function normalizeDigits(value) {
  return String(value).replace(/\D/g, "");
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
}

function validateCPF(cpf) {
  const digits = normalizeDigits(cpf);
  return digits.length === 11 && !/^(\d)\1{10}$/.test(digits);
}

function validatePhone(phone) {
  return normalizeDigits(phone).length === 11;
}

module.exports = { normalizeDigits, validateEmail, validateCPF, validatePhone };
