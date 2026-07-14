/** Format angka menjadi Rupiah. */
export function formatRupiah(value: number): string {
  if (value === 0) return 'Gratis';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

/** Format tanggal Indonesia (mis. 12 Juli 2026). */
export function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));
}

/** Format angka ringkas: 1.2K, 3.4M. */
export function formatCompact(value: number): string {
  return new Intl.NumberFormat('id-ID', { notation: 'compact' }).format(value);
}

/** Nama hari (0 = Minggu). */
export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
