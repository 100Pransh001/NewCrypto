import { useQuery } from "@tanstack/react-query";
import type { CryptoData } from "@shared/schema";
import { TrendingUp, TrendingDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function formatPrice(price: number): string {
  if (price >= 1000) {
    return price.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }
  if (price >= 1) {
    return price.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return price.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
    maximumFractionDigits: 6,
  });
}

function formatChange(change: number): string {
  const sign = change >= 0 ? "+" : "";
  return `${sign}${change.toFixed(2)}%`;
}

export function PriceTicker() {
  const { data: cryptos, isLoading } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="flex gap-6 overflow-x-auto py-2 px-4 bg-card border-b scrollbar-hide">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex items-center gap-2 shrink-0">
            <Skeleton className="h-6 w-6 rounded-full" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    );
  }

  const topCryptos = cryptos?.slice(0, 8) || [];

  return (
    <div className="flex gap-6 overflow-x-auto py-3 px-4 bg-card border-b scrollbar-hide">
      {topCryptos.map((crypto) => (
        <div
          key={crypto.id}
          className="flex items-center gap-2 shrink-0"
          data-testid={`ticker-${crypto.symbol}`}
        >
          <img
            src={crypto.image}
            alt={crypto.name}
            className="h-6 w-6 rounded-full"
          />
          <span className="font-medium text-sm uppercase">{crypto.symbol}</span>
          <span className="font-mono text-sm">{formatPrice(crypto.current_price)}</span>
          <span
            className={`flex items-center gap-0.5 text-xs font-medium ${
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
            {formatChange(crypto.price_change_percentage_24h)}
          </span>
        </div>
      ))}
    </div>
  );
}
