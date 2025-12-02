import { useState } from "react";
import { MarketStats } from "@/components/market-stats";
import { PriceChart } from "@/components/price-chart";
import { TradingSignals } from "@/components/trading-signals";
import { PortfolioChart } from "@/components/portfolio-chart";
import { WatchlistCard } from "@/components/watchlist-card";
import { GainersLosers } from "@/components/gainers-losers";
import { CurrencyConverter } from "@/components/currency-converter";
import { AddPortfolioDialog } from "@/components/add-portfolio-dialog";

export default function Dashboard() {
  const [addPortfolioOpen, setAddPortfolioOpen] = useState(false);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Real-time cryptocurrency market overview and analytics
        </p>
      </div>

      <MarketStats />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PriceChart />
        <TradingSignals />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <GainersLosers />
        </div>
        <PortfolioChart onAddAsset={() => setAddPortfolioOpen(true)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WatchlistCard />
        </div>
        <CurrencyConverter />
      </div>

      <AddPortfolioDialog
        open={addPortfolioOpen}
        onOpenChange={setAddPortfolioOpen}
      />
    </div>
  );
}
