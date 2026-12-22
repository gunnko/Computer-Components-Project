export const CATEGORY_OPTIONS = [
  { value: 'CPU', label: 'Processors (CPU)' },
  { value: 'GPU', label: 'Graphics Cards (GPU)' },
  { value: 'RAM', label: 'Memory (RAM)' },
  { value: 'Motherboard', label: 'Motherboards' },
  { value: 'SSD', label: 'Storage (SSD)' },
  { value: 'PSU', label: 'Power Supplies (PSU)' },
  { value: 'Case', label: 'PC Cases' },
  { value: 'Cooler', label: 'Coolers' },
  { value: 'Peripherals', label: 'Keyboards & Accessories' },
];

// Products saved earlier with the old category names still show up correctly.
const LEGACY_CATEGORIES = {
  Islemci: 'CPU',
  'Ekran Karti': 'GPU',
  Anakart: 'Motherboard',
  'Guc Kaynagi': 'PSU',
  Kasa: 'Case',
  Sogutucu: 'Cooler',
  Elektronik: 'Peripherals',
};

export function normalizeCategory(category) {
  return LEGACY_CATEGORIES[category] || category || 'Other';
}

export const CATEGORY_LABELS = {
  all: 'All products',
  ...Object.fromEntries(CATEGORY_OPTIONS.map((item) => [item.value, item.label])),
};

export function getCategoryLabel(category) {
  const key = normalizeCategory(category);
  return CATEGORY_LABELS[key] || key;
}

export function formatPrice(price) {
  return `${Number(price || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}

export function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatStatus(status) {
  if (!status || status === 'TAMAMLANDI' || status === 'COMPLETED') return 'Completed';
  return status.charAt(0) + status.slice(1).toLowerCase();
}
