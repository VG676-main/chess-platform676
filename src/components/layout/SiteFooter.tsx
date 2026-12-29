export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--line)] py-8">
      <div className="page-shell flex flex-col gap-2 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
        <p>Larpchess — шахматная платформа. Аккаунты и профили уже связаны с базой данных.</p>
        <p>Партии, боты и сообщество появятся на следующих этапах.</p>
      </div>
    </footer>
  );
}
