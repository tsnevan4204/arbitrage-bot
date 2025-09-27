// Enhanced DEX implementations with more trading pairs - Pure JavaScript
import 'dotenv/config';

// Aptos API configuration
const APTOS_MAINNET_URL = 'https://fullnode.mainnet.aptoslabs.com/v1';

// Enhanced trading pairs with symbols
const TRADING_PAIRS = {
  PANCAKESWAP: [
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'APT',
      quoteSymbol: 'USDC',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0x1::aptos_coin::AptosCoin, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.0025
    },
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0x5e156f1207d0ebfa19a9eeff00d62a282278fb8719f4fab3a586a0a2c0fffbea::coin::T',
      baseSymbol: 'APT',
      quoteSymbol: 'USDC-LZ',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0x1::aptos_coin::AptosCoin, 0x5e156f1207d0ebfa19a9eeff00d62a282278fb8719f4fab3a586a0a2c0fffbea::coin::T>',
      feeRate: 0.0025
    },
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDT',
      baseSymbol: 'APT',
      quoteSymbol: 'USDT',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0x1::aptos_coin::AptosCoin, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDT>',
      feeRate: 0.0025
    }
  ],
  AUX: [
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0x5e156f1207d0ebfa19a9eeff00d62a282278fb8719f4fab3a586a0a2c0fffbea::coin::T',
      baseSymbol: 'APT',
      quoteSymbol: 'USDC-LZ',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0x1::aptos_coin::AptosCoin, 0x5e156f1207d0ebfa19a9eeff00d62a282278fb8719f4fab3a586a0a2c0fffbea::coin::T>',
      feeRate: 0.001
    }
  ]
};

// Helper function to fetch data from Aptos Fullnode API
async function fetchAptosResource(address, resourceType) {
  try {
    const url = `${APTOS_MAINNET_URL}/accounts/${address}/resource/${encodeURIComponent(resourceType)}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    return data?.data || null;
  } catch (error) {
    return null;
  }
}

// Helper function to calculate AMM pricing (x*y=k model)
function calculateAmountOut(amountIn, reserveIn, reserveOut, feeRate = 0.003) {
  if (reserveIn === 0n || reserveOut === 0n) return 0n;
  
  const amountInWithFee = amountIn * BigInt(Math.floor((1 - feeRate) * 10000)) / 10000n;
  const numerator = amountInWithFee * reserveOut;
  const denominator = reserveIn + amountInWithFee;
  
  return numerator / denominator;
}

export class PancakeSwap {
  constructor() {
    this.name = 'PANCAKESWAP';
  }

  getSupportedPairs() {
    return TRADING_PAIRS.PANCAKESWAP;
  }

  findKnownPool(base, quote) {
    const pools = TRADING_PAIRS.PANCAKESWAP;
    
    let pool = pools.find(p => p.base === base && p.quote === quote);
    if (pool) return { pool, isReversed: false };
    
    pool = pools.find(p => p.base === quote && p.quote === base);
    if (pool) return { pool, isReversed: true };
    
    return null;
  }

  async getPoolInfo(base, quote) {
    try {
      const knownPool = this.findKnownPool(base, quote);
      if (!knownPool) return null;

      const { pool, isReversed } = knownPool;
      const poolData = await fetchAptosResource('0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa', pool.resourceType);
      
      if (!poolData) return null;

      return {
        reserveX: BigInt(poolData.reserve_x || '0'),
        reserveY: BigInt(poolData.reserve_y || '0'),
        feeRate: pool.feeRate,
        isReversed,
        baseSymbol: isReversed ? pool.quoteSymbol : pool.baseSymbol,
        quoteSymbol: isReversed ? pool.baseSymbol : pool.quoteSymbol
      };
    } catch (error) {
      return null;
    }
  }

  async quoteExactIn(base, quote, amountIn) {
    try {
      const pool = await this.getPoolInfo(base, quote);
      if (!pool) return null;

      const { reserveX, reserveY, feeRate, isReversed, baseSymbol, quoteSymbol } = pool;
      
      let amountOut;
      if (isReversed) {
        amountOut = calculateAmountOut(amountIn, reserveY, reserveX, feeRate);
      } else {
        amountOut = calculateAmountOut(amountIn, reserveX, reserveY, feeRate);
      }

      const price = Number(amountOut) / Number(amountIn);

      return {
        base,
        quote,
        amountIn,
        amountOut,
        venue: this.name,
        poolHint: `pancake_${baseSymbol}_${quoteSymbol}`,
        price,
        baseSymbol,
        quoteSymbol
      };
    } catch (error) {
      return null;
    }
  }
}

export class AUX {
  constructor() {
    this.name = 'AUX';
  }

  getSupportedPairs() {
    return TRADING_PAIRS.AUX;
  }

  findKnownPool(base, quote) {
    const pools = TRADING_PAIRS.AUX;
    
    let pool = pools.find(p => p.base === base && p.quote === quote);
    if (pool) return { pool, isReversed: false };
    
    pool = pools.find(p => p.base === quote && p.quote === base);
    if (pool) return { pool, isReversed: true };
    
    return null;
  }

  async getPoolInfo(base, quote) {
    try {
      const knownPool = this.findKnownPool(base, quote);
      if (!knownPool) return null;

      const { pool, isReversed } = knownPool;
      const poolData = await fetchAptosResource('0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541', pool.resourceType);
      
      if (!poolData) return null;

      return {
        reserveX: BigInt(poolData.x_reserve?.value || '0'),
        reserveY: BigInt(poolData.y_reserve?.value || '0'),
        feeRate: pool.feeRate,
        isReversed,
        baseSymbol: isReversed ? pool.quoteSymbol : pool.baseSymbol,
        quoteSymbol: isReversed ? pool.baseSymbol : pool.quoteSymbol
      };
    } catch (error) {
      return null;
    }
  }

  async quoteExactIn(base, quote, amountIn) {
    try {
      const pool = await this.getPoolInfo(base, quote);
      if (!pool) return null;

      const { reserveX, reserveY, feeRate, isReversed, baseSymbol, quoteSymbol } = pool;
      
      let amountOut;
      if (isReversed) {
        amountOut = calculateAmountOut(amountIn, reserveY, reserveX, feeRate);
      } else {
        amountOut = calculateAmountOut(amountIn, reserveX, reserveY, feeRate);
      }

      const price = Number(amountOut) / Number(amountIn);

      return {
        base,
        quote,
        amountIn,
        amountOut,
        venue: this.name,
        poolHint: `aux_${baseSymbol}_${quoteSymbol}`,
        price,
        baseSymbol,
        quoteSymbol
      };
    } catch (error) {
      return null;
    }
  }
}


