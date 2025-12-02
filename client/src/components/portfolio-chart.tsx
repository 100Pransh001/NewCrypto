import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { PlusCircle, Wallet } from "lucide-react";
import type { PortfolioItem, CryptoData } from "@shared/schema";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--primary))",
];

interface PortfolioWithValue extends PortfolioItem {
  currentPrice: number;
  value: number;
  change: number;
}

function formatCurrency(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function PortfolioChart({ onAddAsset }: { onAddAsset?: () => void }) {
  const { data: portfolio, isLoading: portfolioLoading } = useQuery<PortfolioItem[]>({
    queryKey: ["/api/portfolio"],
  });

  const { data: cryptos } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
  });

  const portfolioWithValues: PortfolioWithValue[] = (portfolio || []).map((item) => {
    const crypto = cryptos?.find((c) => c.id === item.coinId);
    const currentPrice = crypto?.current_price || 0;
    const value = item.amount * currentPrice;
    const change = ((currentPrice - item.purchasePrice) / item.purchasePrice) * 100;
    return { ...item, currentPrice, value, change };
  });

  const totalValue = portfolioWithValues.reduce((acc, item) => acc + item.value, 0);
  const totalInvested = (portfolio || []).reduce(
    (acc, item) => acc + item.amount * item.purchasePrice,
    0
  );
  const totalChange = totalInvested > 0 ? ((totalValue - totalInvested) / totalInvested) * 100 : 0;

  const chartData = portfolioWithValues.map((item, index) => ({
    name: item.symbol.toUpperCase(),
    value: item.value,
    color: COLORS[index % COLORS.length],
  }));

  if (portfolioLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Portfolio
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-48 w-full rounded-full mx-auto" />
        </CardContent>
      </Card>
    );
  }

  if (!portfolio || portfolio.length === 0) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Portfolio
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
          <div className="rounded-full bg-muted p-4 mb-4">
            <Wallet className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-medium mb-1">No Assets Yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Add your crypto holdings to track your portfolio
          </p>
          <Button onClick={onAddAsset} data-testid="button-add-first-asset">
            <PlusCircle className="h-4 w-4 mr-2" />
            Add Asset
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <div>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Portfolio
          </CardTitle>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono">
              {formatCurrency(totalValue)}
            </span>
            <span
              className={`text-sm font-medium ${
                totalChange >= 0 ? "text-positive" : "text-negative"
              }`}
            >
              {totalChange >= 0 ? "+" : ""}
              {totalChange.toFixed(2)}%
            </span>
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={onAddAsset} data-testid="button-add-asset">
          <PlusCircle className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value: number) => [formatCurrency(value), "Value"]}
              />
              <Legend
                layout="vertical"
                align="right"
                verticalAlign="middle"
                iconType="circle"
                iconSize={8}
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 space-y-2">
          {portfolioWithValues.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between text-sm"
              data-testid={`portfolio-item-${item.coinId}`}
            >
              <div className="flex items-center gap-2">
                <span className="font-medium">{item.symbol.toUpperCase()}</span>
                <span className="text-muted-foreground">{item.amount.toFixed(4)}</span>
              </div>
              <div className="text-right">
                <span className="font-mono">{formatCurrency(item.value)}</span>
                <span
                  className={`ml-2 text-xs ${
                    item.change >= 0 ? "text-positive" : "text-negative"
                  }`}
                >
                  {item.change >= 0 ? "+" : ""}
                  {item.change.toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
