'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Beranda', icon: 'home', iconActive: 'home' },
  { path: '/pricing', label: 'Paket Pro', icon: 'workspace_premium', iconActive: 'workspace_premium' },
  { path: '/account', label: 'Akun', icon: 'person', iconActive: 'person' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 w-full z-50 pb-safe bg-white/95 backdrop-blur-md border-t border-[#303B34]/12 no-print">
      <div className="h-16 px-2 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex-1 flex flex-col items-center justify-center min-h-[48px] transition-colors ${
                isActive
                  ? 'text-[#214D38] font-bold'
                  : 'text-[#303B34]/65'
              }`}
            >
              <span className="material-symbols-outlined text-[24px]"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>
                {item.icon}
              </span>
              <span className="text-[11px] font-semibold mt-0.5 leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
