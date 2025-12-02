import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Wallet, PlusCircle, TrendingUp, TrendingDown, Trash2 } from "lucide-react";
import { AddPortfolioDialog } from "@/components/add-portfolio-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { PortfolioItem, CryptoData } from "@shared/schema";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--primary))",
];

function formatCurrency(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function Portfolio() {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: portfolio, isLoading: portfolioLoading } = useQuery<PortfolioItem[]>({
    queryKey: ["/api/portfolio"],
  });

  const { data: cryptos } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
  });

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/portfolio/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      toast({ title: "Asset removed from portfolio" });
    },
  });

  const portfolioWithValues = (portfolio || []).map((item) => {
    const crypto = cryptos?.find((c) => c.id === item.coinId);
    const currentPrice = crypto?.current_price || 0;
    const value = item.amount * currentPrice;
    const invested = item.amount * item.purchasePrice;
    const profitLoss = value - invested;
    const profitLossPercent = invested > 0 ? (profitLoss / invested) * 100 : 0;
    return {
      ...item,
      currentPrice,
      value,
      invested,
      profitLoss,
      profitLossPercent,
      image: crypto?.image || "",
    };
  });

  const totalValue = portfolioWithValues.reduce((acc, item) => acc + item.value, 0);
  const totalInvested = portfolioWithValues.reduce((acc, item) => acc + item.invested, 0);
  const totalProfitLoss = totalValue - totalInvested;
  const totalProfitLossPercent =
    totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;

  const chartData = portfolioWithValues.map((item, index) => ({
    name: item.symbol.toUpperCase(),
    value: item.value,
    color: COLORS[index % COLORS.length],
  }));

  if (portfolioLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold">Portfolio</h1>
            <p className="text-muted-foreground">Track your crypto holdings</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold">Portfolio</h1>
          <p className="text-muted-foreground">Track your crypto holdings</p>
        </div>
        <Button onClick={() => setAddDialogOpen(true)} data-testid="button-add-portfolio">
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Asset
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Wallet className="h-4 w-4" />
              <span className="text-xs font-medium uppercase tracking-wide">
                Total Value
              </span>
            </div>
            <span className="text-3xl font-bold font-mono" data-testid="text-total-value">
              {formatCurrency(totalValue)}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">
              Total Invested
            </div>
            <span className="text-3xl font-bold font-mono" data-testid="text-total-invested">
              {formatCurrency(totalInvested)}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">
              Profit / Loss
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className={`text-3xl font-bold font-mono ${
                  totalProfitLoss >= 0 ? "text-positive" : "text-negative"
                }`}
                data-testid="text-profit-loss"
              >
                {totalProfitLoss >= 0 ? "+" : ""}
                {formatCurrency(totalProfitLoss)}
              </span>
              <span
                className={`flex items-center text-sm font-medium ${
                  totalProfitLossPercent >= 0 ? "text-positive" : "text-negative"
                }`}
              >
                {totalProfitLossPercent >= 0 ? (
                  <TrendingUp className="h-4 w-4 mr-0.5" />
                ) : (
                  <TrendingDown className="h-4 w-4 mr-0.5" />
                )}
                {totalProfitLossPercent >= 0 ? "+" : ""}
                {totalProfitLossPercent.toFixed(2)}%
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {portfolioWithValues.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-muted p-6 mb-4">
              <Wallet className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No Assets Yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Start tracking your crypto investments by adding your first asset
            </p>
            <Button onClick={() => setAddDialogOpen(true)} data-testid="button-add-first-portfolio">
              <PlusCircle className="h-4 w-4 mr-2" />
              Add Your First Asset
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Holdings</CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead className="text-right">Holdings</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                    <TableHead className="text-right">P/L</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {portfolioWithValues.map((item) => (
                    <TableRow key={item.id} data-testid={`row-portfolio-${item.coinId}`}>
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
                        {item.amount.toFixed(4)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {formatCurrency(item.currentPrice)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {formatCurrency(item.value)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div
                          className={`flex flex-col items-end ${
                            item.profitLoss >= 0 ? "text-positive" : "text-negative"
                          }`}
                        >
                          <span className="font-mono text-sm">
                            {item.profitLoss >= 0 ? "+" : ""}
                            {formatCurrency(item.profitLoss)}
                          </span>
                          <span className="text-xs flex items-center gap-0.5">
                            {item.profitLossPercent >= 0 ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <TrendingDown className="h-3 w-3" />
                            )}
                            {item.profitLossPercent >= 0 ? "+" : ""}
                            {item.profitLossPercent.toFixed(2)}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteItem.mutate(item.id)}
                          data-testid={`button-delete-portfolio-${item.coinId}`}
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

          <Card>
            <CardHeader>
              <CardTitle>Allocation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          stroke="transparent"
                        />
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
                      align="center"
                      verticalAlign="bottom"
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => (
                        <span className="text-xs text-muted-foreground">{value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <AddPortfolioDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} />
    </div>
  );
}
