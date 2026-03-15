export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
}

export function formatDateShort(dateStr: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr));
}

export function getOrderStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: 'Menunggu Pembayaran',
    paid: 'Pembayaran Diterima',
    fulfilled: 'Selesai',
    failed: 'Gagal',
    expired: 'Kedaluwarsa',
    cancelled: 'Dibatalkan',
    out_of_stock: 'Stok Habis',
  };
  return map[status] || status;
}

export function getOrderStatusColor(status: string): string {
  const map: Record<string, string> = {
    pending: 'badge-yellow',
    paid: 'badge-blue',
    fulfilled: 'badge-green',
    failed: 'badge-red',
    expired: 'badge-gray',
    cancelled: 'badge-red',
    out_of_stock: 'badge-red',
  };
  return map[status] || 'badge-gray';
}

export function getEmailStatusColor(status: string): string {
  const map: Record<string, string> = {
    sent: 'badge-green',
    failed: 'badge-red',
    pending: 'badge-yellow',
  };
  return map[status] || 'badge-gray';
}

export function truncate(str: string, len = 40): string {
  return str.length > len ? str.slice(0, len) + '...' : str;
}

export function initScrollReveal() {
  if (typeof window === 'undefined') return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );
  document.querySelectorAll('.section-reveal').forEach(el => observer.observe(el));
}
