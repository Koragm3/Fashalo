export const formatCurrency = (n, locale = "sv-SE", currency = "SEK") =>
  new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
