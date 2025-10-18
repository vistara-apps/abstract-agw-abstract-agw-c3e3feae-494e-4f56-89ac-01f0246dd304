import { type Trader, type Market, type LeaderboardResponse } from './api';

// Load local JSON data (you can replace this with your actual JSON file path)
const LOCAL_LEADERBOARD_DATA: LeaderboardResponse = {
  "success": true,
  "total": 1408,
  "limit": 200,
  "offset": 0,
  "data": [
    {
      "rank": 1,
      "accountIndex": 203180,
      "l1Address": "0xe4c00Af04298B9DC6Cfbd049909a2Cbd91d16d91",
      "name": "",
      "totalAssetValue": 13551752.262343,
      "collateral": 14288700.951743,
      "availableBalance": 12226435.096458,
      "unrealizedPnl": -736948.689398,
      "totalOrderCount": 0,
      "openPositionsCount": 7,
      "lastUpdated": "2025-10-18T19:01:37.468Z",
      "mainPosition": {
        "symbol": "ETH",
        "side": "LONG",
        "size": 3000,
        "value": 11663730
      },
      "directionBias": 100,
      "longPositionValue": 24647872.173301,
      "shortPositionValue": 0
    },
    {
      "rank": 2,
      "accountIndex": 40237,
      "l1Address": "0x9224118f5d63C3FC1d3fC9c8053fE50953Af9cc0",
      "name": "",
      "totalAssetValue": 13021291.404706,
      "collateral": 13171030.831905,
      "availableBalance": 11963802.303816,
      "unrealizedPnl": -149739.427196,
      "totalOrderCount": 0,
      "openPositionsCount": 9,
      "lastUpdated": "2025-10-18T19:01:39.796Z",
      "mainPosition": {
        "symbol": "SOL",
        "side": "LONG",
        "size": 27369.842,
        "value": 5087123.053172
      },
      "directionBias": 98.17586246901394,
      "longPositionValue": 16749448.572639,
      "shortPositionValue": 311209.873754
    },
    {
      "rank": 3,
      "accountIndex": 65512,
      "l1Address": "0xe994f5Fa1D0a1F98008170CCD2E80d25C1fe4Fb1",
      "name": "",
      "totalAssetValue": 10641267.170009,
      "collateral": 11052833.852126,
      "availableBalance": 4159744.380888,
      "unrealizedPnl": -411566.682079,
      "totalOrderCount": 49,
      "openPositionsCount": 79,
      "lastUpdated": "2025-10-18T19:01:41.988Z",
      "mainPosition": {
        "symbol": "BTC",
        "side": "SHORT",
        "size": 31.9221,
        "value": 3410780.6187
      },
      "directionBias": 50.761311414408375,
      "longPositionValue": 23630856.159423,
      "shortPositionValue": 22922031.267980006
    },
    {
      "rank": 4,
      "accountIndex": 192878,
      "l1Address": "0x9c07627d108455985FBCc15863E15C0B07Be9226",
      "name": "",
      "totalAssetValue": 7945422.68767,
      "collateral": 4096500.201813,
      "availableBalance": 4386316.370952,
      "unrealizedPnl": 3848922.485864,
      "totalOrderCount": 85,
      "openPositionsCount": 20,
      "lastUpdated": "2025-10-18T19:01:53.213Z",
      "mainPosition": {
        "symbol": "ETH",
        "side": "SHORT",
        "size": 6409.8822,
        "value": 24920852.807736
      },
      "directionBias": 10.875499227955274,
      "longPositionValue": 5608120.498919999,
      "shortPositionValue": 45958436.413745
    },
    {
      "rank": 5,
      "accountIndex": 81489,
      "l1Address": "0x68e7E72938db36a5CBbCa7b52c71DBBaaDfB8264",
      "name": "",
      "totalAssetValue": 6879853.930312,
      "collateral": 7593367.08462,
      "availableBalance": 6195842.43094,
      "unrealizedPnl": -713513.154308,
      "totalOrderCount": 0,
      "openPositionsCount": 5,
      "lastUpdated": "2025-10-18T19:01:47.693Z",
      "mainPosition": {
        "symbol": "ASTER",
        "side": "SHORT",
        "size": 26726252.4,
        "value": 4540776.628484
      },
      "directionBias": 0,
      "longPositionValue": 0,
      "shortPositionValue": 24661307.324072003
    }
  ]
};

const MOCK_MARKETS: Market[] = [
  {
    marketId: 40,
    symbol: "ETH",
    price: "3888.5",
    priceChange24h: 0.0245,
    priceChangePercent24h: 2.45,
    high24h: "3920.0",
    low24h: "3780.0",
    volume24h: "15681158.5",
    quoteVolume24h: "4158831.767581",
    openInterest: "2937088.8",
    fundingRate: "0.000023999999999999997",
    nextFundingTime: 1760816620310,
    indexPrice: "3888.5",
    markPrice: "3888.5",
    trades24h: 8472,
    status: "active",
    takerFee: "0.0005",
    makerFee: "0.0002"
  },
  {
    marketId: 41,
    symbol: "BTC",
    price: "106826.50",
    priceChange24h: 0.0166,
    priceChangePercent24h: 1.66,
    high24h: "108200.0",
    low24h: "105000.0",
    volume24h: "28681158.5",
    quoteVolume24h: "8458831.767581",
    openInterest: "5937088.8",
    fundingRate: "-0.000013999999999999997",
    nextFundingTime: 1760816620310,
    indexPrice: "106826.50",
    markPrice: "106826.50",
    trades24h: 12872,
    status: "active",
    takerFee: "0.0005",
    makerFee: "0.0002"
  },
  {
    marketId: 42,
    symbol: "SOL",
    price: "185.71",
    priceChange24h: -0.0125,
    priceChangePercent24h: -1.25,
    high24h: "195.00",
    low24h: "180.50",
    volume24h: "12681158.5",
    quoteVolume24h: "2858831.767581",
    openInterest: "1937088.8",
    fundingRate: "0.000015999999999999997",
    nextFundingTime: 1760816620310,
    indexPrice: "185.71",
    markPrice: "185.71",
    trades24h: 5672,
    status: "active",
    takerFee: "0.0005",
    makerFee: "0.0002"
  }
];

export async function fetchLocalLeaderboard(
  sortBy: string = 'balance',
  order: string = 'desc',
  limit: number = 200,
  minBalance: number = 0,
  activeOnly: boolean = false
): Promise<LeaderboardResponse> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  let filteredData = [...LOCAL_LEADERBOARD_DATA.data];
  
  // Apply minBalance filter
  if (minBalance > 0) {
    filteredData = filteredData.filter(trader => trader.totalAssetValue >= minBalance);
  }
  
  // Apply sorting
  filteredData.sort((a, b) => {
    let aValue, bValue;
    
    switch (sortBy) {
      case 'pnl':
        aValue = a.unrealizedPnl;
        bValue = b.unrealizedPnl;
        break;
      case 'balance':
      default:
        aValue = a.totalAssetValue;
        bValue = b.totalAssetValue;
        break;
    }
    
    return order === 'desc' ? bValue - aValue : aValue - bValue;
  });
  
  // Apply limit
  const limitedData = filteredData.slice(0, limit);
  
  return {
    ...LOCAL_LEADERBOARD_DATA,
    total: filteredData.length,
    limit,
    data: limitedData
  };
}

export async function fetchLocalMarkets(): Promise<Market[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  return MOCK_MARKETS;
}

export function addRandomFluctuation(traders: Trader[]): Trader[] {
  return traders.map(trader => ({
    ...trader,
    unrealizedPnl: trader.unrealizedPnl + (Math.random() - 0.5) * 10000,
    totalAssetValue: trader.totalAssetValue * (1 + (Math.random() - 0.5) * 0.02),
    lastUpdated: new Date().toISOString()
  }));
}

// For development, you can switch between local and real API
export const USE_LOCAL_DATA = true;

export { LOCAL_LEADERBOARD_DATA, MOCK_MARKETS };