import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeftRight, RefreshCw } from "lucide-react";
import type { CryptoData } from "@shared/schema";

const FIAT_CURRENCIES = [
  { id: "usd", symbol: "USD", name: "US Dollar" },
  { id: "eur", symbol: "EUR", name: "Euro" },
  { id: "gbp", symbol: "GBP", name: "British Pound" },
  { id: "jpy", symbol: "JPY", name: "Japanese Yen" },
  { id: "cad", symbol: "CAD", name: "Canadian Dollar" },
  { id: "aud", symbol: "AUD", name: "Australian Dollar" },
];

export function CurrencyConverter() {
  const [amount, setAmount] = useState("1");
  const [fromCurrency, setFromCurrency] = useState("bitcoin");
  const [toCurrency, setToCurrency] = useState("usd");
  const [convertedAmount, setConvertedAmount] = useState<number>(0);

  const { data: cryptos, isLoading } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
  });

  useEffect(() => {
    if (!cryptos) return;

    const numAmount = parseFloat(amount) || 0;
    const fromCrypto = cryptos.find((c) => c.id === fromCurrency);
    const toCrypto = cryptos.find((c) => c.id === toCurrency);

    if (fromCrypto && toCurrency === "usd") {
      setConvertedAmount(numAmount * fromCrypto.current_price);
    } else if (fromCrypto && toCrypto) {
      const usdValue = numAmount * fromCrypto.current_price;
      setConvertedAmount(usdValue / toCrypto.current_price);
    } else if (fromCurrency === "usd" && toCrypto) {
      setConvertedAmount(numAmount / toCrypto.current_price);
    } else {
      const fromCryptoPrice = fromCrypto?.current_price || 1;
      const exchangeRates: Record<string, number> = {
        usd: 1,
        eur: 0.92,
        gbp: 0.79,
        jpy: 149.5,
        cad: 1.36,
        aud: 1.53,
      };
      const toRate = exchangeRates[toCurrency] || 1;
      setConvertedAmount(numAmount * fromCryptoPrice * toRate);
    }
  }, [amount, fromCurrency, toCurrency, cryptos]);

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const allCurrencies = [
    ...(cryptos?.slice(0, 20).map((c) => ({
      id: c.id,
      symbol: c.symbol.toUpperCase(),
      name: c.name,
      image: c.image,
    })) || []),
    ...FIAT_CURRENCIES.map((f) => ({
      id: f.id,
      symbol: f.symbol,
      name: f.name,
      image: undefined,
    })),
  ];

  const fromCurrencyData = allCurrencies.find((c) => c.id === fromCurrency);
  const toCurrencyData = allCurrencies.find((c) => c.id === toCurrency);

  function formatResult(value: number): string {
    if (value >= 1000000) {
      return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
    }
    if (value >= 1) {
      return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
    }
    return value.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 8 });
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <ArrowLeftRight className="h-5 w-5 text-primary" />
          Currency Converter
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Amount
          </label>
          <div className="flex gap-2">
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="font-mono"
              placeholder="0.00"
              data-testid="input-converter-amount"
            />
            <Select value={fromCurrency} onValueChange={setFromCurrency}>
              <SelectTrigger className="w-32" data-testid="select-from-currency">
                <SelectValue>
                  {fromCurrencyData && (
                    <div className="flex items-center gap-2">
                      {fromCurrencyData.image && (
                        <img
                          src={fromCurrencyData.image}
                          alt=""
                          className="h-4 w-4 rounded-full"
                        />
                      )}
                      <span>{fromCurrencyData.symbol}</span>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {allCurrencies.map((currency) => (
                  <SelectItem key={currency.id} value={currency.id}>
                    <div className="flex items-center gap-2">
                      {currency.image && (
                        <img
                          src={currency.image}
                          alt=""
                          className="h-4 w-4 rounded-full"
                        />
                      )}
                      <span>{currency.symbol}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex justify-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={swapCurrencies}
            data-testid="button-swap-currencies"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Converted To
          </label>
          <div className="flex gap-2">
            <div className="flex-1 flex items-center px-3 py-2 bg-muted rounded-md font-mono text-lg">
              {formatResult(convertedAmount)}
            </div>
            <Select value={toCurrency} onValueChange={setToCurrency}>
              <SelectTrigger className="w-32" data-testid="select-to-currency">
                <SelectValue>
                  {toCurrencyData && (
                    <div className="flex items-center gap-2">
                      {toCurrencyData.image && (
                        <img
                          src={toCurrencyData.image}
                          alt=""
                          className="h-4 w-4 rounded-full"
                        />
                      )}
                      <span>{toCurrencyData.symbol}</span>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {allCurrencies.map((currency) => (
                  <SelectItem key={currency.id} value={currency.id}>
                    <div className="flex items-center gap-2">
                      {currency.image && (
                        <img
                          src={currency.image}
                          alt=""
                          className="h-4 w-4 rounded-full"
                        />
                      )}
                      <span>{currency.symbol}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground text-center">
            1 {fromCurrencyData?.symbol} ={" "}
            <span className="font-mono">
              {formatResult(convertedAmount / (parseFloat(amount) || 1))}
            </span>{" "}
            {toCurrencyData?.symbol}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
