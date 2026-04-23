import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ContragentSearch } from "./ContragentSearch";
import { GoodsSelector } from "./GoodsSelector";
import { GoodsCart } from "./GoodsCart";
import { getWarehouses, getOrganizations, getPayboxes, getPriceTypes, createSale } from "@/lib/api";
import type { CartItem, Contragent, CreateSalePayload, Organization, Paybox, PriceType, Warehouse } from "@/types";
import { toast } from "sonner";

interface OrderFormProps {
  token: string;
  disabled?: boolean;
}

export function OrderForm({ token, disabled = false }: OrderFormProps) {
  const [contragent, setContragent] = useState<Contragent | null>(null);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [payboxes, setPayboxes] = useState<Paybox[]>([]);
  const [priceTypes, setPriceTypes] = useState<PriceType[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("");
  const [selectedOrganization, setSelectedOrganization] = useState<string>("");
  const [selectedPaybox, setSelectedPaybox] = useState<string>("");
  const [selectedPriceType, setSelectedPriceType] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [goodsSelectorOpen, setGoodsSelectorOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (!disabled && token) {
      Promise.all([
        getWarehouses(token).then(setWarehouses),
        getOrganizations(token).then(setOrganizations),
        getPayboxes(token).then(setPayboxes),
        getPriceTypes(token).then(setPriceTypes),
      ]).catch((err) => {
        console.error(err);
        toast.error("Ошибка загрузки данных", { description: err.message });
      });
    }
  }, [token, disabled]);

  const addToCart = (item: { 
    nomenclature: number; 
    name: string; 
    price: number; 
    quantity: number; 
    unit: number; 
    discount: number; 
    sum_discounted: number;
  }) => {
    const cartItem: CartItem = {
      id: item.nomenclature,         
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      unit: item.unit,
      discount: item.discount,
      sum_discounted: item.sum_discounted,
    };
    setCart([...cart, cartItem]);
    toast.success("Товар добавлен", { description: item.name });
  };

  const updateCartItem = (index: number, field: keyof CartItem, value: number) => {
    if (value < 0) value = 0;
    const newCart = [...cart];
    newCart[index] = { ...newCart[index], [field]: value };
    if (field === "price" || field === "quantity" || field === "discount") {
      newCart[index].sum_discounted = newCart[index].discount;
    }
    setCart(newCart);
  };

  const removeCartItem = (index: number) => {
    const removedItem = cart[index];
    setCart(cart.filter((_, i) => i !== index));
    toast.info("Товар удалён", { description: removedItem.name });
  };

  const totalPaid = cart.reduce(
    (sum, item) => sum + item.price * item.quantity - item.discount,
    0
  );

  const buildPayload = (status: boolean): CreateSalePayload => {
    if (cart.length === 0) {
      throw new Error("Корзина пуста");
    }

    const nominalSum = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const paidAmount = totalPaid;

    const goodsArray = cart.map((item) => ({
      price_type: Number(selectedPriceType),   
      price: Number(item.price),
      quantity: Number(item.quantity),
      unit: Number(item.unit) || 116,
      discount: Number(item.discount) || 0,
      sum_discounted: Number(item.discount) || 0,
      nomenclature: Number(item.id),
      nomenclature_name: item.name,
    }));

    const payload: CreateSalePayload = {
      priority: 0,
      dated: Math.floor(Date.now() / 1000),
      operation: "Заказ",
      tax_included: true,
      tax_active: true,
      goods: goodsArray,
      comment: comment.trim() === "" ? undefined : comment, 
      warehouse: Number(selectedWarehouse),
      contragent: contragent ? Number(contragent.id) : null,
      organization: Number(selectedOrganization),
      status: status,
      paid_doc: status ? paidAmount : 0,
      paid_rubles: status ? paidAmount : 0,
      paid_loyality: 0,
      sales_manager: 125,
      sum: nominalSum,
      nomenclature_count: cart.length,
    };

    //console.log("📦 Отправляемый payload:", JSON.stringify(payload, null, 2));
    return payload;
  };

  const handleCreate = async (status: boolean) => {
    // Проверяем только склад, организацию и счёт (клиент не обязателен)
    if (!selectedWarehouse || !selectedOrganization || !selectedPaybox || !selectedPriceType) {
      toast.warning("Не заполнены обязательные поля", {
        description: "Склад, организация, счет и тип цен должны быть выбраны.",
      });
      return;
    }
    if (cart.length === 0) {
      toast.warning("Корзина пуста", {
        description: "Добавьте хотя бы один товар.",
      });
      return;
    }
    setLoading(true);
    try {
      const payload = buildPayload(status);
      const result = await createSale(token, payload);
      const message = status ? "Заказ создан и проведён" : "Заказ создан";
      toast.success(message, { description: `Статус: ${result.id || 'успешно'}` });
    } catch (err: any) {
      toast.error("Ошибка при создании заказа", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Клиент</CardTitle>
        </CardHeader>
        <CardContent>
          <ContragentSearch token={token} onSelect={setContragent}/>
          {contragent && (
            <div className="mt-2 text-sm text-green-600">
              Выбран: {contragent.name} {contragent.phone}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Склад</CardTitle></CardHeader>
          <CardContent>
            <Select value={selectedWarehouse} onValueChange={setSelectedWarehouse} disabled={disabled}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Выберите" /></SelectTrigger>
              <SelectContent className="min-w-[200px] max-w-[300px]">
                {warehouses.map(w => (
                  <SelectItem key={w.id} value={String(w.id)}>{w.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Организация</CardTitle></CardHeader>
          <CardContent>
            <Select value={selectedOrganization} onValueChange={setSelectedOrganization} disabled={disabled}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Выберите" /></SelectTrigger>
              <SelectContent className="min-w-[200px] max-w-[300px]">
                {organizations.map(o => (
                  <SelectItem key={o.id} value={String(o.id)}>{o.full_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Счёт</CardTitle></CardHeader>
          <CardContent>
            <Select value={selectedPaybox} onValueChange={setSelectedPaybox} disabled={disabled}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Выберите" /></SelectTrigger>
              <SelectContent className="min-w-[200px] max-w-[300px]">
                {payboxes.map(p => (
                  <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Тип цен</CardTitle></CardHeader>
          <CardContent>
            <Select value={selectedPriceType} onValueChange={setSelectedPriceType} disabled={disabled}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Выберите" /></SelectTrigger>
              <SelectContent className="min-w-[200px] max-w-[300px]">
                {priceTypes.map(pt => (
                  <SelectItem key={pt.id} value={String(pt.id)}>{pt.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Товары</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Button className="text-white" onClick={() => setGoodsSelectorOpen(true)} disabled={disabled}>
            Добавить товар
          </Button>
          {cart.length > 0 && (
            <GoodsCart items={cart} onUpdate={updateCartItem} onRemove={removeCartItem} />
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Комментарий к заказу</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Введите комментарий (необязательно)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={disabled}
          />
        </CardContent>
      </Card>

      <div className="flex justify-between items-center text-lg font-semibold p-4 bg-muted rounded-lg">
        <span>Итого к оплате:</span>
        <span>{totalPaid} ₽</span>
      </div>

      <div className="flex gap-4 justify-end">
        <Button variant="outline" onClick={() => handleCreate(false)} disabled={disabled || loading}>
          Создать продажу
        </Button>
        <Button className="text-white" onClick={() => handleCreate(true)} disabled={disabled || loading}>
          Создать и провести
        </Button>
      </div>

      <GoodsSelector
        token={token}
        open={goodsSelectorOpen}
        onClose={() => setGoodsSelectorOpen(false)}
        onAdd={addToCart}
      />
    </div>
  );
}