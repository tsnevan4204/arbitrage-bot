// Enhanced DEX implementations with more trading pairs - Pure JavaScript
import 'dotenv/config';

// Aptos API configuration
const APTOS_MAINNET_URL = 'https://fullnode.mainnet.aptoslabs.com/v1';

// Enhanced trading pairs with symbols - MASSIVELY EXPANDED
const TRADING_PAIRS = {
  PANCAKESWAP: [
    // APT pairs (major)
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
    },
    // WETH pairs (DeFi blue chip)
    {
      base: '0xcc8a89c8dce9693d354449f1f73e60e14e347417854f029db5bc8e7454008abb::coin::T',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'WETH',
      quoteSymbol: 'USDC',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0xcc8a89c8dce9693d354449f1f73e60e14e347417854f029db5bc8e7454008abb::coin::T, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.0025
    },
    {
      base: '0xcc8a89c8dce9693d354449f1f73e60e14e347417854f029db5bc8e7454008abb::coin::T',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'WETH',
      quoteSymbol: 'APT',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0xcc8a89c8dce9693d354449f1f73e60e14e347417854f029db5bc8e7454008abb::coin::T, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.0025
    },
    // WBTC pairs
    {
      base: '0xae478ff7d83ed072dbc5e264250e67ef58f57c99d89b447efd8a0a2e8b2be76e::coin::T',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'WBTC',
      quoteSymbol: 'USDC',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0xae478ff7d83ed072dbc5e264250e67ef58f57c99d89b447efd8a0a2e8b2be76e::coin::T, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.0025
    },
    {
      base: '0xae478ff7d83ed072dbc5e264250e67ef58f57c99d89b447efd8a0a2e8b2be76e::coin::T',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'WBTC',
      quoteSymbol: 'APT',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0xae478ff7d83ed072dbc5e264250e67ef58f57c99d89b447efd8a0a2e8b2be76e::coin::T, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.0025
    },
    // THL (Thala token - DeFi)
    {
      base: '0x7fd500c11216f0fe3095d0c4b8aa4d64a4e2e04f83758462f2b127255643615::thl_coin::THL',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'THL',
      quoteSymbol: 'USDC',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0x7fd500c11216f0fe3095d0c4b8aa4d64a4e2e04f83758462f2b127255643615::thl_coin::THL, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.0025
    },
    {
      base: '0x7fd500c11216f0fe3095d0c4b8aa4d64a4e2e04f83758462f2b127255643615::thl_coin::THL',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'THL',
      quoteSymbol: 'APT',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0x7fd500c11216f0fe3095d0c4b8aa4d64a4e2e04f83758462f2b127255643615::thl_coin::THL, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.0025
    },
    // GUI (Fringe DeFi token)
    {
      base: '0xe4ccb6d39136469f376242c31b34d10515c8eaaa38092f804db8e08a8f53c5b2::assets_v1::EchoCoin001',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'GUI',
      quoteSymbol: 'USDC',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0xe4ccb6d39136469f376242c31b34d10515c8eaaa38092f804db8e08a8f53c5b2::assets_v1::EchoCoin001, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.0025
    },
    {
      base: '0xe4ccb6d39136469f376242c31b34d10515c8eaaa38092f804db8e08a8f53c5b2::assets_v1::EchoCoin001',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'GUI',
      quoteSymbol: 'APT',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0xe4ccb6d39136469f376242c31b34d10515c8eaaa38092f804db8e08a8f53c5b2::assets_v1::EchoCoin001, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.0025
    },
    // CAKE (Meme/DeFi hybrid)
    {
      base: '0x159df6b7689437016108a019fd5bef736bac692b6d4a1f10c941f6fbb9a74ca6::oft::CakeOFT',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'CAKE',
      quoteSymbol: 'USDC',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0x159df6b7689437016108a019fd5bef736bac692b6d4a1f10c941f6fbb9a74ca6::oft::CakeOFT, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.0025
    },
    {
      base: '0x159df6b7689437016108a019fd5bef736bac692b6d4a1f10c941f6fbb9a74ca6::oft::CakeOFT',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'CAKE',
      quoteSymbol: 'APT',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0x159df6b7689437016108a019fd5bef736bac692b6d4a1f10c941f6fbb9a74ca6::oft::CakeOFT, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.0025
    },
    // MOVE (Aptos ecosystem token)
    {
      base: '0xa4e8b2a8c2a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c::move_coin::MoveCoin',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'MOVE',
      quoteSymbol: 'USDC',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0xa4e8b2a8c2a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c::move_coin::MoveCoin, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.0025
    },
    {
      base: '0xa4e8b2a8c2a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c::move_coin::MoveCoin',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'MOVE',
      quoteSymbol: 'APT',
      resourceType: '0xc7efb4076dbe143cbcd98cfaaa929ecfc8f299203dfff63b95ccb6bfe19850fa::swap::TokenPairReserve<0xa4e8b2a8c2a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c8a75a8c::move_coin::MoveCoin, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.0025
    }
  ],
  AUX: [
    // APT pairs
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0x5e156f1207d0ebfa19a9eeff00d62a282278fb8719f4fab3a586a0a2c0fffbea::coin::T',
      baseSymbol: 'APT',
      quoteSymbol: 'USDC-LZ',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0x1::aptos_coin::AptosCoin, 0x5e156f1207d0ebfa19a9eeff00d62a282278fb8719f4fab3a586a0a2c0fffbea::coin::T>',
      feeRate: 0.001
    },
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'APT',
      quoteSymbol: 'USDC',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0x1::aptos_coin::AptosCoin, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.001
    },
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDT',
      baseSymbol: 'APT',
      quoteSymbol: 'USDT',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0x1::aptos_coin::AptosCoin, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDT>',
      feeRate: 0.001
    },
    // WETH pairs
    {
      base: '0xcc8a89c8dce9693d354449f1f73e60e14e347417854f029db5bc8e7454008abb::coin::T',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'WETH',
      quoteSymbol: 'USDC',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0xcc8a89c8dce9693d354449f1f73e60e14e347417854f029db5bc8e7454008abb::coin::T, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.001
    },
    {
      base: '0xcc8a89c8dce9693d354449f1f73e60e14e347417854f029db5bc8e7454008abb::coin::T',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'WETH',
      quoteSymbol: 'APT',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0xcc8a89c8dce9693d354449f1f73e60e14e347417854f029db5bc8e7454008abb::coin::T, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.001
    },
    // WBTC pairs
    {
      base: '0xae478ff7d83ed072dbc5e264250e67ef58f57c99d89b447efd8a0a2e8b2be76e::coin::T',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'WBTC',
      quoteSymbol: 'USDC',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0xae478ff7d83ed072dbc5e264250e67ef58f57c99d89b447efd8a0a2e8b2be76e::coin::T, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.001
    },
    {
      base: '0xae478ff7d83ed072dbc5e264250e67ef58f57c99d89b447efd8a0a2e8b2be76e::coin::T',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'WBTC',
      quoteSymbol: 'APT',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0xae478ff7d83ed072dbc5e264250e67ef58f57c99d89b447efd8a0a2e8b2be76e::coin::T, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.001
    },
    // THL pairs
    {
      base: '0x7fd500c11216f0fe3095d0c4b8aa4d64a4e2e04f83758462f2b127255643615::thl_coin::THL',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'THL',
      quoteSymbol: 'USDC',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0x7fd500c11216f0fe3095d0c4b8aa4d64a4e2e04f83758462f2b127255643615::thl_coin::THL, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.001
    },
    {
      base: '0x7fd500c11216f0fe3095d0c4b8aa4d64a4e2e04f83758462f2b127255643615::thl_coin::THL',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'THL',
      quoteSymbol: 'APT',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0x7fd500c11216f0fe3095d0c4b8aa4d64a4e2e04f83758462f2b127255643615::thl_coin::THL, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.001
    },
    // GUI pairs (fringe token for better arbitrage)
    {
      base: '0xe4ccb6d39136469f376242c31b34d10515c8eaaa38092f804db8e08a8f53c5b2::assets_v1::EchoCoin001',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'GUI',
      quoteSymbol: 'USDC',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0xe4ccb6d39136469f376242c31b34d10515c8eaaa38092f804db8e08a8f53c5b2::assets_v1::EchoCoin001, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.001
    },
    {
      base: '0xe4ccb6d39136469f376242c31b34d10515c8eaaa38092f804db8e08a8f53c5b2::assets_v1::EchoCoin001',
      quote: '0x1::aptos_coin::AptosCoin',
      baseSymbol: 'GUI',
      quoteSymbol: 'APT',
      resourceType: '0xbd35135844473187163ca197ca93b2ab014370587bb0ed3befff9e902d6bb541::amm::Pool<0xe4ccb6d39136469f376242c31b34d10515c8eaaa38092f804db8e08a8f53c5b2::assets_v1::EchoCoin001, 0x1::aptos_coin::AptosCoin>',
      feeRate: 0.001
    }
  ],
  LIQUIDSWAP: [
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'APT',
      quoteSymbol: 'USDC',
      resourceType: '0x190d44266241744264b964a37b8f09863167a12d3e70cda39376cfb4e3561e12::liquidity_pool::LiquidityPool<0x1::aptos_coin::AptosCoin, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC, 0x190d44266241744264b964a37b8f09863167a12d3e70cda39376cfb4e3561e12::curves::Uncorrelated>',
      feeRate: 0.003
    },
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0x5e156f1207d0ebfa19a9eeff00d62a282278fb8719f4fab3a586a0a2c0fffbea::coin::T',
      baseSymbol: 'APT',
      quoteSymbol: 'USDC-LZ',
      resourceType: '0x190d44266241744264b964a37b8f09863167a12d3e70cda39376cfb4e3561e12::liquidity_pool::LiquidityPool<0x1::aptos_coin::AptosCoin, 0x5e156f1207d0ebfa19a9eeff00d62a282278fb8719f4fab3a586a0a2c0fffbea::coin::T, 0x190d44266241744264b964a37b8f09863167a12d3e70cda39376cfb4e3561e12::curves::Uncorrelated>',
      feeRate: 0.003
    }
  ],
  HIPPO: [
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'APT',
      quoteSymbol: 'USDC',
      resourceType: '0x89576037b3cc0b89645ea393a47787bb348272c76d6941c574b053672b848039::hippo_swap::LiquidityPool<0x1::aptos_coin::AptosCoin, 0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC>',
      feeRate: 0.003
    }
  ],
  THALA: [
    {
      base: '0x1::aptos_coin::AptosCoin',
      quote: '0xf22bede237a07e121b56d91a491eb7bcdfd1f5907926a9e58338f964a01b17fa::asset::USDC',
      baseSymbol: 'APT',
      quoteSymbol: 'USDC',
      resourceType: '0x48271d39d0b05bd6efca2278f22277d6fcc375504f9839fd73f74ace240861af::stable_pool::StablePool<0x7fd500c11216f0fe3095d0c4b8aa4d64a4e2e04f83758462f2b127255643615::thl_coin::THL>',
      feeRate: 0.0025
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

export class Liquidswap {
  constructor() {
    this.name = 'LIQUIDSWAP';
  }

  getSupportedPairs() {
    return TRADING_PAIRS.LIQUIDSWAP;
  }

  findKnownPool(base, quote) {
    const pools = TRADING_PAIRS.LIQUIDSWAP;
    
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
      const poolData = await fetchAptosResource('0x190d44266241744264b964a37b8f09863167a12d3e70cda39376cfb4e3561e12', pool.resourceType);
      
      if (!poolData) return null;
      return {
        reserveX: BigInt(poolData.coin_x_reserve?.value || '0'),
        reserveY: BigInt(poolData.coin_y_reserve?.value || '0'),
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
        poolHint: `liquidswap_${baseSymbol}_${quoteSymbol}`,
        price,
        baseSymbol,
        quoteSymbol
      };
    } catch (error) {
      return null;
    }
  }
}

export class Hippo {
  constructor() {
    this.name = 'HIPPO';
  }

  getSupportedPairs() {
    return TRADING_PAIRS.HIPPO;
  }

  findKnownPool(base, quote) {
    const pools = TRADING_PAIRS.HIPPO;
    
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
      const poolData = await fetchAptosResource('0x89576037b3cc0b89645ea393a47787bb348272c76d6941c574b053672b848039', pool.resourceType);
      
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
        poolHint: `hippo_${baseSymbol}_${quoteSymbol}`,
        price,
        baseSymbol,
        quoteSymbol
      };
    } catch (error) {
      return null;
    }
  }
}

export class Thala {
  constructor() {
    this.name = 'THALA';
  }

  getSupportedPairs() {
    return TRADING_PAIRS.THALA;
  }

  findKnownPool(base, quote) {
    const pools = TRADING_PAIRS.THALA;
    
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
      const poolData = await fetchAptosResource('0x48271d39d0b05bd6efca2278f22277d6fcc375504f9839fd73f74ace240861af', pool.resourceType);
      
      if (!poolData) return null;

      return {
        reserveX: BigInt(poolData.balances?.[0] || '0'),
        reserveY: BigInt(poolData.balances?.[1] || '0'),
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
        poolHint: `thala_${baseSymbol}_${quoteSymbol}`,
        price,
        baseSymbol,
        quoteSymbol
      };
    } catch (error) {
      return null;
    }
  }
}


