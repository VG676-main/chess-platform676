import Link from "next/link";

export function MobileNav({ signedIn }: { signedIn: boolean }) {
  const items = [
    { href: "/", label: "Главная" },
    { href: "/play", label: "Играть" },
    { href: "/bots", label: "Боты" },
    { href: "/profile", label: "Профиль" },
    signedIn
      ? { href: "/settings", label: "Ещё" }
      : { href: "/login", label: "Войти" },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_92%,white)] px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 md:hidden"
      aria-label="Мобильная навигация"
    >
      <ul className="grid grid-cols-5 gap-1">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex min-h-12 flex-col items-center justify-center rounded-2xl text-xs font-bold text-[var(--muted)]"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
