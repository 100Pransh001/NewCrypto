import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWatchlistSchema, insertPortfolioSchema } from "@shared/schema";
import type { CryptoData, MarketData, TradingSignal } from "@shared/schema";

const COINGECKO_API = "https://api.coingecko.com/api/v3";

let cryptoCache: { data: CryptoData[] | null; timestamp: number } = {
  data: null,
  timestamp: 0,
};

let globalCache: { data: MarketData | null; timestamp: number } = {
  data: null,
  timestamp: 0,
};

let chartCache: Map<string, { data: any; timestamp: number }> = new Map();

const CACHE_DURATION = 60000;
const CHART_CACHE_DURATION = 120000;

const FALLBACK_CRYPTOS: CryptoData[] = [
  { id: "bitcoin", symbol: "btc", name: "Bitcoin", image: "https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png", current_price: 97500, market_cap: 1930000000000, market_cap_rank: 1, total_volume: 45000000000, price_change_percentage_24h: 2.5, price_change_percentage_7d_in_currency: 5.2, price_change_percentage_30d_in_currency: 12.1, circulating_supply: 19800000, ath: 108000, ath_change_percentage: -9.7 },
  { id: "ethereum", symbol: "eth", name: "Ethereum", image: "https://coin-images.coingecko.com/coins/images/279/large/ethereum.png", current_price: 3050, market_cap: 367000000000, market_cap_rank: 2, total_volume: 18000000000, price_change_percentage_24h: 1.8, price_change_percentage_7d_in_currency: 4.1, price_change_percentage_30d_in_currency: 8.5, circulating_supply: 120400000, ath: 4878, ath_change_percentage: -37.5 },
  { id: "tether", symbol: "usdt", name: "Tether", image: "https://coin-images.coingecko.com/coins/images/325/large/Tether.png", current_price: 1.00, market_cap: 141000000000, market_cap_rank: 3, total_volume: 85000000000, price_change_percentage_24h: 0.01, price_change_percentage_7d_in_currency: 0.02, price_change_percentage_30d_in_currency: 0.01, circulating_supply: 141000000000, ath: 1.32, ath_change_percentage: -24.2 },
  { id: "solana", symbol: "sol", name: "Solana", image: "https://coin-images.coingecko.com/coins/images/4128/large/solana.png", current_price: 185, market_cap: 88000000000, market_cap_rank: 4, total_volume: 4200000000, price_change_percentage_24h: 3.2, price_change_percentage_7d_in_currency: 8.4, price_change_percentage_30d_in_currency: 22.1, circulating_supply: 476000000, ath: 263, ath_change_percentage: -29.7 },
  { id: "ripple", symbol: "xrp", name: "XRP", image: "https://coin-images.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png", current_price: 2.35, market_cap: 135000000000, market_cap_rank: 5, total_volume: 9500000000, price_change_percentage_24h: 4.1, price_change_percentage_7d_in_currency: 15.2, price_change_percentage_30d_in_currency: 180.5, circulating_supply: 57400000000, ath: 3.84, ath_change_percentage: -38.8 },
  { id: "binancecoin", symbol: "bnb", name: "BNB", image: "https://coin-images.coingecko.com/coins/images/825/large/bnb-icon2_2x.png", current_price: 625, market_cap: 90000000000, market_cap_rank: 6, total_volume: 1800000000, price_change_percentage_24h: 1.2, price_change_percentage_7d_in_currency: 3.5, price_change_percentage_30d_in_currency: 7.8, circulating_supply: 144000000, ath: 793, ath_change_percentage: -21.2 },
  { id: "dogecoin", symbol: "doge", name: "Dogecoin", image: "https://coin-images.coingecko.com/coins/images/5/large/dogecoin.png", current_price: 0.38, market_cap: 56000000000, market_cap_rank: 7, total_volume: 5200000000, price_change_percentage_24h: 5.5, price_change_percentage_7d_in_currency: 12.3, price_change_percentage_30d_in_currency: 145.2, circulating_supply: 147000000000, ath: 0.73, ath_change_percentage: -47.9 },
  { id: "cardano", symbol: "ada", name: "Cardano", image: "https://coin-images.coingecko.com/coins/images/975/large/cardano.png", current_price: 1.05, market_cap: 37000000000, market_cap_rank: 8, total_volume: 1200000000, price_change_percentage_24h: 2.8, price_change_percentage_7d_in_currency: 18.5, price_change_percentage_30d_in_currency: 185.2, circulating_supply: 35200000000, ath: 3.10, ath_change_percentage: -66.1 },
  { id: "avalanche-2", symbol: "avax", name: "Avalanche", image: "https://coin-images.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png", current_price: 42, market_cap: 17200000000, market_cap_rank: 9, total_volume: 580000000, price_change_percentage_24h: 3.1, price_change_percentage_7d_in_currency: 9.2, price_change_percentage_30d_in_currency: 65.3, circulating_supply: 410000000, ath: 146, ath_change_percentage: -71.2 },
  { id: "polkadot", symbol: "dot", name: "Polkadot", image: "https://coin-images.coingecko.com/coins/images/12171/large/polkadot.png", current_price: 8.50, market_cap: 12800000000, market_cap_rank: 10, total_volume: 420000000, price_change_percentage_24h: 2.4, price_change_percentage_7d_in_currency: 11.8, price_change_percentage_30d_in_currency: 52.1, circulating_supply: 1510000000, ath: 55, ath_change_percentage: -84.5 },
];

const FALLBACK_GLOBAL: MarketData = {
  active_cryptocurrencies: 16000,
  markets: 1150,
  total_market_cap: { usd: 3450000000000 },
  total_volume: { usd: 142000000000 },
  market_cap_percentage: { btc: 55.8, eth: 10.6 },
  market_cap_change_percentage_24h_usd: 2.1,
};

async function fetchCryptoPrices(): Promise<CryptoData[]> {
  const now = Date.now();
  if (cryptoCache.data && now - cryptoCache.timestamp < CACHE_DURATION) {
    return cryptoCache.data;
  }

  try {
    const response = await fetch(
      `${COINGECKO_API}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=24h,7d,30d`
    );

    if (!response.ok) {
      console.log(`CoinGecko API returned ${response.status}, using cached/fallback data`);
      if (cryptoCache.data) return cryptoCache.data;
      return FALLBACK_CRYPTOS;
    }

    const data = await response.json();
    cryptoCache = { data, timestamp: now };
    return data;
  } catch (error) {
    console.error("Error fetching crypto prices:", error);
    if (cryptoCache.data) return cryptoCache.data;
    return FALLBACK_CRYPTOS;
  }
}

async function fetchGlobalData(): Promise<MarketData> {
  const now = Date.now();
  if (globalCache.data && now - globalCache.timestamp < CACHE_DURATION * 2) {
    return globalCache.data;
  }

  try {
    const response = await fetch(`${COINGECKO_API}/global`);

    if (!response.ok) {
      console.log(`CoinGecko global API returned ${response.status}, using cached/fallback data`);
      if (globalCache.data) return globalCache.data;
      return FALLBACK_GLOBAL;
    }

    const json = await response.json();
    const data = json.data as MarketData;
    globalCache = { data, timestamp: now };
    return data;
  } catch (error) {
    console.error("Error fetching global data:", error);
    if (globalCache.data) return globalCache.data;
    return FALLBACK_GLOBAL;
  }
}

async function fetchChartData(coinId: string, days: string) {
  const cacheKey = `${coinId}-${days}`;
  const now = Date.now();
  const cached = chartCache.get(cacheKey);
  
  if (cached && now - cached.timestamp < CHART_CACHE_DURATION) {
    return cached.data;
  }

  try {
    const response = await fetch(
      `${COINGECKO_API}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`
    );

    if (!response.ok) {
      if (cached) return cached.data;
      if (response.status === 429) {
        console.log("Rate limited on chart data, returning fallback");
        return generateFallbackChartData(days);
      }
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    const data = await response.json();
    const prices = data.prices as [number, number][];

    const interval = Math.max(1, Math.floor(prices.length / 50));
    const chartData = prices
      .filter((_, index) => index % interval === 0)
      .map(([timestamp, price]) => {
        const date = new Date(timestamp);
        let timeLabel: string;
        
        if (days === "1") {
          timeLabel = date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          });
        } else if (days === "7") {
          timeLabel = date.toLocaleDateString("en-US", {
            weekday: "short",
            hour: "2-digit",
          });
        } else {
          timeLabel = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
        }

        return { time: timeLabel, price };
      });

    chartCache.set(cacheKey, { data: chartData, timestamp: now });
    return chartData;
  } catch (error) {
    console.error("Error fetching chart data:", error);
    if (cached) return cached.data;
    return generateFallbackChartData(days);
  }
}

function generateFallbackChartData(days: string) {
  const basePrice = 45000;
  const points = days === "1" ? 24 : days === "7" ? 7 : 30;
  const data = [];
  
  for (let i = 0; i < points; i++) {
    const variation = (Math.random() - 0.5) * 1000;
    const date = new Date();
    date.setHours(date.getHours() - (points - i));
    
    let timeLabel: string;
    if (days === "1") {
      timeLabel = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    } else if (days === "7") {
      timeLabel = date.toLocaleDateString("en-US", { weekday: "short" });
    } else {
      timeLabel = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
    
    data.push({ time: timeLabel, price: basePrice + variation + (i * 50) });
  }
  
  return data;
}

function generateTradingSignals(cryptos: CryptoData[]): TradingSignal[] {
  return cryptos.slice(0, 10).map((crypto) => {
    const change24h = crypto.price_change_percentage_24h || 0;
    const change7d = crypto.price_change_percentage_7d_in_currency || 0;
    const athChange = crypto.ath_change_percentage || 0;

    let signal: "buy" | "sell" | "hold";
    let confidence: number;
    let reason: string;

    if (change24h > 5 && change7d > 10) {
      signal = "buy";
      confidence = Math.min(85, 50 + Math.abs(change24h) * 2);
      reason = "Strong upward momentum with consistent gains";
    } else if (change24h < -5 && change7d < -10) {
      signal = "sell";
      confidence = Math.min(80, 45 + Math.abs(change24h) * 2);
      reason = "Significant downward pressure detected";
    } else if (change24h > 3 && athChange > -30) {
      signal = "buy";
      confidence = Math.min(70, 40 + Math.abs(change24h) * 2);
      reason = "Positive momentum near all-time highs";
    } else if (change24h < -3 && athChange < -50) {
      signal = "hold";
      confidence = Math.min(65, 35 + Math.abs(athChange) * 0.3);
      reason = "Wait for reversal signals before action";
    } else if (change24h > 0) {
      signal = "hold";
      confidence = Math.min(60, 30 + change24h * 3);
      reason = "Slight positive movement, monitor for trend";
    } else {
      signal = "hold";
      confidence = Math.min(55, 25 + Math.abs(change24h) * 2);
      reason = "Market consolidation phase";
    }

    return {
      coinId: crypto.id,
      signal,
      confidence: Math.round(confidence),
      reason,
    };
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/crypto/prices", async (_req, res) => {
    try {
      const data = await fetchCryptoPrices();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch crypto prices" });
    }
  });

  app.get("/api/crypto/global", async (_req, res) => {
    try {
      const data = await fetchGlobalData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch global market data" });
    }
  });

  app.get("/api/crypto/chart/:coinId/:days", async (req, res) => {
    try {
      const { coinId, days } = req.params;
      const data = await fetchChartData(coinId, days);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chart data" });
    }
  });

  app.get("/api/crypto/signals", async (_req, res) => {
    try {
      const cryptos = await fetchCryptoPrices();
      const signals = generateTradingSignals(cryptos);
      res.json(signals);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate trading signals" });
    }
  });

  app.get("/api/watchlist", async (_req, res) => {
    try {
      const watchlist = await storage.getWatchlist();
      res.json(watchlist);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch watchlist" });
    }
  });

  app.post("/api/watchlist", async (req, res) => {
    try {
      const parsed = insertWatchlistSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid watchlist item data" });
      }

      const item = await storage.addToWatchlist(parsed.data);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to add to watchlist" });
    }
  });

  app.delete("/api/watchlist/:coinId", async (req, res) => {
    try {
      await storage.removeFromWatchlist(req.params.coinId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to remove from watchlist" });
    }
  });

  app.get("/api/portfolio", async (_req, res) => {
    try {
      const portfolio = await storage.getPortfolio();
      res.json(portfolio);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio" });
    }
  });

  app.post("/api/portfolio", async (req, res) => {
    try {
      const parsed = insertPortfolioSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid portfolio item data" });
      }

      const item = await storage.addToPortfolio(parsed.data);
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to add to portfolio" });
    }
  });

  app.delete("/api/portfolio/:id", async (req, res) => {
    try {
      await storage.removeFromPortfolio(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to remove from portfolio" });
    }
  });

  return httpServer;
}
