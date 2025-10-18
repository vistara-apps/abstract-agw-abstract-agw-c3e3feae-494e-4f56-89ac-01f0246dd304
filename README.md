# Perpetual Pulse - Copy Trading Platform

A production-ready perpetual DEX copy trading platform built on Abstract Testnet with Abstract Global Wallet (AGW) integration.

## Features

- **High-Signal Trader Leaderboard**: Curated ranking of top perpetual DEX traders
- **Actionable Analytics**: Detailed performance metrics and risk profiles
- **One-Click Copy Trading**: Instantly mirror top performers' trades
- **Automated Risk Controls**: Pre-set drawdown limits and position size controls
- **Gasless Transactions**: Powered by Abstract Global Wallet
- **Social Login**: Email, passkeys, and social accounts support

## Tech Stack

- **Frontend**: Next.js 15 + React 19
- **Blockchain**: Abstract Testnet (Chain ID: 11124)
- **Wallet**: Abstract Global Wallet (AGW)
- **State Management**: Wagmi v2 + Viem v2
- **Data Fetching**: TanStack React Query
- **Styling**: Tailwind CSS
- **Charts**: Recharts

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Build

```bash
npm run build
npm start
```

## Abstract Global Wallet Integration

This app uses Abstract Global Wallet for seamless user onboarding:

- No seed phrases required
- Social login (Google, Apple, etc.)
- Email and passkey support
- Gasless transactions via account abstraction
- Cross-application smart contract wallet

## Architecture

### Key Components

- `AbstractWalletProvider`: Global wallet state management
- `Header`: Navigation and wallet connection
- `TraderLeaderboard`: Browse and filter top traders
- `TraderProfile`: Detailed trader analytics and performance
- `CopyTradeModal`: Configure and start copy trading
- `Portfolio`: Manage active copy positions

### Data Flow

1. User connects via AGW (social/email/passkey)
2. Browse trader leaderboard with verified metrics
3. View detailed analytics and historical performance
4. Configure copy trading with risk parameters
5. Execute gasless transactions via AGW
6. Monitor portfolio and manage positions

## Smart Contract Integration

The app interacts with smart contracts for:

- Copy trading configuration
- Risk limit enforcement
- Fee distribution
- Position management

All transactions are gasless via Abstract's native account abstraction.

## Scaling for 100M Users

- React Query for efficient data caching
- Dynamic imports for code splitting
- Optimized bundle size
- CDN-ready static assets
- Proper error boundaries
- SEO optimization with Next.js metadata

## License

MIT
