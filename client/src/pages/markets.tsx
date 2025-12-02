import { MarketStats } from "@/components/market-stats";
import { MarketTable } from "@/components/market-table";

export default function Markets() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Markets</h1>
        <p className="text-muted-foreground">
          Browse and track all cryptocurrencies
        </p>
      </div>

      <MarketStats />
      <MarketTable />
    </div>
  );
}
