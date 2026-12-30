import type { Metadata } from "next";
import { ChessShop } from "@/components/customize/ChessShop";

export const metadata: Metadata = {
  title: "Магазин оформления",
};

export default function ShopPage() {
  return (
    <div className="page-shell rise">
      <div className="mb-6">
        <p className="eyebrow">Галерея</p>
        <h1 className="display mt-2 text-4xl">Магазин шахмат</h1>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">
          85 досок, 60 комплектов фигур, 50 фонов и готовые темы. Любой предмет можно применить сразу и сохранить в свою коллекцию.
        </p>
      </div>
      <ChessShop />
    </div>
  );
}
