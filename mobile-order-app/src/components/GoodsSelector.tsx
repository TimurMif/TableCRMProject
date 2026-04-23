import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getNomenclatures } from "@/lib/api";
import type { Nomenclature } from "@/types";

interface GoodsSelectorProps {
  token: string;
  open: boolean;
  onClose: () => void;
  onAdd: (item: {
    nomenclature: number;
    name: string;
    price: number;
    quantity: number;
    unit: number;
    discount: number;
    sum_discounted: number;
  }) => void;
}

export function GoodsSelector({ token, open, onClose, onAdd }: GoodsSelectorProps) {
  const [goods, setGoods] = useState<Nomenclature[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (open) {
      getNomenclatures(token).then(setGoods).catch(console.error);
    }
  }, [open, token]);

  const filtered = goods.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (g: Nomenclature) => {
    onAdd({
      nomenclature: g.id,
      name: g.name,
      price: g.price || 0,
      quantity: 1,
      unit: g.unit || 116,
      discount: 0,
      sum_discounted: 0,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Выберите товар</DialogTitle>
          <DialogDescription>
            Список доступных товаров. Выберите нужный, чтобы добавить в заказ.
          </DialogDescription>
        </DialogHeader>
        <Input
          placeholder="Поиск..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="space-y-2 mt-2">
          {filtered.map((g) => (
            <div key={g.id} className="flex justify-between items-center border-b pb-2">
              <span>{g.name}</span>
              <Button className="text-white" size="sm" onClick={() => handleAdd(g)}>Выбрать</Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}