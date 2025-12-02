import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, TrendingUp, TrendingDown, X } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CryptoData, WatchlistItem } from "@shared/schema";

function formatPrice(price: number): string {
  if (price >= 1000) {
    return `$${price.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  if (price >= 1) {
    return `$${price.toFixed(2)}`;
  }
  return `$${price.toFixed(6)}`;
}

export function WatchlistCard() {
  const { toast } = useToast();

  const { data: watchlist, isLoading: watchlistLoading } = useQuery<WatchlistItem[]>({
    queryKey: ["/api/watchlist"],
  });

  const { data: cryptos } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
  });

  const removeFromWatchlist = useMutation({
    mutationFn: async (coinId: string) => {
      return apiRequest("DELETE", `/api/watchlist/${coinId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
      toast({ title: "Removed from watchlist" });
    },
  });

  if (watchlistLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-4">
          <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
          <CardTitle className="text-lg font-semibold">Watchlist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-4 w-20" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  const watchlistWithPrices = (watchlist || []).map((item) => {
    const crypto = cryptos?.find((c) => c.id === item.coinId);
    return {
      ...item,
      currentPrice: crypto?.current_price || 0,
      priceChange: crypto?.price_change_percentage_24h || 0,
      image: crypto?.image || "",
    };
  });

  if (watchlistWithPrices.length === 0) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-4">
          <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
          <CardTitle className="text-lg font-semibold">Watchlist</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
          <div className="rounded-full bg-muted p-4 mb-4">
            <Star className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-medium mb-1">No Favorites Yet</h3>
          <p className="text-sm text-muted-foreground">
            Star cryptocurrencies to add them to your watchlist
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-4">
        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
        <CardTitle className="text-lg font-semibold">Watchlist</CardTitle>
      </CardHeader>
      <CardContent className="divide-y divide-border">
        {watchlistWithPrices.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between py-2 group"
            data-testid={`watchlist-item-${item.coinId}`}
          >
            <div className="flex items-center gap-3">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-8 w-8 rounded-full"
                />
              )}
              <div>
                <div className="font-medium text-sm">{item.name}</div>
                <div className="text-xs text-muted-foreground uppercase">
                  {item.symbol}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <div className="font-mono text-sm">
                  {formatPrice(item.currentPrice)}
                </div>
                <div
                  className={`flex items-center justify-end gap-0.5 text-xs font-medium ${
                    item.priceChange >= 0 ? "text-positive" : "text-negative"
                  }`}
                >
                  {item.priceChange >= 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {item.priceChange >= 0 ? "+" : ""}
                  {item.priceChange.toFixed(2)}%
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => removeFromWatchlist.mutate(item.coinId)}
                data-testid={`button-remove-watchlist-${item.coinId}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
