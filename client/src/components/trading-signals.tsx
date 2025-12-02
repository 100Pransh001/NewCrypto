import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUp, ArrowDown, Minus, Zap, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { TradingSignal, CryptoData } from "@shared/schema";

function SignalBadge({ signal }: { signal: "buy" | "sell" | "hold" }) {
  const config = {
    buy: {
      icon: ArrowUp,
      className: "bg-positive/15 text-positive border-positive/30",
      label: "BUY",
    },
    sell: {
      icon: ArrowDown,
      className: "bg-negative/15 text-negative border-negative/30",
      label: "SELL",
    },
    hold: {
      icon: Minus,
      className: "bg-muted text-muted-foreground border-muted",
      label: "HOLD",
    },
  };

  const { icon: Icon, className, label } = config[signal];

  return (
    <Badge variant="outline" className={`${className} gap-1 font-medium`}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}

function ConfidenceBar({ confidence }: { confidence: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            confidence >= 70
              ? "bg-positive"
              : confidence >= 40
              ? "bg-yellow-500"
              : "bg-negative"
          }`}
          style={{ width: `${confidence}%` }}
        />
      </div>
      <span className="text-xs font-mono text-muted-foreground w-10">
        {confidence}%
      </span>
    </div>
  );
}

export function TradingSignals() {
  const { data: signals, isLoading: signalsLoading } = useQuery<TradingSignal[]>({
    queryKey: ["/api/crypto/signals"],
    refetchInterval: 60000,
  });

  const { data: cryptos } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
  });

  if (signalsLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Trading Signals
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-4 w-20" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          Trading Signals
        </CardTitle>
        <Tooltip>
          <TooltipTrigger asChild>
            <button className="text-muted-foreground">
              <Info className="h-4 w-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p className="max-w-xs text-sm">
              Signals are based on momentum, volume, and trend analysis. Not financial advice.
            </p>
          </TooltipContent>
        </Tooltip>
      </CardHeader>
      <CardContent className="space-y-4">
        {signals?.slice(0, 6).map((signal) => {
          const crypto = cryptos?.find((c) => c.id === signal.coinId);
          return (
            <div
              key={signal.coinId}
              className="flex items-center justify-between"
              data-testid={`signal-${signal.coinId}`}
            >
              <div className="flex items-center gap-3">
                {crypto && (
                  <img
                    src={crypto.image}
                    alt={crypto.name}
                    className="h-8 w-8 rounded-full"
                  />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">
                      {crypto?.symbol.toUpperCase() || signal.coinId}
                    </span>
                    <SignalBadge signal={signal.signal} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {signal.reason}
                  </p>
                </div>
              </div>
              <div className="w-24">
                <ConfidenceBar confidence={signal.confidence} />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
