import { createSignal, For, Show } from 'solid-js';
import { ChevronDown, HelpCircle } from 'lucide-solid';

const faqs = [
  {
    q: 'Apakah akun yang dijual aman dan original?',
    a: 'Ya, semua akun yang kami jual adalah akun premium original. Kami menjamin kualitas dan keamanan setiap akun yang dikirimkan kepada pelanggan.',
  },
  {
    q: 'Berapa lama proses pengiriman akun?',
    a: 'Pengiriman dilakukan secara otomatis setelah pembayaran terverifikasi, biasanya dalam waktu 1-5 menit. Akun dikirimkan langsung ke email yang kamu daftarkan.',
  },
  {
    q: 'Bagaimana cara melakukan pembayaran?',
    a: 'Kami menggunakan Midtrans sebagai payment gateway. Tersedia berbagai metode pembayaran: transfer bank, QRIS, GoPay, OVO, Dana, dan kartu kredit.',
  },
  {
    q: 'Apakah ada garansi jika akun bermasalah?',
    a: 'Tentu! Kami memberikan garansi replacement jika akun mengalami masalah dalam periode aktif. Hubungi support kami dan akan kami tangani segera.',
  },
  {
    q: 'Bisakah saya memeriksa status pesanan saya?',
    a: 'Ya, kamu bisa memeriksa status pesanan di halaman "Cek Status Order" menggunakan kode order yang dikirim ke emailmu setelah checkout.',
  },
  {
    q: 'Apakah data pribadi saya aman?',
    a: 'Data pribadi kamu disimpan dengan enkripsi dan tidak pernah dibagikan kepada pihak ketiga. Kami mengutamakan privasi dan keamanan data pelanggan.',
  },
];

export default function FAQ() {
  const [open, setOpen] = createSignal<number | null>(null);

  return (
    <section id="faq" class="py-24 px-4">
      <div class="max-w-3xl mx-auto">
        <div class="text-center mb-12 section-reveal">
          <span class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 text-sm font-semibold mb-4">
            <HelpCircle size={14} />
            FAQ
          </span>
          <h2 class="text-3xl md:text-4xl font-bold text-surface-900 dark:text-surface-100 mb-4">
            Pertanyaan yang Sering Ditanya
          </h2>
          <p class="text-surface-500 dark:text-surface-400">
            Tidak menemukan jawaban yang kamu cari? Hubungi kami.
          </p>
        </div>

        <div class="space-y-3">
          <For each={faqs}>
            {(faq, i) => (
              <div
                class="section-reveal rounded-2xl border overflow-hidden transition-all duration-200"
                style={`
                  animation-delay: ${i() * 60}ms;
                  background: var(--bg-elevated);
                  border-color: ${open() === i() ? '#0ea5e9' : 'var(--border)'};
                  box-shadow: ${open() === i() ? '0 0 0 1px rgba(14,165,233,0.3)' : 'none'};
                `}
              >
                <button
                  onClick={() => setOpen(open() === i() ? null : i())}
                  class="w-full flex items-center justify-between gap-4 px-6 py-4 text-left transition-colors duration-200"
                >
                  <span class="font-semibold text-surface-900 dark:text-surface-100 text-sm md:text-base">{faq.q}</span>
                  <div
                    style={`transform: rotate(${open() === i() ? '180deg' : '0deg'}); transition: transform 0.3s ease; flex-shrink: 0; color: ${open() === i() ? '#0ea5e9' : 'var(--fg-muted)'};`}
                  >
                    <ChevronDown size={20} />
                  </div>
                </button>
                <Show when={open() === i()}>
                  <div
                    class="px-6 pb-5 text-sm text-surface-600 dark:text-surface-400 leading-relaxed"
                    style="animation: fadeDown 0.25s ease-out;"
                  >
                    {faq.a}
                  </div>
                </Show>
              </div>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}
