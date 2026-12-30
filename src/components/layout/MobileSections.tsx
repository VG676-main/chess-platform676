"use client";

import Link from "next/link";
import { useRef } from "react";
import { primaryNav } from "@/lib/navigation";

export function MobileSections() {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  return (
    <details ref={detailsRef} className="page-shell pb-2 md:hidden">
      <summary className="cursor-pointer py-2 text-sm font-bold text-[var(--ink-soft)]">Разделы</summary>
      <nav className="flex flex-wrap gap-2 pb-2" aria-label="Разделы">
        {primaryNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-full px-3 py-2 text-sm font-bold text-[var(--ink-soft)]"
            onClick={() => {
              if (detailsRef.current) detailsRef.current.open = false;
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </details>
  );
}
