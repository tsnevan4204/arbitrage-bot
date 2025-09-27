// API version of the scanner that outputs structured JSON
import 'dotenv/config';
import { PancakeSwap, AUX, Liquidswap, Hippo, Thala } from './enhanced-dex.js';

// Scanner configuration  
const MIN_PROFIT_THRESHOLD = 0.01; // 0.01% minimum spread to detect (lowered for discovery)
const SHOW_ALL_OPPORTUNITIES = true; // Show all opportunities (profitable and unprofitable)

// Gas fee configuration for Aptos
const GAS_CONFIG = {
  // Gas units consumed by different operations (realistic estimates)
  SWAP_GAS_UNITS: 2000,           // Typical DEX swap: ~2000 gas units
  APPROVAL_GAS_UNITS: 500,        // Token approval: ~500 gas units  
  
  // Conversion: 1 APT = 100,000,000 Octas
  OCTAS_PER_APT: 100_000_000,
  
  // Additional costs
  SLIPPAGE_BUFFER: 0.005,         // 0.5% buffer for slippage
  EXECUTION_RISK_BUFFER: 0.001,   // 0.1% buffer for execution risk
  
  // Aptos node URL for gas price estimation
  APTOS_NODE_URL: process.env.APTOS_NODE_URL || 'https://fullnode.mainnet.aptoslabs.com/v1'
};

// Fetch current gas price from Aptos network
async function getCurrentGasPrice() {
  try {
    const response = await fetch(`${GAS_CONFIG.APTOS_NODE_URL}/estimate_gas_price`);
    const data = await response.json();
    return Number(data.gas_estimate) || 100; // Fallback to 100 if API fails
  } catch (error) {
    console.warn('Failed to fetch current gas price, using fallback:', error.message);
    return 100; // Fallback gas price
  }
}

// Helper function to calculate realistic gas costs using current network prices
async function calculateGasCosts() {
  const currentGasPrice = await getCurrentGasPrice();
  
  // Calculate gas for a typical arbitrage sequence:
  // 1. Approve token A on DEX 1
  // 2. Swap token A → token B on DEX 1 (BUY)
  // 3. Approve token B on DEX 2  
  // 4. Swap token B → token A on DEX 2 (SELL)
  
  const totalGasUnits = 
    GAS_CONFIG.APPROVAL_GAS_UNITS +     // Approve for buy
    GAS_CONFIG.SWAP_GAS_UNITS +         // Buy swap
    GAS_CONFIG.APPROVAL_GAS_UNITS +     // Approve for sell  
    GAS_CONFIG.SWAP_GAS_UNITS;          // Sell swap
    
  const totalOctas = totalGasUnits * currentGasPrice;
  const totalAPT = totalOctas / GAS_CONFIG.OCTAS_PER_APT;
  
  return {
    gasUnits: totalGasUnits,
    octasCost: totalOctas, 
    aptCost: totalAPT,
    gasPriceUsed: currentGasPrice,
    breakdown: {
      approvals: (GAS_CONFIG.APPROVAL_GAS_UNITS * 2 * currentGasPrice) / GAS_CONFIG.OCTAS_PER_APT,
      swaps: (GAS_CONFIG.SWAP_GAS_UNITS * 2 * currentGasPrice) / GAS_CONFIG.OCTAS_PER_APT,
    }
  };
}
// Multiple test amounts to find optimal trade size (accounting for slippage)
const TEST_AMOUNTS_MULTI = {
  // 8-decimal tokens (APT, BTC, etc.) - values in native units
  APT: [
    10_000_000n,    // 0.1 APT (~$1)
    50_000_000n,    // 0.5 APT (~$5) 
    100_000_000n,   // 1 APT (~$10)
    500_000_000n,   // 5 APT (~$50)
    1_000_000_000n, // 10 APT (~$100)
    5_000_000_000n, // 50 APT (~$500)
    10_000_000_000n // 100 APT (~$1000)
  ],
  // 6-decimal tokens (USDC, USDT, etc.)
  USDC: [
    100_000n,     // $0.1
    500_000n,     // $0.5
    1_000_000n,   // $1
    5_000_000n,   // $5
    10_000_000n,  // $10
    50_000_000n,  // $50
    100_000_000n, // $100
    500_000_000n  // $500
  ],
  // 18-decimal tokens (WETH)
  WETH: [
    100_000_000_000_000_000n,   // 0.1 WETH (~$300)
    500_000_000_000_000_000n,   // 0.5 WETH (~$1500)
    1_000_000_000_000_000_000n, // 1 WETH (~$3000)
    5_000_000_000_000_000_000n, // 5 WETH (~$15000)
    10_000_000_000_000_000_000n // 10 WETH (~$30000)
  ]
};

// Get test amounts for a given token
function getTestAmounts(baseSymbol) {
  if (baseSymbol === 'WETH') return TEST_AMOUNTS_MULTI.WETH;
  if (['APT', 'BTC', 'THL', 'stAPT', 'GUI', 'WBTC'].includes(baseSymbol)) {
    return TEST_AMOUNTS_MULTI.APT;
  }
  // Default to USDC amounts for 6-decimal tokens
  return TEST_AMOUNTS_MULTI.USDC;
}

// Normalize amount based on token decimals
function normalizeAmount(amount, baseSymbol) {
  if (baseSymbol === 'WETH') {
    return Number(amount) / 1e18; // 18 decimals
  } else if (['APT', 'BTC', 'THL', 'stAPT', 'GUI', 'WBTC'].includes(baseSymbol)) {
    return Number(amount) / 1e8; // 8 decimals
  } else {
    return Number(amount) / 1e6; // 6 decimals (USDC, USDT, etc.)
  }
}

class APIScanner {
  constructor() {
    this.dexes = {
      pancake: new PancakeSwap(),
      aux: new AUX()
      // Note: Liquidswap, Hippo, Thala removed - they were returning null quotes
      // Focus on expanding PancakeSwap and AUX with more token pairs
    };
    this.scanCount = 0;
    this.lastScanTime = 0;
    // Cache gas costs to avoid repeated API calls
    this.cachedGasInfo = null;
    this.gasCacheTime = 0;
    this.GAS_CACHE_DURATION = 60000; // 1 minute
  }

  getAllTradingPairs() {
    const allPairs = new Map();
    
    // Collect all unique pairs from all DEXs
    Object.values(this.dexes).forEach(dex => {
      dex.getSupportedPairs().forEach(pair => {
        const key = `${pair.base}-${pair.quote}`;
        if (!allPairs.has(key)) {
          allPairs.set(key, pair);
        }
      });
    });
    
    return Array.from(allPairs.values());
  }

  // Get cached gas info or fetch new if expired
  async getGasInfo() {
    const now = Date.now();
    if (!this.cachedGasInfo || (now - this.gasCacheTime) > this.GAS_CACHE_DURATION) {
      this.cachedGasInfo = await calculateGasCosts();
      this.gasCacheTime = now;
    }
    return this.cachedGasInfo;
  }

  getTestAmounts(baseSymbol) {
    return getTestAmounts(baseSymbol);
  }

  // Calculate profit for a specific trade size
  async calculateProfitForSize(pair, quote1, quote2, testAmount) {
    const price1 = quote1.price;
    const price2 = quote2.price;
    
    const priceDiff = Math.abs(price1 - price2);
    const avgPrice = (price1 + price2) / 2;
    const spread = (priceDiff / avgPrice) * 100;
    
    // Skip if spread is too small to be meaningful (only when not showing all opportunities)
    if (!SHOW_ALL_OPPORTUNITIES && spread < MIN_PROFIT_THRESHOLD) return null;
    
    const buyDex = price1 < price2 ? quote1.venue : quote2.venue;
    const sellDex = price1 < price2 ? quote2.venue : quote1.venue;
    const buyPrice = Math.min(price1, price2);
    const sellPrice = Math.max(price1, price2);
    
    // Normalize trade amount
    const testAmountNormalized = normalizeAmount(testAmount, pair.baseSymbol);
    
    // Calculate gross profit (before fees)
    const grossProfit = testAmountNormalized * buyPrice * (spread / 100);
    
    // Get cached gas costs
    const gasInfo = await this.getGasInfo();
    const totalGasCostAPT = gasInfo.aptCost;
    
    // Add slippage and execution risk buffers
    const slippageCost = grossProfit * GAS_CONFIG.SLIPPAGE_BUFFER;
    const executionRiskCost = grossProfit * GAS_CONFIG.EXECUTION_RISK_BUFFER;
    
    // Convert gas cost to USD
    const aptPriceUSD = pair.quoteSymbol.includes('USD') ? 1 / buyPrice : buyPrice;
    const gasCostUSD = totalGasCostAPT * aptPriceUSD;
    const bufferCostsUSD = slippageCost + executionRiskCost;
    
    // Net profit after all costs
    const totalCosts = gasCostUSD + bufferCostsUSD;
    const netProfit = grossProfit - totalCosts;
    const netProfitPercentage = (netProfit / (testAmountNormalized * buyPrice)) * 100;
    
    return {
      testAmount,
      testAmountNormalized,
      spread,
      grossProfit,
      netProfit,
      netProfitPercentage,
      totalCosts,
      gasCostUSD,
      bufferCostsUSD,
      buyDex,
      sellDex,
      buyPrice,
      sellPrice,
      gasInfo
    };
  }

  // Find optimal trade size for a given opportunity
  async findOptimalTradeSize(pair, quote1, quote2) {
    const testAmounts = this.getTestAmounts(pair.baseSymbol);
    const results = [];
    
    // Test each amount size
    for (const amount of testAmounts) {
      // Get fresh quotes for this amount from all DEXes
      const quotes = await Promise.all([
        this.dexes.pancake.quoteExactIn(pair.base, pair.quote, amount),
        this.dexes.aux.quoteExactIn(pair.base, pair.quote, amount)
      ]);

      const validQuotes = quotes.filter(q => q !== null);
      if (validQuotes.length < 2) continue;

      // Find the quotes for the specific venues we're testing
      const newQuote1 = validQuotes.find(q => q.venue === quote1.venue);
      const newQuote2 = validQuotes.find(q => q.venue === quote2.venue);
      
      if (!newQuote1 || !newQuote2) continue;
      
      // Find which is which venue
      const q1 = newQuote1.venue === quote1.venue ? newQuote1 : newQuote2;
      const q2 = newQuote1.venue === quote2.venue ? newQuote1 : newQuote2;
      
      const result = await this.calculateProfitForSize(pair, q1, q2, amount);
      if (result) {
        results.push(result);
      }
    }
    
    // Return the size with maximum net profit, or any result if showing all opportunities
    if (results.length > 0) {
      if (SHOW_ALL_OPPORTUNITIES) {
        // Return the best result even if unprofitable
        return results.reduce((best, current) => current.netProfit > best.netProfit ? current : best);
      } else {
        // Only return if profitable
        const bestResult = results.reduce((best, current) => current.netProfit > best.netProfit ? current : best);
        return bestResult.netProfit > 0 ? bestResult : null;
      }
    }
    return null;
  }

  async scanPairOnDEXs(pair) {
    const opportunities = [];
    
    try {
      // Start with smallest test amount to detect opportunities
      const testAmounts = this.getTestAmounts(pair.baseSymbol);
      const initialAmount = testAmounts[0]; // Smallest amount
      
      // Get initial quotes to detect if there's any spread
      const quotes = await Promise.all([
        this.dexes.pancake.quoteExactIn(pair.base, pair.quote, initialAmount),
        this.dexes.aux.quoteExactIn(pair.base, pair.quote, initialAmount)
      ]);

      const validQuotes = quotes.filter(q => q !== null);
      
      if (validQuotes.length < 2) return opportunities;
      
      // Check all combinations
      for (let i = 0; i < validQuotes.length; i++) {
        for (let j = i + 1; j < validQuotes.length; j++) {
          const quote1 = validQuotes[i];
          const quote2 = validQuotes[j];
          
          if (quote1.venue === quote2.venue) continue;
          
          // Quick spread check with initial amount
          const price1 = quote1.price;
          const price2 = quote2.price;
          const priceDiff = Math.abs(price1 - price2);
          const avgPrice = (price1 + price2) / 2;
          const initialSpread = (priceDiff / avgPrice) * 100;
          
          // Always check all opportunities when SHOW_ALL_OPPORTUNITIES is true
          if (SHOW_ALL_OPPORTUNITIES || initialSpread >= MIN_PROFIT_THRESHOLD * 0.5) {
            const optimalResult = await this.findOptimalTradeSize(pair, quote1, quote2);
            
            if (optimalResult) {
              opportunities.push({
                pair: `${pair.baseSymbol}/${pair.quoteSymbol}`,
                baseSymbol: pair.baseSymbol,
                quoteSymbol: pair.quoteSymbol,
                buyDex: optimalResult.buyDex,
                sellDex: optimalResult.sellDex,
                buyPrice: Number(optimalResult.buyPrice.toFixed(8)),
                sellPrice: Number(optimalResult.sellPrice.toFixed(8)),
                spread: Number(optimalResult.spread.toFixed(6)),
                grossProfit: Number(optimalResult.grossProfit.toFixed(8)),
                gasFeesUSD: Number(optimalResult.gasCostUSD.toFixed(6)),
                bufferCostsUSD: Number(optimalResult.bufferCostsUSD.toFixed(6)),
                totalCostsUSD: Number(optimalResult.totalCosts.toFixed(6)),
                netProfit: Number(optimalResult.netProfit.toFixed(8)),
                netProfitPercentage: Number(optimalResult.netProfitPercentage.toFixed(6)),
                optimalTradeSize: `${optimalResult.testAmountNormalized} ${pair.baseSymbol}`,
                optimalTradeValue: Number((optimalResult.testAmountNormalized * optimalResult.buyPrice).toFixed(6)),
                breakdown: {
                  tradeValue: Number((optimalResult.testAmountNormalized * optimalResult.buyPrice).toFixed(6)),
                  gasInfo: {
                    totalGasUnits: optimalResult.gasInfo.gasUnits,
                    gasPriceOctas: optimalResult.gasInfo.gasPriceUsed,
                    totalAPT: Number(optimalResult.gasInfo.aptCost.toFixed(8)),
                    totalUSD: Number(optimalResult.gasCostUSD.toFixed(6)),
                    approvalCost: Number((optimalResult.gasInfo.breakdown.approvals * (pair.quoteSymbol.includes('USD') ? 1 / optimalResult.buyPrice : optimalResult.buyPrice)).toFixed(6)),
                    swapCosts: Number((optimalResult.gasInfo.breakdown.swaps * (pair.quoteSymbol.includes('USD') ? 1 / optimalResult.buyPrice : optimalResult.buyPrice)).toFixed(6))
                  },
                  buffers: {
                    slippage: Number((optimalResult.grossProfit * GAS_CONFIG.SLIPPAGE_BUFFER).toFixed(6)),
                    executionRisk: Number((optimalResult.grossProfit * GAS_CONFIG.EXECUTION_RISK_BUFFER).toFixed(6))
                  }
                },
                timestamp: Date.now()
              });
            }
          }
        }
      }
    } catch (error) {
      console.warn(`Error scanning ${pair.baseSymbol}/${pair.quoteSymbol}:`, error.message);
    }
    
    return opportunities;
  }

  async scanAll() {
    console.log('🔍 Starting arbitrage scan with multi-size testing (showing ALL opportunities)...');
    const allPairs = this.getAllTradingPairs();
    const allOpportunities = [];
    
    for (const pair of allPairs) {
      console.log(`📊 Scanning ${pair.baseSymbol}/${pair.quoteSymbol}...`);
      const opportunities = await this.scanPairOnDEXs(pair);
      allOpportunities.push(...opportunities);
      
      // Rate limiting to avoid overwhelming APIs
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    this.scanCount++;
    this.lastScanTime = Date.now();
    
    const sortedOpportunities = allOpportunities.sort((a, b) => b.netProfit - a.netProfit);
    
    const profitableCount = sortedOpportunities.filter(opp => opp.netProfit > 0).length;
    const unprofitableCount = sortedOpportunities.length - profitableCount;
    
    console.log(`✅ Scan complete! Found ${sortedOpportunities.length} total opportunities:`);
    console.log(`   💚 ${profitableCount} profitable opportunities`);
    console.log(`   🔴 ${unprofitableCount} unprofitable opportunities`);
    
    if (profitableCount > 0) {
      const bestOpportunity = sortedOpportunities.find(opp => opp.netProfit > 0);
      console.log(`💰 Best profitable opportunity: ${bestOpportunity.netProfit.toFixed(4)} USD profit on ${bestOpportunity.pair}`);
    }
    
    return {
      opportunities: sortedOpportunities,
      scanCount: this.scanCount,
      lastScanTime: this.lastScanTime,
      timestamp: Date.now()
    };
  }
}

// Export for use as a module
export { APIScanner };

// CLI usage - output JSON
if (process.argv[1] && process.argv[1].includes('api-scanner.js')) {
  const scanner = new APIScanner();
  scanner.scanAll().then(result => {
    console.log(JSON.stringify(result, null, 2));
  }).catch(error => {
    console.error(JSON.stringify({ error: error.message }));
    process.exit(1);
  });
}
