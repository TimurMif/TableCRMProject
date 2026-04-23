import { useState } from "react";
import { Toaster, toast } from "sonner";
import { TokenForm } from "@/components/TokenForm";
import { OrderForm } from "@/components/OrderForm";
import { getWarehouses } from "@/lib/api";

export default function App() {
  // Загружаем сохранённый токен только для отображения в поле ввода, но не проверяем автоматически
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem("tablecrm_token");
  });
  const [isTokenValid, setIsTokenValid] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState<boolean>(false);

  const validateToken = async (tkn: string) => {
    setIsChecking(true);
    try {
      await getWarehouses(tkn);
      setIsTokenValid(true);
      localStorage.setItem("tablecrm_token", tkn);
      setToken(tkn);
      toast.success("Токен принят", {
        description: "Теперь вы можете заполнить форму заказа.",
      });
    } catch (error) {
      console.error("Неверный токен:", error);
      setIsTokenValid(false);
      localStorage.removeItem("tablecrm_token");
      setToken(null);
      toast.error("Неверный токен", {
        description: "Пожалуйста, проверьте токен и попробуйте снова.",
      });
    } finally {
      setIsChecking(false);
    }
  };

  const handleTokenSubmit = (newToken: string) => {
    validateToken(newToken);
  };

  return (
    <main className="container max-w-md mx-auto p-4 pb-20">
      <Toaster position="top-center" richColors />
      <h1 className="text-2xl font-bold mb-6">Оформление заказа</h1>

      <TokenForm 
        onTokenSubmit={handleTokenSubmit} 
        disabled={isChecking} 
        initialToken={token || ""} 
      />

      <div className="mt-6">
        {isChecking && (
          <div className="text-center text-muted-foreground mb-4">
            Проверка токена...
          </div>
        )}
        <OrderForm token={token || ""} disabled={!isTokenValid} />
      </div>
    </main>
  );
}