import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import type { CartItem } from "@/types";

interface GoodsCartProps {
  items: CartItem[];
  onUpdate: (index: number, field: keyof CartItem, value: number) => void;
  onRemove: (index: number) => void;
}

export function GoodsCart({ items, onUpdate, onRemove }: GoodsCartProps) {
  return (
    <div className="space-y-4">
      {items.map((item, idx) => (
        <Card key={idx}>
          <CardContent className="p-4 space-y-3">
            <div className="font-medium text-lg break-words">{item.name}</div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground">Цена</label>
                <Input
                  type="number"
                  min="0"
                  value={item.price}
                  onChange={(e) => onUpdate(idx, "price", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Кол-во</label>
                <Input
                  type="number"
                  min="0"
                  value={item.quantity}
                  onChange={(e) => onUpdate(idx, "quantity", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Скидка</label>
                <Input
                  type="number"
                  min="0"
                  value={item.discount}
                  onChange={(e) => onUpdate(idx, "discount", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Сумма</label>
                <div className="text-base font-semibold mt-1">
                  {item.price * item.quantity - item.discount}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(idx)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Удалить
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}