import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { getContragents } from "@/lib/api";
import { toast } from "sonner";
import type { Contragent } from "@/types";

interface ContragentSearchProps {
  token: string;
  onSelect: (contragent: Contragent) => void;
  disabled?: boolean;
}

export function ContragentSearch({ token, onSelect, disabled = false }: ContragentSearchProps) {
  const [phone, setPhone] = useState("");
  const [results, setResults] = useState<Contragent[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const getDigits = (str: string) => str.replace(/\D/g, "");
  const isValidPhone = (phoneNumber: string) => getDigits(phoneNumber).length === 11;

  const handleSearch = async () => {
    const digits = getDigits(phone);
    if (!isValidPhone(phone)) {
      toast.error("Неверный формат номера", {
        description: "Номер должен содержать 11 цифр.",
      });
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const data = await getContragents(token, digits);
      setResults(data);
      if (data.length === 0) {
        toast.info("Клиент не найден", {
          description: "Вы можете продолжить без выбора клиента.",
        });
      }
    } catch (err) {
      console.error(err);
      toast.error("Ошибка поиска", { description: "Не удалось выполнить поиск клиента." });
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (contragent: Contragent) => {
    onSelect(contragent);
    setResults([]);
    setSearched(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          placeholder="Введите номер телефона"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            if (searched) setResults([]);
            setSearched(false);
          }}
          disabled={disabled}
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleSearch}
          
          className="shrink-0"
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>

      {loading && <div className="text-sm text-muted-foreground">Поиск...</div>}

      {results.length > 0 && (
        <div className="border rounded-md divide-y">
          {results.map((c) => (
            <div
              key={c.id}
              className="p-2 cursor-pointer hover:bg-muted"
              onClick={() => handleSelect(c)}
            >
              {c.name} {c.phone && `(${c.phone})`}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}