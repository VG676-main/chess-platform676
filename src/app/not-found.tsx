import { ButtonLink } from "@/components/ui/ButtonLink";

export default function NotFound() {
  return (
    <div className="page-shell">
      <p className="eyebrow">404</p>
      <h1 className="display mt-3 text-5xl">Страница не найдена</h1>
      <p className="muted mt-4 max-w-md leading-7">
        Такого маршрута пока нет. Вернитесь на главную или откройте доску.
      </p>
      <div className="mt-6">
        <ButtonLink href="/">На главную</ButtonLink>
      </div>
    </div>
  );
}
