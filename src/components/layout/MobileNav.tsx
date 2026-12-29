"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Главная" },
  { href: "/play", label: "Играть" },
  { href: "/profile", label: "Профиль" },
  { href: "/login", label: "Войти" },
] as const;

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_92%,white)] px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 md:hidden"
      aria-label="Мобильная навигация"
    >
      <ul className="grid grid-cols-4 gap-1">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex min-h-12 flex-col items-center justify-center rounded-2xl text-xs font-bold ${
                  active
                    ? "bg-[var(--pine-soft)] text-[var(--pine-deep)]"
                    : "text-[var(--muted)]"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
