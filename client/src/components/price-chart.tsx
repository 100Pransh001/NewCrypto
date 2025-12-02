import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import type { CryptoData } from "@shared/schema";

type TimeRange = "1" | "7" | "30" | "90";

interface ChartData {
  time: string;
  price: number;
}

function formatPrice(price: number): string {
  if (price >= 1000) {
    return `$${price.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  if (price >= 1) {
    return `$${price.toFixed(2)}`;
  }
  return `$${price.toFixed(6)}`;
}

export function PriceChart() {
  const [selectedCoin, setSelectedCoin] = useState("bitcoin");
  const [timeRange, setTimeRange] = useState<TimeRange>("7");

  const { data: cryptos } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
  });

  const { data: chartData, isLoading } = useQuery<ChartData[]>({
    queryKey: [`/api/crypto/chart/${selectedCoin}/${timeRange}`],
    refetchInterval: 60000,
  });

  const selectedCrypto = cryptos?.find((c) => c.id === selectedCoin);
  const priceChange = selectedCrypto?.price_change_percentage_24h || 0;
  const isPositive = priceChange >= 0;

  const timeRanges: { value: TimeRange; label: string }[] = [
    { value: "1", label: "24H" },
    { value: "7", label: "7D" },
    { value: "30", label: "30D" },
    { value: "90", label: "90D" },
  ];

  return (
    <Card className="col-span-2">
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
        <div className="flex items-center gap-3">
          {selectedCrypto && (
            <img
              src={selectedCrypto.image}
              alt={selectedCrypto.name}
              className="h-8 w-8 rounded-full"
            />
          )}
          <div>
            <CardTitle className="text-lg font-semibold">
              {selectedCrypto?.name || "Price Chart"}
            </CardTitle>
            {selectedCrypto && (
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono">
                  {formatPrice(selectedCrypto.current_price)}
                </span>
                <span
                  className={`text-sm font-medium ${
                    isPositive ? "text-positive" : "text-negative"
                  }`}
                >
                  {isPositive ? "+" : ""}
                  {priceChange.toFixed(2)}%
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedCoin} onValueChange={setSelectedCoin}>
            <SelectTrigger className="w-36" data-testid="select-coin">
              <SelectValue placeholder="Select coin" />
            </SelectTrigger>
            <SelectContent>
              {cryptos?.slice(0, 20).map((crypto) => (
                <SelectItem key={crypto.id} value={crypto.id}>
                  <div className="flex items-center gap-2">
                    <img src={crypto.image} alt={crypto.name} className="h-4 w-4 rounded-full" />
                    {crypto.symbol.toUpperCase()}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-1">
            {timeRanges.map((range) => (
              <Button
                key={range.value}
                variant={timeRange === range.value ? "default" : "ghost"}
                size="sm"
                onClick={() => setTimeRange(range.value)}
                data-testid={`button-range-${range.label.toLowerCase()}`}
              >
                {range.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={isPositive ? "hsl(var(--positive))" : "hsl(var(--negative))"}
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor={isPositive ? "hsl(var(--positive))" : "hsl(var(--negative))"}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  tickFormatter={(value) => value}
                />
                <YAxis
                  domain={["dataMin", "dataMax"]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  tickFormatter={(value) => formatPrice(value)}
                  width={80}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                  formatter={(value: number) => [formatPrice(value), "Price"]}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke={isPositive ? "hsl(var(--positive))" : "hsl(var(--negative))"}
                  strokeWidth={2}
                  fill="url(#colorPrice)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
