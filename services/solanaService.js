const { 
    Connection, 
    PublicKey, 
    Keypair, 
    Transaction, 
    SystemProgram,
    LAMPORTS_PER_SOL,
} = require('@solana/web3.js');
const { 
} = require('@solana/spl-token');
const axios = require('axios');

class SolanaService {
    constructor() {
        this.connection = new Connection(
            process.env.SOLANA_RPC_URL,
            'confirmed'
        );
        
        // Initialize wallet from private key (in production, use secure key management)
        if (process.env.SOLANA_PRIVATE_KEY) {
            try {
                const privateKeyArray = JSON.parse(process.env.SOLANA_PRIVATE_KEY);
                this.wallet = Keypair.fromSecretKey(new Uint8Array(privateKeyArray));
            } catch (error) {
                console.warn('Invalid private key provided, using mock wallet for development');
                this.wallet = Keypair.generate(); 
            }
        } else {
            // For development, generate a new keypair
            this.wallet = Keypair.generate();
        }
        
        console.log('Solana service initialized with wallet:', this.wallet.publicKey.toString());
    }

    async getTokenPrice(tokenSymbol) {
        try {
            // Token mint addresses for Jupiter API v3
            const tokenMints = {
                'SOL': 'So11111111111111111111111111111111111111112', // Wrapped SOL
                'BONK': 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', // BONK token
                'USDC': 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
                'BTC': '9n4nbM75f5Ui33ZbPYXn59EwSgE8CGsHtAeTH5YFeJ9E', // BTC (wrapped)
                'ETH': '2FPyTwcZLUg1MDrwsyoP4D6s1tM7hAkHYRjkNb5w6Pxk', // ETH (wrapped)
                'USDT': 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'  // USDT
            };
            
            const mintAddress = tokenMints[tokenSymbol.toUpperCase()];
            
            if (!mintAddress) {
                console.warn(`Token ${tokenSymbol} not found in supported tokens`);
                return 0.001; // Fallback price for unknown tokens
            }
            
            // Use Jupiter API v3 to get real price data
            const jupiterUrl = `https://lite-api.jup.ag/price/v3?ids=${mintAddress}`;
            
            console.log(`Fetching price for ${tokenSymbol} from Jupiter API v3:`, jupiterUrl);
            
            const response = await axios.get(jupiterUrl);
            
            if (response.data && response.data[mintAddress] && response.data[mintAddress].usdPrice) {
                const price = response.data[mintAddress].usdPrice;
                console.log(`Price for ${tokenSymbol}: $${price}`);
                return price;
            } else {
                console.warn(`No price data found for ${tokenSymbol} (${mintAddress})`);
                // Fallback to mock prices if Jupiter API doesn't have the token
                const fallbackPrices = {
                    'SOL': 250.75,
                    'BONK': 0.00001,
                    'USDC': 1.00,
                    'BTC': 65000.00,
                    'ETH': 3500.00,
                    'USDT': 1.00
                };
                return fallbackPrices[tokenSymbol.toUpperCase()] || 0.001;
            }
            
        } catch (error) {
            console.error('Error fetching token price from Jupiter API:', error.message);
            
            // Fallback to mock prices if API fails
            const fallbackPrices = {
                'SOL': 250.75,
                'BONK': 0.00001,
                'USDC': 1.00,
                'BTC': 65000.00,
                'ETH': 3500.00,
                'USDT': 1.00
            };
            
            console.log(`Using fallback price for ${tokenSymbol}`);
            return fallbackPrices[tokenSymbol.toUpperCase()] || 0.001;
        }
    }

    async buySolana(amount, userWallet) {
        try {
            // For SOL, we'll simulate a buy transaction
            // In real implementation, you would interact with a DEX like Jupiter
            
            const fromPubkey = new PublicKey(userWallet);
            const toPubkey = this.wallet.publicKey;
            
            const transaction = new Transaction().add(
                SystemProgram.transfer({
                    fromPubkey: fromPubkey,
                    toPubkey: toPubkey,
                    lamports: amount * LAMPORTS_PER_SOL,
                })
            );

            // In production, this would be signed by the user's wallet
            // For demo purposes, we'll create a mock transaction hash
            const mockTxHash = 'mock_tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            
            return {
                success: true,
                txHash: mockTxHash,
                amount: amount,
            };
        } catch (error) {
            console.error('Error in buySolana:', error);
            throw new Error('Failed to execute buy transaction');
        }
    }

    async sellSolana(amount, userWallet) {
        try {
            // For SOL, we'll simulate a sell transaction
            const fromPubkey = this.wallet.publicKey;
            const toPubkey = new PublicKey(userWallet);
            
            const transaction = new Transaction().add(
                SystemProgram.transfer({
                    fromPubkey: fromPubkey,
                    toPubkey: toPubkey,
                    lamports: amount * LAMPORTS_PER_SOL,
                })
            );

            // Mock transaction hash for demo
            const mockTxHash = 'mock_tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            
            return {
                success: true,
                txHash: mockTxHash,
                amount: amount,
            };
        } catch (error) {
            console.error('Error in sellSolana:', error);
            throw new Error('Failed to execute sell transaction');
        }
    }

    async buyToken(tokenAddress, amount, userWallet) {
        try {
            // Mock token purchase for demo purposes
            // In production, integrate with Jupiter swap API or other DEX
            
            const mockTxHash = 'mock_token_tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            
            return {
                success: true,
                txHash: mockTxHash,
                amount: amount,
                token: tokenAddress,
            };
        } catch (error) {
            console.error('Error in buyToken:', error);
            throw new Error('Failed to execute token buy transaction');
        }
    }

    async sellToken(tokenAddress, amount, userWallet) {
        try {
            // Mock token sale for demo purposes
            const mockTxHash = 'mock_token_tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            
            return {
                success: true,
                txHash: mockTxHash,
                amount: amount,
                token: tokenAddress,
            };
        } catch (error) {
            console.error('Error in sellToken:', error);
            throw new Error('Failed to execute token sell transaction');
        }
    }

    async confirmTransaction(txHash) {
        try {
            // For mock transactions, always return confirmed
            if (txHash.startsWith('mock_')) {
                return true;
            }
            
            // For real transactions, check confirmation status
            const confirmation = await this.connection.confirmTransaction(txHash, 'confirmed');
            return !confirmation.value.err;
        } catch (error) {
            console.error('Error confirming transaction:', error);
            return false;
        }
    }
}

module.exports = new SolanaService();