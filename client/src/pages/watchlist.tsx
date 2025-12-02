import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Star, TrendingUp, TrendingDown, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { WatchlistItem, CryptoData } from "@shared/schema";

function formatPrice(price: number): string {
  if (price >= 1000) {
    return `$${price.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  if (price >= 1) {
    return `$${price.toFixed(2)}`;
  }
  return `$${price.toFixed(6)}`;
}

function formatLargeNumber(num: number): string {
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}

export default function Watchlist() {
  const { toast } = useToast();

  const { data: watchlist, isLoading: watchlistLoading } = useQuery<WatchlistItem[]>({
    queryKey: ["/api/watchlist"],
  });

  const { data: cryptos } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
  });

  const removeItem = useMutation({
    mutationFn: async (coinId: string) => {
      return apiRequest("DELETE", `/api/watchlist/${coinId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
      toast({ title: "Removed from watchlist" });
    },
  });

  const watchlistWithPrices = (watchlist || []).map((item) => {
    const crypto = cryptos?.find((c) => c.id === item.coinId);
    return {
      ...item,
      currentPrice: crypto?.current_price || 0,
      priceChange: crypto?.price_change_percentage_24h || 0,
      marketCap: crypto?.market_cap || 0,
      volume: crypto?.total_volume || 0,
      image: crypto?.image || "",
      rank: crypto?.market_cap_rank || 0,
    };
  });

  if (watchlistLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold">Watchlist</h1>
          <p className="text-muted-foreground">Your favorite cryptocurrencies</p>
        </div>
        <Card>
          <CardContent className="p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Watchlist</h1>
        <p className="text-muted-foreground">Your favorite cryptocurrencies</p>
      </div>

      {watchlistWithPrices.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-muted p-6 mb-4">
              <Star className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No Favorites Yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Star cryptocurrencies from the markets page to add them to your watchlist
            </p>
            <Link href="/markets">
              <Button data-testid="link-browse-markets">Browse Markets</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
              Watching {watchlistWithPrices.length} cryptocurrencies
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">24h %</TableHead>
                  <TableHead className="text-right hidden md:table-cell">
                    Market Cap
                  </TableHead>
                  <TableHead className="text-right hidden lg:table-cell">
                    Volume (24h)
                  </TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {watchlistWithPrices.map((item) => (
                  <TableRow key={item.id} data-testid={`row-watchlist-${item.coinId}`}>
                    <TableCell className="font-mono text-muted-foreground">
                      {item.rank}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-8 w-8 rounded-full"
                          />
                        )}
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-xs text-muted-foreground uppercase">
                            {item.symbol}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {formatPrice(item.currentPrice)}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={`flex items-center justify-end gap-1 font-medium ${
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
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono hidden md:table-cell">
                      {formatLargeNumber(item.marketCap)}
                    </TableCell>
                    <TableCell className="text-right font-mono hidden lg:table-cell">
                      {formatLargeNumber(item.volume)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem.mutate(item.coinId)}
                        data-testid={`button-remove-watchlist-${item.coinId}`}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
