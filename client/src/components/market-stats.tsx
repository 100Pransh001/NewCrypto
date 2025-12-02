import { useQuery } from "@tanstack/react-query";
import type { MarketData } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Activity, DollarSign, BarChart3, Layers } from "lucide-react";

function formatLargeNumber(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}

export function MarketStats() {
  const { data: marketData, isLoading } = useQuery<MarketData>({
    queryKey: ["/api/crypto/global"],
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const stats = [
    {
      label: "Total Market Cap",
      value: formatLargeNumber(marketData?.total_market_cap?.usd || 0),
      change: marketData?.market_cap_change_percentage_24h_usd || 0,
      icon: DollarSign,
    },
    {
      label: "24h Trading Volume",
      value: formatLargeNumber(marketData?.total_volume?.usd || 0),
      change: null,
      icon: BarChart3,
    },
    {
      label: "BTC Dominance",
      value: `${(marketData?.market_cap_percentage?.btc || 0).toFixed(1)}%`,
      change: null,
      icon: Layers,
    },
    {
      label: "Active Cryptos",
      value: (marketData?.active_cryptocurrencies || 0).toLocaleString(),
      change: null,
      icon: Activity,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <stat.icon className="h-4 w-4" />
              <span className="text-xs font-medium uppercase tracking-wide">{stat.label}</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono">{stat.value}</span>
              {stat.change !== null && (
                <span
                  className={`flex items-center text-xs font-medium ${
                    stat.change >= 0 ? "text-positive" : "text-negative"
                  }`}
                >
                  {stat.change >= 0 ? (
                    <TrendingUp className="h-3 w-3 mr-0.5" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-0.5" />
                  )}
                  {stat.change >= 0 ? "+" : ""}
                  {stat.change.toFixed(2)}%
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
