import { JSX, children } from 'solid-js';
import AdminSidebar from './AdminSidebar';

interface Props {
  children: JSX.Element;
}

export default function AdminShell(props: Props) {
  return (
    <div class="min-h-screen" style="background: var(--bg);">
      <AdminSidebar />
      {/* Main content */}
      <main
        class="transition-all duration-300 pt-14 lg:pt-0"
        style="padding-left: 240px;"
        id="admin-main"
      >
        <div class="max-w-7xl mx-auto px-6 py-8">
          {props.children}
        </div>
      </main>
      <script>{`
        // Adjust main padding based on sidebar state
        const sidebar = document.querySelector('aside');
        if (sidebar) {
          const observer = new MutationObserver(() => {
            const w = sidebar.style.width;
            const main = document.getElementById('admin-main');
            if (main && w) main.style.paddingLeft = w;
          });
          observer.observe(sidebar, { attributes: true, attributeFilter: ['style'] });
        }
      `}</script>
    </div>
  );
}
