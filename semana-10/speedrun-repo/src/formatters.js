function formatDigitsOnly(value) {
  return String(value).replace(/\D/g, "");
}

function formatBRL(cents) {
  const value = (cents / 100).toFixed(2).replace(".", ",");
  return `R$ ${value}`;
}

module.exports = { formatDigitsOnly, formatBRL };
