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
          Этап C: 60 досок, 40 комплектов фигур, 25 фонов, материалы и эффекты хода, взятия, шаха, мата и среды. Силу эффектов можно уменьшить или выключить.
        </p>
      </div>
      <CustomizeStudio />
    </div>
  );
}
