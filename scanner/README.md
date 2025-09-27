# Aptos Arbitrage Scanner

A TypeScript-based arbitrage opportunity scanner for Aptos DEXs that identifies profitable trading opportunities across multiple decentralized exchanges.

## Features

- 🔍 **Real-time scanning** across multiple Aptos DEXs (Tapp, Merkle, Hyperion)
- 📊 **AMM price calculation** using the x*y=k constant product model
- 💰 **Profit estimation** with detailed spread analysis
- 🎯 **Opportunity filtering** with configurable minimum profit thresholds
- 📈 **Comprehensive logging** with formatted output and USD value estimates

## Current Implementation

The scanner currently uses **mock data** with realistic liquidity pools to demonstrate the arbitrage detection logic:

- **Tapp Exchange**: 1M APT / 8.5M USDC (~$8.50 per APT, 0.3% fee)
- **Merkle Trade**: 800K APT / 6.9M USDC (~$8.625 per APT, 0.25% fee)  
- **Hyperion**: 1.2M APT / 10M USDC (~$8.33 per APT, 0.2% fee)

## Quick Start

### Installation
```bash
cd scanner
npm install
```

### Running the Scanner

**Single scan (test mode):**
```bash
npm run scan:once
```

**Continuous scanning:**
```bash
npm run scan
```

## Sample Output

```
🎯 ARBITRAGE OPPORTUNITY #1
📈 Pair: APT/USDC
💵 Trade Amount: 0.1000 APT
🔄 Path: MERKLE → HYPERION
📊 Leg A (MERKLE): 0.1000 APT → $0.86 USDC
   Price: $0.08 per APT
📊 Leg B (HYPERION): $0.86 USDC → 0.1030 APT
   Price: $0.08 per APT
💰 Estimated Profit: 0.0030 APT (3.030%)
💸 Profit in USD: ~$0.02
```

## Configuration

You can modify the scanner behavior in `scanner-main.ts`:

```typescript
const SCAN_INTERVAL_MS = 1000; // 1 second
const MIN_PROFIT_THRESHOLD = 0.3; // 0.3% minimum profit
const AMOUNT_TO_TEST = 10_000_000n; // 0.1 APT (8 decimals)
```

## How It Works

1. **Price Discovery**: Fetches quotes from each DEX for base→quote and quote→base swaps
2. **Arbitrage Detection**: Identifies price discrepancies between DEXs
3. **Profit Calculation**: Calculates potential profit after fees and slippage
4. **Opportunity Ranking**: Sorts opportunities by profitability

## Architecture

```
scanner-main.ts     # Main scanner application
├── dex.ts          # DEX integrations and price quoting
├── router.ts       # Arbitrage opportunity detection logic
└── scheduler.ts    # Batch processing utilities
```

## Next Steps for Production

To make this production-ready, you would need to:

1. **Replace mock data** with real API calls:
   - Aptos Fullnode REST API for on-chain pool data
   - DEX-specific APIs for real-time quotes
   - WebSocket connections for live price feeds

2. **Add more trading pairs**:
   - APT/USDT, APT/ETH, stablecoin pairs
   - Popular Aptos native tokens

3. **Enhance error handling**:
   - Network timeouts and retries
   - Rate limiting compliance
   - Fallback data sources

4. **Optimize performance**:
   - Parallel API calls
   - Caching strategies
   - Database storage for historical data

## Your Approach is Sound!

Your strategy of **scanning first, then execution** is excellent because:

- ✅ **Validates the concept** with real market data
- ✅ **Tests arbitrage logic** without capital risk
- ✅ **Identifies profitable opportunities** before building execution
- ✅ **Allows performance optimization** of the detection engine
- ✅ **Provides data** for strategy refinement

This foundation will make the execution phase much more robust when you're ready to implement it.



