"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authNav, primaryNav } from "@/lib/navigation";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--ivory)_82%,white)] backdrop-blur-xl">
      <div className="page-shell flex h-[var(--header-h)] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--pine)] text-lg text-[#f7fbf8]">
            ♔
          </span>
          <span className="display text-[1.45rem]">Kaissa</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Основная навигация">
          {primaryNav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-bold transition-colors ${
                  active
                    ? "bg-[var(--pine-soft)] text-[var(--pine-deep)]"
                    : "text-[var(--ink-soft)] hover:bg-black/5 hover:text-[var(--ink)]"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {authNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.href === "/register" ? "btn btn-primary min-h-11 px-4" : "btn btn-ghost min-h-11 px-4"
              }
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="md:hidden">
          <Link href="/play" className="btn btn-primary min-h-11 px-4">
            Играть
          </Link>
        </div>
      </div>
    </header>
  );
}
