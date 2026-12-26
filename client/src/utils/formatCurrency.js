export function formatIDR(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return 'Rp 0';
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numeric);
}

export function formatCompactIDR(amount) {
  const numeric = Number(amount) || 0;
  if (numeric >= 1_000_000_000) {
    return `Rp ${(numeric / 1_000_000_000).toFixed(1).replace('.0', '')} M`;
  }
  if (numeric >= 1_000_000) {
    return `Rp ${(numeric / 1_000_000).toFixed(1).replace('.0', '')} jt`;
  }
  return formatIDR(numeric);
}
