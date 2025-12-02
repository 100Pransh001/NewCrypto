import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeftRight, ArrowDown, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";
import type { CryptoData } from "@shared/schema";

const FIAT_CURRENCIES = [
  { id: "usd", symbol: "USD", name: "US Dollar" },
  { id: "eur", symbol: "EUR", name: "Euro" },
  { id: "gbp", symbol: "GBP", name: "British Pound" },
  { id: "jpy", symbol: "JPY", name: "Japanese Yen" },
  { id: "cad", symbol: "CAD", name: "Canadian Dollar" },
  { id: "aud", symbol: "AUD", name: "Australian Dollar" },
  { id: "chf", symbol: "CHF", name: "Swiss Franc" },
  { id: "cny", symbol: "CNY", name: "Chinese Yuan" },
  { id: "inr", symbol: "INR", name: "Indian Rupee" },
  { id: "krw", symbol: "KRW", name: "South Korean Won" },
];

const EXCHANGE_RATES: Record<string, number> = {
  usd: 1,
  eur: 0.92,
  gbp: 0.79,
  jpy: 149.5,
  cad: 1.36,
  aud: 1.53,
  chf: 0.88,
  cny: 7.24,
  inr: 83.12,
  krw: 1320.5,
};

export default function Converter() {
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
    const fromFiat = FIAT_CURRENCIES.find((f) => f.id === fromCurrency);
    const toFiat = FIAT_CURRENCIES.find((f) => f.id === toCurrency);

    if (fromCrypto && toFiat) {
      const usdValue = numAmount * fromCrypto.current_price;
      const toRate = EXCHANGE_RATES[toCurrency] || 1;
      setConvertedAmount(usdValue * toRate);
    } else if (fromCrypto && toCrypto) {
      const fromUsd = numAmount * fromCrypto.current_price;
      setConvertedAmount(fromUsd / toCrypto.current_price);
    } else if (fromFiat && toCrypto) {
      const fromRate = EXCHANGE_RATES[fromCurrency] || 1;
      const usdValue = numAmount / fromRate;
      setConvertedAmount(usdValue / toCrypto.current_price);
    } else if (fromFiat && toFiat) {
      const fromRate = EXCHANGE_RATES[fromCurrency] || 1;
      const toRate = EXCHANGE_RATES[toCurrency] || 1;
      const usdValue = numAmount / fromRate;
      setConvertedAmount(usdValue * toRate);
    }
  }, [amount, fromCurrency, toCurrency, cryptos]);

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const allCurrencies = [
    ...(cryptos?.slice(0, 50).map((c) => ({
      id: c.id,
      symbol: c.symbol.toUpperCase(),
      name: c.name,
      image: c.image,
      type: "crypto" as const,
      price: c.current_price,
      change: c.price_change_percentage_24h,
    })) || []),
    ...FIAT_CURRENCIES.map((f) => ({
      id: f.id,
      symbol: f.symbol,
      name: f.name,
      image: undefined,
      type: "fiat" as const,
      price: 1 / (EXCHANGE_RATES[f.id] || 1),
      change: 0,
    })),
  ];

  const fromCurrencyData = allCurrencies.find((c) => c.id === fromCurrency);
  const toCurrencyData = allCurrencies.find((c) => c.id === toCurrency);

  function formatResult(value: number): string {
    if (value >= 1000000) {
      return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
    }
    if (value >= 1) {
      return value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 4,
      });
    }
    if (value >= 0.0001) {
      return value.toLocaleString("en-US", {
        minimumFractionDigits: 4,
        maximumFractionDigits: 6,
      });
    }
    return value.toLocaleString("en-US", {
      minimumFractionDigits: 6,
      maximumFractionDigits: 10,
    });
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold">Currency Converter</h1>
          <p className="text-muted-foreground">
            Convert between cryptocurrencies and fiat currencies
          </p>
        </div>
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-6 space-y-6">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-10 mx-auto rounded-full" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Currency Converter</h1>
        <p className="text-muted-foreground">
          Convert between cryptocurrencies and fiat currencies
        </p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-primary" />
            Quick Convert
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground">From</label>
            <div className="flex gap-3">
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="font-mono text-xl h-14"
                placeholder="0.00"
                data-testid="input-converter-amount"
              />
              <Select value={fromCurrency} onValueChange={setFromCurrency}>
                <SelectTrigger className="w-48 h-14" data-testid="select-from-currency">
                  <SelectValue>
                    {fromCurrencyData && (
                      <div className="flex items-center gap-2">
                        {fromCurrencyData.image && (
                          <img
                            src={fromCurrencyData.image}
                            alt=""
                            className="h-6 w-6 rounded-full"
                          />
                        )}
                        <span className="font-medium">{fromCurrencyData.symbol}</span>
                      </div>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase">
                    Cryptocurrencies
                  </div>
                  {allCurrencies
                    .filter((c) => c.type === "crypto")
                    .map((currency) => (
                      <SelectItem key={currency.id} value={currency.id}>
                        <div className="flex items-center gap-2">
                          {currency.image && (
                            <img
                              src={currency.image}
                              alt=""
                              className="h-5 w-5 rounded-full"
                            />
                          )}
                          <span className="font-medium">{currency.symbol}</span>
                          <span className="text-muted-foreground">{currency.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase border-t mt-1 pt-2">
                    Fiat Currencies
                  </div>
                  {allCurrencies
                    .filter((c) => c.type === "fiat")
                    .map((currency) => (
                      <SelectItem key={currency.id} value={currency.id}>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{currency.symbol}</span>
                          <span className="text-muted-foreground">{currency.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            {fromCurrencyData?.type === "crypto" && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>1 {fromCurrencyData.symbol} = ${(fromCurrencyData.price || 0).toLocaleString()}</span>
                {fromCurrencyData.change !== undefined && fromCurrencyData.change !== 0 && (
                  <span
                    className={`flex items-center gap-0.5 ${
                      fromCurrencyData.change >= 0 ? "text-positive" : "text-negative"
                    }`}
                  >
                    {fromCurrencyData.change >= 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {fromCurrencyData.change >= 0 ? "+" : ""}
                    {fromCurrencyData.change.toFixed(2)}%
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-center">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full h-12 w-12"
              onClick={swapCurrencies}
              data-testid="button-swap-currencies"
            >
              <RefreshCw className="h-5 w-5" />
            </Button>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground">To</label>
            <div className="flex gap-3">
              <div className="flex-1 flex items-center px-4 bg-muted rounded-md font-mono text-xl h-14">
                {formatResult(convertedAmount)}
              </div>
              <Select value={toCurrency} onValueChange={setToCurrency}>
                <SelectTrigger className="w-48 h-14" data-testid="select-to-currency">
                  <SelectValue>
                    {toCurrencyData && (
                      <div className="flex items-center gap-2">
                        {toCurrencyData.image && (
                          <img
                            src={toCurrencyData.image}
                            alt=""
                            className="h-6 w-6 rounded-full"
                          />
                        )}
                        <span className="font-medium">{toCurrencyData.symbol}</span>
                      </div>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase">
                    Fiat Currencies
                  </div>
                  {allCurrencies
                    .filter((c) => c.type === "fiat")
                    .map((currency) => (
                      <SelectItem key={currency.id} value={currency.id}>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{currency.symbol}</span>
                          <span className="text-muted-foreground">{currency.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase border-t mt-1 pt-2">
                    Cryptocurrencies
                  </div>
                  {allCurrencies
                    .filter((c) => c.type === "crypto")
                    .map((currency) => (
                      <SelectItem key={currency.id} value={currency.id}>
                        <div className="flex items-center gap-2">
                          {currency.image && (
                            <img
                              src={currency.image}
                              alt=""
                              className="h-5 w-5 rounded-full"
                            />
                          )}
                          <span className="font-medium">{currency.symbol}</span>
                          <span className="text-muted-foreground">{currency.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            {toCurrencyData?.type === "crypto" && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>1 {toCurrencyData.symbol} = ${(toCurrencyData.price || 0).toLocaleString()}</span>
                {toCurrencyData.change !== undefined && toCurrencyData.change !== 0 && (
                  <span
                    className={`flex items-center gap-0.5 ${
                      toCurrencyData.change >= 0 ? "text-positive" : "text-negative"
                    }`}
                  >
                    {toCurrencyData.change >= 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {toCurrencyData.change >= 0 ? "+" : ""}
                    {toCurrencyData.change.toFixed(2)}%
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="pt-4 border-t">
            <div className="text-center text-muted-foreground">
              <p className="text-sm">
                1 {fromCurrencyData?.symbol} ={" "}
                <span className="font-mono font-medium text-foreground">
                  {formatResult(convertedAmount / (parseFloat(amount) || 1))}
                </span>{" "}
                {toCurrencyData?.symbol}
              </p>
              <p className="text-xs mt-1">
                Rates updated in real-time from CoinGecko
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="max-w-2xl mx-auto">
        <h3 className="text-lg font-semibold mb-4">Popular Conversions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {cryptos?.slice(0, 6).map((crypto) => (
            <Card
              key={crypto.id}
              className="cursor-pointer hover-elevate"
              onClick={() => {
                setFromCurrency(crypto.id);
                setToCurrency("usd");
                setAmount("1");
              }}
              data-testid={`card-quick-convert-${crypto.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <img
                    src={crypto.image}
                    alt={crypto.name}
                    className="h-6 w-6 rounded-full"
                  />
                  <span className="font-medium text-sm">
                    {crypto.symbol.toUpperCase()}
                  </span>
                </div>
                <div className="font-mono text-lg">
                  ${crypto.current_price.toLocaleString()}
                </div>
                <div
                  className={`flex items-center gap-0.5 text-xs ${
                    crypto.price_change_percentage_24h >= 0
                      ? "text-positive"
                      : "text-negative"
                  }`}
                >
                  {crypto.price_change_percentage_24h >= 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {crypto.price_change_percentage_24h >= 0 ? "+" : ""}
                  {crypto.price_change_percentage_24h.toFixed(2)}%
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
