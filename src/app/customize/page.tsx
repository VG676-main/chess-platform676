import type { Metadata } from "next";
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
          Этап A: 15 досок, 10 комплектов фигур, 10 фонов и 5 готовых тем. Доску, фигуры, фон и цвета можно сочетать самостоятельно.
        </p>
      </div>
      <CustomizeStudio />
    </div>
  );
}
