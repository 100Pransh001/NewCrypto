import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { CryptoData } from "@shared/schema";

function formatPrice(price: number): string {
  if (price >= 1000) {
    return `$${price.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  if (price >= 1) {
    return `$${price.toFixed(2)}`;
  }
  return `$${price.toFixed(6)}`;
}

function CryptoItem({
  crypto,
  type,
}: {
  crypto: CryptoData;
  type: "gainer" | "loser";
}) {
  const isPositive = crypto.price_change_percentage_24h >= 0;

  return (
    <div
      className="flex items-center justify-between py-2"
      data-testid={`${type}-${crypto.id}`}
    >
      <div className="flex items-center gap-3">
        <img
          src={crypto.image}
          alt={crypto.name}
          className="h-8 w-8 rounded-full"
        />
        <div>
          <div className="font-medium text-sm">{crypto.name}</div>
          <div className="text-xs text-muted-foreground uppercase">
            {crypto.symbol}
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-mono text-sm">{formatPrice(crypto.current_price)}</div>
        <div
          className={`flex items-center justify-end gap-0.5 text-xs font-medium ${
            isPositive ? "text-positive" : "text-negative"
          }`}
        >
          {isPositive ? (
            <TrendingUp className="h-3 w-3" />
          ) : (
            <TrendingDown className="h-3 w-3" />
          )}
          {isPositive ? "+" : ""}
          {crypto.price_change_percentage_24h.toFixed(2)}%
        </div>
      </div>
    </div>
  );
}

export function GainersLosers() {
  const { data: cryptos, isLoading } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[...Array(2)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-3">
              {[...Array(5)].map((_, j) => (
                <div key={j} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const sorted = [...(cryptos || [])].sort(
    (a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h
  );

  const gainers = sorted.filter((c) => c.price_change_percentage_24h > 0).slice(0, 5);
  const losers = sorted
    .filter((c) => c.price_change_percentage_24h < 0)
    .reverse()
    .slice(0, 5);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-positive/15">
            <TrendingUp className="h-4 w-4 text-positive" />
          </div>
          <CardTitle className="text-lg font-semibold">Top Gainers</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {gainers.length > 0 ? (
            gainers.map((crypto) => (
              <CryptoItem key={crypto.id} crypto={crypto} type="gainer" />
            ))
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No gainers in the past 24h
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-negative/15">
            <TrendingDown className="h-4 w-4 text-negative" />
          </div>
          <CardTitle className="text-lg font-semibold">Top Losers</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {losers.length > 0 ? (
            losers.map((crypto) => (
              <CryptoItem key={crypto.id} crypto={crypto} type="loser" />
            ))
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No losers in the past 24h
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
