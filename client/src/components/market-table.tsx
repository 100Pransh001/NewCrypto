import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Star, TrendingUp, TrendingDown, Search, ArrowUpDown } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CryptoData, WatchlistItem } from "@shared/schema";

type SortField = "rank" | "name" | "price" | "change24h" | "marketCap" | "volume";
type SortDirection = "asc" | "desc";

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

export function MarketTable() {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("rank");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const { toast } = useToast();

  const { data: cryptos, isLoading } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
    refetchInterval: 30000,
  });

  const { data: watchlist } = useQuery<WatchlistItem[]>({
    queryKey: ["/api/watchlist"],
  });

  const addToWatchlist = useMutation({
    mutationFn: async (crypto: CryptoData) => {
      return apiRequest("POST", "/api/watchlist", {
        coinId: crypto.id,
        symbol: crypto.symbol,
        name: crypto.name,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
      toast({ title: "Added to watchlist" });
    },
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

  const watchlistIds = new Set(watchlist?.map((w) => w.coinId) || []);

  const toggleWatchlist = (crypto: CryptoData) => {
    if (watchlistIds.has(crypto.id)) {
      removeFromWatchlist.mutate(crypto.id);
    } else {
      addToWatchlist.mutate(crypto);
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredAndSortedCryptos = (cryptos || [])
    .filter(
      (crypto) =>
        crypto.name.toLowerCase().includes(search.toLowerCase()) ||
        crypto.symbol.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "rank":
          comparison = a.market_cap_rank - b.market_cap_rank;
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "price":
          comparison = a.current_price - b.current_price;
          break;
        case "change24h":
          comparison = a.price_change_percentage_24h - b.price_change_percentage_24h;
          break;
        case "marketCap":
          comparison = a.market_cap - b.market_cap;
          break;
        case "volume":
          comparison = a.total_volume - b.total_volume;
          break;
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Market Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(10)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold">Market Overview</CardTitle>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search cryptocurrencies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 w-full sm:w-64"
            data-testid="input-search-crypto"
          />
        </div>
      </CardHeader>
      <CardContent className="px-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10"></TableHead>
                <TableHead className="w-12">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 -ml-2"
                    onClick={() => handleSort("rank")}
                  >
                    #
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 -ml-2"
                    onClick={() => handleSort("name")}
                  >
                    Name
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 -mr-2 ml-auto"
                    onClick={() => handleSort("price")}
                  >
                    Price
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 -mr-2 ml-auto"
                    onClick={() => handleSort("change24h")}
                  >
                    24h %
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="text-right hidden md:table-cell">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 -mr-2 ml-auto"
                    onClick={() => handleSort("marketCap")}
                  >
                    Market Cap
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="text-right hidden lg:table-cell">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 -mr-2 ml-auto"
                    onClick={() => handleSort("volume")}
                  >
                    Volume (24h)
                    <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedCryptos.map((crypto) => (
                <TableRow key={crypto.id} data-testid={`row-crypto-${crypto.id}`}>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => toggleWatchlist(crypto)}
                      data-testid={`button-watchlist-${crypto.id}`}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          watchlistIds.has(crypto.id)
                            ? "fill-yellow-500 text-yellow-500"
                            : "text-muted-foreground"
                        }`}
                      />
                    </Button>
                  </TableCell>
                  <TableCell className="font-mono text-muted-foreground">
                    {crypto.market_cap_rank}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={crypto.image}
                        alt={crypto.name}
                        className="h-8 w-8 rounded-full"
                      />
                      <div>
                        <div className="font-medium">{crypto.name}</div>
                        <div className="text-xs text-muted-foreground uppercase">
                          {crypto.symbol}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatPrice(crypto.current_price)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`flex items-center justify-end gap-1 font-medium ${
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
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono hidden md:table-cell">
                    {formatLargeNumber(crypto.market_cap)}
                  </TableCell>
                  <TableCell className="text-right font-mono hidden lg:table-cell">
                    {formatLargeNumber(crypto.total_volume)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
