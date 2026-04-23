import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TokenFormProps {
  onTokenSubmit: (token: string) => void;
  disabled?: boolean;
  initialToken?: string;
}

export function TokenForm({ onTokenSubmit, disabled = false, initialToken = "" }: TokenFormProps) {
  const [token, setToken] = useState(initialToken);

  useEffect(() => {
    setToken(initialToken);
  }, [initialToken]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (token.trim() && !disabled) onTokenSubmit(token.trim());
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Подключение кассы</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Введите токен кассы"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            disabled={disabled}
          />
          <Button type="submit" className="w-full text-white" disabled={disabled}>
            {disabled ? "Проверка..." : "Подключить"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}