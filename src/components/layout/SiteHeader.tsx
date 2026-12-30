import Link from "next/link";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { primaryNav } from "@/lib/navigation";

export function SiteHeader({
  nickname,
  unread = 0,
}: {
  nickname: string | null;
  unread?: number;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--ivory)_82%,white)] backdrop-blur-xl">
      <div className="page-shell flex h-[var(--header-h)] min-w-0 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--pine)] text-lg text-[#f7fbf8]">
            ♔
          </span>
          <span className="display text-[1.45rem]">Larpchess</span>
        </Link>

        <div className="relative hidden min-w-0 flex-1 md:block">
          <nav className="flex min-w-0 items-center gap-1 overflow-x-auto pr-6" aria-label="Основная навигация">
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 rounded-full px-2.5 py-2 text-sm font-bold text-[var(--ink-soft)] transition-colors hover:bg-black/5 hover:text-[var(--ink)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <span className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[color-mix(in_srgb,var(--ivory)_82%,white)] to-transparent" aria-hidden="true" />
        </div>

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          {nickname ? (
            <>
              <Link href="/play" className="btn btn-ghost min-h-11 whitespace-nowrap px-4">
                {unread > 0 ? `Ходы: ${unread}` : "Мои партии"}
              </Link>
              <Link href="/settings" className="btn btn-ghost min-h-11 whitespace-nowrap px-4">
                {nickname}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost min-h-11 px-4">
                Войти
              </Link>
              <Link href="/register" className="btn btn-primary min-h-11 px-4">
                Регистрация
              </Link>
            </>
          )}
        </div>

        <div className="md:hidden">
          <Link href="/play" className="btn btn-primary min-h-11 px-4">
            Играть
          </Link>
        </div>
      </div>
      <nav className="page-shell flex gap-2 overflow-x-auto pb-2 md:hidden" aria-label="Разделы">
        {primaryNav.map((item) => (
          <Link key={item.href} href={item.href} className="shrink-0 rounded-full px-3 py-2 text-sm font-bold text-[var(--ink-soft)]">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
