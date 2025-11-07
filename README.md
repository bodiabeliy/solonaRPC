# Solana Trading API

This is a complete implementation of a Solana blockchain trading system with buy/sell functionality and PnL calculation.

## Features Implemented

### ✅ Required Endpoints

1. **POST /buy** - Buy tokens/SOL
2. **POST /sell** - Sell tokens/SOL  
3. **GET /pnl/:user_id** - Calculate Profit and Loss

### ✅ Additional Features

4. **GET /trades/:user_id** - Get user trade history

## Technical Stack

- **Node.js** with Express framework
- **MongoDB** with Mongoose ODM
- **@solana/web3.js** for Solana blockchain integration
- **@solana/spl-token** for SPL token operations
- **axios** for Jupiter API price integration (optional feature)

## Database Schema

### Trade Model
```javascript
{
  user_id: String,        // User identifier
  token: String,          // Token symbol (SOL, BONK, etc.)
  side: String,           // 'buy' or 'sell'
  amount: Number,         // Amount of tokens
  price: Number,          // Price per token at time of trade
  tx_hash: String,        // Solana transaction hash (unique)
  timestamp: Date         // Trade timestamp
}
```

## API Endpoints

### 1. Buy Token
```bash
POST /buy
Content-Type: application/json

{
  "user_id": "user123",
  "token": "SOL",
  "amount": 1.5,
  "wallet_address": "wallet_public_key"
}
```

**Response:**
```json
{
  "message": "Buy transaction successful",
  "trade": {
    "id": "trade_id",
    "user_id": "user123",
    "token": "SOL",
    "side": "buy",
    "amount": 1.5,
    "price": 100,
    "tx_hash": "mock_tx_123...",
    "timestamp": "2025-11-07T08:54:06.791Z"
  }
}
```

### 2. Sell Token
```bash
POST /sell
Content-Type: application/json

{
  "user_id": "user123",
  "token": "BONK",
  "amount": 1000,
  "wallet_address": "wallet_public_key"
}
```

### 3. Get PnL
```bash
GET /pnl/:user_id
```

**Response:**
```json
{
  "user_id": "user123",
  "tokens": [
    { "token": "SOL", "pnl": -50 },
    { "token": "BONK", "pnl": 0.01 }
  ],
  "total_pnl": -49.99
}
```

### 4. Get User Trades
```bash
GET /trades/:user_id
```

## Environment Configuration

```env
PORT=5000
DB_URL=mongodb://connection_string
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_PRIVATE_KEY=mock_key  # Replace with actual private key array in production
```

## How to Run

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables in `.env`

3. Start the server:
```bash
npm start
```

4. Test endpoints:
```bash
node test.js
```

## PnL Calculation Logic

The system calculates Profit and Loss using the formula:
```
PnL = Σ(sells × price) - Σ(buys × price)
```

For each token:
- Tracks all buy transactions (total cost)
- Tracks all sell transactions (total revenue) 
- Calculates net PnL per token
- Sums all token PnL for total portfolio PnL

## Solana Integration

### Current Implementation (Development Mode)
- Uses mock transactions with generated transaction hashes
- Connects to Solana devnet RPC
- Generates development keypair for testing
- Fetches token prices from Jupiter API with fallback mock prices

### Production Considerations
- Replace mock transactions with real Solana blockchain calls
- Implement proper wallet integration
- Use secure private key management
- Add transaction confirmation waiting
- Integrate with actual DEX for token swaps (Jupiter, Orca, etc.)

## Testing Results

✅ **Buy Endpoint** - Successfully creates buy transactions
✅ **Sell Endpoint** - Successfully creates sell transactions  
✅ **PnL Calculation** - Correctly calculates profit/loss across multiple tokens
✅ **Transaction Storage** - Properly stores all trade data in MongoDB
✅ **Price Integration** - Fetches prices from Jupiter API with fallbacks

## Security Notes

🔒 **Important**: This is a development implementation. For production:
- Use secure private key storage (HSM, encrypted keys)
- Implement proper authentication and authorization
- Add transaction signing verification
- Use real wallet connection (Phantom, Sollet, etc.)
- Add rate limiting and input validation
- Implement proper error handling and logging