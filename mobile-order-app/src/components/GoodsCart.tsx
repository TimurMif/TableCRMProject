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

// Функция для безопасного преобразования в число
const toNumber = (val: string): number => {
  if (val === "" || val === ".") return 0;
  const num = Number(val);
  return isNaN(num) ? 0 : num;
};

// Функция для вычисления суммы с гарантией неотрицательности
const calculateSum = (price: number, quantity: number, discount: number): number => {
  return Math.max(0, price * quantity - discount);
};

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
                  type="text"
                  inputMode="decimal"
                  value={item.price === 0 ? "" : item.price}
                  placeholder="0"
                  onChange={(e) => {
                    const val = e.target.value;
                    // Разрешаем пустую строку, цифры и одну точку
                    if (val === "" || /^\d*\.?\d*$/.test(val)) {
                      onUpdate(idx, "price", toNumber(val));
                    }
                  }}
                />
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground">Кол-во</label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={item.quantity === 0 ? "" : item.quantity}
                  placeholder="0"
                  onChange={(e) => {
                    const val = e.target.value;
                    // Только цифры
                    if (val === "" || /^\d+$/.test(val)) {
                      onUpdate(idx, "quantity", toNumber(val));
                    }
                  }}
                />
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground">Скидка</label>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={item.discount === 0 ? "" : item.discount}
                  placeholder="0"
                  onChange={(e) => {
                    const val = e.target.value;
                    // Разрешаем пустую строку, цифры и одну точку
                    if (val === "" || /^\d*\.?\d*$/.test(val)) {
                      onUpdate(idx, "discount", toNumber(val));
                    }
                  }}
                />
              </div>
              
              <div>
                <label className="text-sm text-muted-foreground">Сумма</label>
                <div className="text-base font-semibold mt-1">
                  {calculateSum(item.price, item.quantity, item.discount)}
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