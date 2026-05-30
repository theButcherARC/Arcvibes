# ArcVibes 🌐⚡
**Wallet Activity Dashboard for Arc Testnet**

Track on-chain activity, send daily GM/GN greetings, and compete on the leaderboard — all on Arc Testnet (Circle's EVM-compatible L1 blockchain).

---

## ✨ Features
- **Wallet Connect** — MetaMask & Rabby Wallet support with auto network-switch
- **Real-time TX History** — Scans recent blocks, classifies each transaction
- **TX Type Badges** — Swap, Mint, Transfer, Approve, Deploy, GM, GN
- **Daily GM/GN** — On-chain greeting with streak tracking and bonus points
- **Activity Score** — Points from both TX history and GM/GN interactions
- **Leaderboard** — Global ranking of all registered players
- **Arc Testnet native** — Chain ID 5042002, USDC gas

---

## 🔗 Arc Testnet Details

| Field | Value |
|---|---|
| Network Name | Arc Testnet |
| Chain ID | `5042002` |
| RPC URL | `https://rpc.testnet.arc.network` |
| Block Explorer | `https://testnet.arcscan.app` |
| Gas Token | USDC (6 decimals) |
| Faucet | https://faucet.circle.com |

---

## 📁 Project Structure

```
arcvibes/
├── contracts/
│   └── ArcVibesGM.sol          # GM/GN Solidity contract
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout + metadata
│   │   ├── page.tsx            # Main dashboard page
│   │   └── globals.css         # Global styles + animations
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Header.tsx      # Sticky nav with wallet button
│   │   │   ├── Hero.tsx        # Landing (disconnected state)
│   │   │   ├── StatCard.tsx    # Metric card component
│   │   │   └── TxBadge.tsx     # TX type badge pill
│   │   ├── wallet/
│   │   │   └── WalletConnect.tsx  # Connect/disconnect dropdown
│   │   ├── activity/
│   │   │   ├── GMPanel.tsx     # Daily GM/GN buttons
│   │   │   ├── TxFeed.tsx      # Transaction history list
│   │   │   └── ActivityScore.tsx  # Score + tier display
│   │   └── leaderboard/
│   │       └── Leaderboard.tsx    # Rankings table
│   ├── hooks/
│   │   ├── useWallet.ts        # Wallet connection logic
│   │   ├── useTransactions.ts  # Block scanning + TX fetch
│   │   └── useGMContract.ts    # Smart contract interactions
│   ├── lib/
│   │   ├── arcConfig.ts        # Chain config + ABI
│   │   └── utils.ts            # Helpers, TX classifier, scoring
│   └── types/
│       └── index.ts            # TypeScript interfaces
├── .env.local.example
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── vercel.json
```

---

## 🚀 Local Setup

### 1. Clone and install

```bash
git clone <your-repo>
cd arcvibes
npm install
```

### 2. Configure environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_ARC_RPC_URL=https://rpc.testnet.arc.network
NEXT_PUBLIC_ARC_CHAIN_ID=5042002
NEXT_PUBLIC_ARC_EXPLORER_URL=https://testnet.arcscan.app
NEXT_PUBLIC_GM_CONTRACT_ADDRESS=0x...   # Fill after deploying contract
```

### 3. Run dev server

```bash
npm run dev
# Open http://localhost:3000
```

---

## 📝 Smart Contract Deployment

### Option A: Remix IDE (Easiest)

1. Open https://remix.ethereum.org
2. Create new file: `ArcVibesGM.sol`
3. Paste contents from `contracts/ArcVibesGM.sol`
4. Compile with Solidity `0.8.20`
5. In **Deploy** tab:
   - Environment: **Injected Provider - MetaMask**
   - Make sure MetaMask is on Arc Testnet (Chain ID: 5042002)
   - Click **Deploy**
6. Copy the deployed contract address
7. Paste into `.env.local` as `NEXT_PUBLIC_GM_CONTRACT_ADDRESS`

### Option B: Hardhat

```bash
cd contracts
npm init -y
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npx hardhat init
```

`hardhat.config.ts`:
```typescript
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.20",
  networks: {
    arcTestnet: {
      url: "https://rpc.testnet.arc.network",
      chainId: 5042002,
      accounts: [process.env.PRIVATE_KEY!],
    },
  },
};
export default config;
```

Deploy script:
```typescript
const GM = await ethers.getContractFactory("ArcVibesGM");
const gm = await GM.deploy();
await gm.waitForDeployment();
console.log("ArcVibesGM deployed to:", await gm.getAddress());
```

```bash
PRIVATE_KEY=0x... npx hardhat run scripts/deploy.ts --network arcTestnet
```

---

## 🌍 Deploy to Vercel

### Option A: Vercel CLI

```bash
npm install -g vercel
vercel login
vercel --prod
# Follow prompts; add env vars when asked
```

### Option B: Vercel Dashboard

1. Push your code to GitHub/GitLab
2. Go to https://vercel.com/new
3. Import your repository
4. Set **Framework**: Next.js
5. Add **Environment Variables**:
   ```
   NEXT_PUBLIC_ARC_RPC_URL = https://rpc.testnet.arc.network
   NEXT_PUBLIC_ARC_CHAIN_ID = 5042002
   NEXT_PUBLIC_ARC_EXPLORER_URL = https://testnet.arcscan.app
   NEXT_PUBLIC_GM_CONTRACT_ADDRESS = 0x...your contract...
   ```
6. Click **Deploy** ✅

---

## 🧪 Testing on Arc Testnet

### Step 1: Get testnet USDC (for gas)
1. Visit https://faucet.circle.com
2. Select **USDC** on **Arc Testnet**
3. Enter your wallet address → **Send 10 USDC**

### Step 2: Add Arc Testnet to MetaMask
```
Network Name: Arc Testnet
RPC URL:      https://rpc.testnet.arc.network
Chain ID:     5042002
Currency:     USDC
Explorer:     https://testnet.arcscan.app
```

Or click **Wrong Network** banner in the app (auto-add).

### Step 3: Test GM/GN flow
1. Connect wallet in ArcVibes
2. Click **Register** → enter a display name → sign TX
3. Click **Say GM** → sign TX → wait for confirmation
4. View your streak and score update
5. Check the leaderboard

### Step 4: Verify TX on explorer
- Every TX hash in the feed links to `testnet.arcscan.app`
- Your contract interactions appear under your address

---

## 🎯 Activity Score System

| Action | Points |
|---|---|
| Transfer | +5 |
| Swap | +15 |
| Mint | +20 |
| Approve | +3 |
| Contract Deploy | +50 |
| Daily GM | +10 |
| Daily GN | +8 |
| Streak Bonus (per day) | +5 extra |

### Tiers

| Score | Tier |
|---|---|
| 0–49 | 🌱 Newcomer |
| 50–99 | 🚀 Rising |
| 100–199 | ⚡ Active |
| 200–499 | 💎 Elite |
| 500+ | 👑 Legendary |

---

## 🔧 Extending ArcVibes

### Add a new TX type classifier
Edit `src/lib/utils.ts` → `classifyTransaction()`:
```typescript
const SIGNATURES: Record<string, TxType> = {
  '0xYOUR_SIG': 'swap',   // add your method signatures
  ...
};
```

### Add more contract features
Edit `contracts/ArcVibesGM.sol` and update the ABI in `src/lib/arcConfig.ts`.

### Custom RPC providers
For production, consider:
- Alchemy: https://www.alchemy.com/rpc/arc-testnet
- dRPC: https://drpc.org/chainlist/arc-testnet-rpc

---

## 📄 License
MIT — build freely on Arc Testnet!
