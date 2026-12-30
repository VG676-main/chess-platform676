export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--line)] py-8">
      <div className="page-shell flex flex-col gap-2 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
        <p>Larpchess — шахматная платформа. Партии, разбор, задачи и обучение сохраняются для аккаунта.</p>
        <p>Тренер Null опирается только на ваши сохранённые результаты.</p>
      </div>
    </footer>
  );
}
