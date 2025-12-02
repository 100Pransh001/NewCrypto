# CryptoVision - Live Crypto Dashboard

## Overview
A comprehensive real-time cryptocurrency dashboard with live price tracking, trading signals, portfolio analytics, currency converter, and market insights. Built for investors to make informed trading decisions.

## Tech Stack
- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS + Shadcn UI
- **Charts**: Recharts
- **State Management**: TanStack Query
- **Backend**: Express.js
- **Data Source**: CoinGecko API (free tier)
- **Storage**: In-memory (MemStorage)

## Project Structure
```
client/
  src/
    components/
      app-sidebar.tsx      # Navigation sidebar
      price-ticker.tsx     # Live scrolling price ticker
      market-stats.tsx     # Global market statistics cards
      price-chart.tsx      # Interactive price chart with timeframes
      trading-signals.tsx  # Buy/sell/hold recommendations
      portfolio-chart.tsx  # Portfolio pie chart
      currency-converter.tsx # Crypto/fiat converter
      market-table.tsx     # Full market data table
      gainers-losers.tsx   # Top performers cards
      watchlist-card.tsx   # User's favorites
      add-portfolio-dialog.tsx # Add asset modal
      theme-provider.tsx   # Dark/light mode
      theme-toggle.tsx     # Theme switch button
    pages/
      dashboard.tsx        # Main dashboard view
      markets.tsx          # Full market table
      portfolio.tsx        # Portfolio tracking
      watchlist.tsx        # User's watchlist
      converter.tsx        # Currency converter page
    App.tsx                # Main app with routing
server/
  routes.ts               # API endpoints
  storage.ts              # In-memory data storage
shared/
  schema.ts               # TypeScript types and Zod schemas
```

## Key Features
1. **Real-time Prices**: Auto-refreshing prices from CoinGecko API
2. **Trading Signals**: Algorithm-based buy/sell/hold recommendations
3. **Portfolio Tracking**: Add holdings, track P/L
4. **Watchlist**: Star favorite cryptocurrencies
5. **Currency Converter**: Crypto-to-crypto and crypto-to-fiat
6. **Market Overview**: 24h volume, market cap, dominance stats
7. **Price Charts**: 24h, 7d, 30d, 90d timeframes
8. **Dark Mode**: Full dark/light theme support

## API Endpoints
- `GET /api/crypto/prices` - Top 100 crypto prices
- `GET /api/crypto/global` - Global market data
- `GET /api/crypto/chart/:coinId/:days` - Historical price data
- `GET /api/crypto/signals` - Trading signals
- `GET /api/watchlist` - User's watchlist
- `POST /api/watchlist` - Add to watchlist
- `DELETE /api/watchlist/:coinId` - Remove from watchlist
- `GET /api/portfolio` - User's portfolio
- `POST /api/portfolio` - Add to portfolio
- `DELETE /api/portfolio/:id` - Remove from portfolio

## Development Commands
- `npm run dev` - Start development server (port 5000)
- `npm run build` - Build for production

## User Preferences
- Dark mode enabled by default
- Uses Inter font for UI, JetBrains Mono for numbers
- Green/red color scheme for positive/negative values
