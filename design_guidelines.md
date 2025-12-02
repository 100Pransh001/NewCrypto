# Crypto Dashboard Design Guidelines

## Design Approach
**Reference-Based + System Hybrid**: Drawing from modern trading platforms (Coinbase, Robinhood, TradingView) combined with Material Design principles for data-heavy interfaces. Focus on information clarity, rapid data scanning, and professional credibility.

## Layout System

**Grid Structure**:
- Main dashboard: 12-column grid with sidebar navigation (3 cols) + content area (9 cols)
- Responsive breakpoints: Stack to single column on mobile
- Spacing primitives: Tailwind units of 2, 3, 4, 6, and 8 (p-4, gap-6, m-8, etc.)

**Key Sections**:
1. **Top Bar**: Global stats ticker with major crypto prices scrolling horizontally
2. **Hero Stats Panel**: 3-4 column grid showing total portfolio value, 24h change, best performer, market sentiment
3. **Main Dashboard Grid**: 2-column layout (desktop) featuring:
   - Left: Live price charts with time range selectors (24h/7d/30d)
   - Right: Trading signals panel with buy/sell/hold indicators
4. **Portfolio Visualization**: Pie chart showing asset allocation with interactive legend
5. **Currency Converter**: Compact calculator widget, can be sidebar or dedicated card
6. **Market Overview Table**: Full-width data table with sortable columns
7. **Gainers/Losers**: Split 2-column cards with performance metrics

## Typography

**Font Stack**:
- Primary: Inter or IBM Plex Sans (professional, highly readable for numbers)
- Monospace: JetBrains Mono for price/numeric data

**Hierarchy**:
- Large numbers (prices): text-4xl to text-5xl, font-bold, monospace
- Section headers: text-xl, font-semibold
- Data labels: text-sm, font-medium, uppercase tracking-wide
- Body/descriptions: text-base
- Small metrics: text-xs

## Component Library

**Navigation**:
- Fixed sidebar (desktop) with icon + label menu items
- Collapsible hamburger menu (mobile)
- Active state: Subtle background indicator

**Data Cards**:
- Rounded corners (rounded-lg)
- Subtle borders (border border-opacity-10)
- Padding: p-6
- Shadow: shadow-sm

**Charts**:
- Use Chart.js or Recharts via CDN
- Candlestick charts for price history
- Line charts for trends
- Pie/donut for portfolio allocation
- All charts responsive with min-height constraints

**Tables**:
- Striped rows for readability
- Sticky header on scroll
- Sortable columns with icons (Heroicons)
- Compact spacing: py-3 px-4

**Trading Signals**:
- Badge components with icon indicators
- Buy: Upward arrow icon
- Sell: Downward arrow icon  
- Hold: Horizontal line icon
- Clear text labels with confidence percentage

**Currency Converter**:
- Dual input fields with currency dropdowns
- Swap button between fields
- Live conversion rate display below inputs

**Icons**: Heroicons (outline style) via CDN for consistent, clean iconography

## Animations

**Minimal & Purposeful**:
- Number counter animations for price updates (count-up effect)
- Smooth transitions for tab switches (transition-all duration-200)
- Pulse effect on live data refresh indicators
- No scroll animations or excessive motion

## Data Visualization Specifics

**Real-time Updates**:
- Small pulsing indicator (dot) next to live prices
- Timestamp showing "Updated 5s ago"
- Auto-refresh badge in corner

**Price Change Indicators**:
- Up/down arrows next to percentage changes
- Positive/negative clearly distinguished through icons

**Market Sentiment Display**:
- Fear & Greed index gauge or progress bar
- Visual meter showing market mood

## Responsive Behavior

- Desktop (lg:): Full sidebar + multi-column grids
- Tablet (md:): Collapsed sidebar icon-only, 2-column grids become stacked
- Mobile: Bottom navigation, single column, scrollable cards

## Key Interactions

- Click crypto name to expand detailed view
- Hover on chart to see exact values (tooltip)
- Click watchlist star to add/remove favorites
- Drag to reorder portfolio holdings

## Images

No hero images needed - this is a data dashboard. Focus on charts, graphs, and numerical displays. Optional: Small crypto coin logos (32x32px) next to currency names using standard crypto icon library.

**Critical**: Maintain consistent spacing (gap-4 to gap-8) between dashboard cards. Use grid layouts extensively for data organization. Prioritize information density without cluttering - every pixel should serve data presentation.