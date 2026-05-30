// src/lib/arcConfig.ts

export const ARC_TESTNET = {
  chainId: 5042002,
  chainIdHex: '0x4CD112',
  name: 'Arc Testnet',
  rpcUrl: process.env.NEXT_PUBLIC_ARC_RPC_URL || 'https://rpc.testnet.arc.network',
  explorerUrl: process.env.NEXT_PUBLIC_ARC_EXPLORER_URL || 'https://testnet.arcscan.app',
  currency: {
    name: 'USD Coin',
    symbol: 'USDC',
    decimals: 6,
  },
};

export const GM_CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_GM_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

// ABI for the GM contract
export const GM_CONTRACT_ABI = [
  // Write
  'function register(string calldata displayName) external',
  'function sayGM() external',
  'function sayGN() external',
  'function setDisplayName(string calldata displayName) external',
  // Read
  'function users(address) external view returns (uint256 totalGMs, uint256 totalGNs, uint256 streak, uint256 longestStreak, uint256 lastGreetingDay, uint256 score, string displayName, bool registered)',
  'function hasGMedToday(address user) external view returns (bool)',
  'function hasGNedToday(address user) external view returns (bool)',
  'function getUserCount() external view returns (uint256)',
  'function today() external view returns (uint256)',
  'function getLeaderboard(uint256 limit) external view returns (address[] memory addrs, tuple(uint256 totalGMs, uint256 totalGNs, uint256 streak, uint256 longestStreak, uint256 lastGreetingDay, uint256 score, string displayName, bool registered)[] memory stats)',
  'function getRecentGreetings(uint256 limit) external view returns (tuple(address user, uint8 greetingType, uint256 timestamp, uint256 day)[] memory)',
  // Events
  'event GM(address indexed user, uint256 day, uint256 streak, uint256 score)',
  'event GN(address indexed user, uint256 day, uint256 streak, uint256 score)',
  'event Registered(address indexed user, string displayName)',
];

export const METAMASK_NETWORK_PARAMS = {
  chainId: ARC_TESTNET.chainIdHex,
  chainName: ARC_TESTNET.name,
  nativeCurrency: ARC_TESTNET.currency,
  rpcUrls: [ARC_TESTNET.rpcUrl],
  blockExplorerUrls: [ARC_TESTNET.explorerUrl],
};

// Activity score weights
export const SCORE_WEIGHTS = {
  transfer: 5,
  swap: 15,
  mint: 20,
  approve: 3,
  contract_deploy: 50,
  gm: 10,
  gn: 8,
  streak_bonus: 5,
  default: 2,
};
