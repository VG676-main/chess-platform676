import type { Metadata } from "next";
import Link from "next/link";
import { CustomizeStudio } from "@/components/customize/CustomizeStudio";

export const metadata: Metadata = {
  title: "Оформление",
};

export default function CustomizePage() {
  return (
    <div className="page-shell rise">
      <div className="mb-6">
        <p className="eyebrow">Коллекция</p>
        <h1 className="display mt-2 text-4xl">Оформление шахмат</h1>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">
          85 досок, 60 комплектов фигур, 50 фонов, материалы, эффекты, звук, свет и камера. Готовые темы и свои комбинации можно сохранить, скопировать и загрузить.
        </p>
        <p className="mt-3">
          <Link href="/shop" className="btn btn-secondary">
            Открыть магазин
          </Link>
        </p>
      </div>
      <CustomizeStudio />
    </div>
  );
}
