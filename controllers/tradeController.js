const Trade = require('../models/Trade');
const solanaService = require('../services/solanaService');

class TradeController {
    async getTokenPrice(req, res) {
        try {
            const { token } = req.params;

            if (!token) {
                return res.status(400).json({
                    error: 'Missing token parameter'
                });
            }

            // Get current token price
            const price = await solanaService.getTokenPrice(token);

            if (!price) {
                return res.status(404).json({
                    error: 'Token not found or price unavailable'
                });
            }

            res.json({
                token: token,
                price: price,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error in getTokenPrice:', error);
            res.status(500).json({
                error: 'Internal server error',
                message: error.message
            });
        }
    }

    async buyToken(req, res) {
        try {
            const { user_id, token, amount, wallet_address } = req.body;

            // Validate required fields
            if (!user_id || !token || !amount || !wallet_address) {
                return res.status(400).json({
                    error: 'Missing required fields: user_id, token, amount, wallet_address'
                });
            }

            // Get current token price
            const price = await solanaService.getTokenPrice(token);
            
            // Execute buy transaction on Solana
            let transactionResult;
            
            if (token === 'SOL') {
                transactionResult = await solanaService.buySolana(amount, wallet_address);
            } else {
                transactionResult = await solanaService.buyToken(token, amount, wallet_address);
            }

            if (!transactionResult.success) {
                return res.status(500).json({
                    error: 'Failed to execute buy transaction'
                });
            }

            // Confirm transaction
            const isConfirmed = await solanaService.confirmTransaction(transactionResult.txHash);
            
            if (!isConfirmed) {
                return res.status(500).json({
                    error: 'Transaction failed to confirm'
                });
            }

            // Save trade to database
            const trade = new Trade({
                user_id,
                token,
                side: 'buy',
                amount,
                price,
                tx_hash: transactionResult.txHash,
            });

            await trade.save();

            res.json({
                message: 'Buy transaction successful',
                trade: {
                    id: trade._id,
                    user_id: trade.user_id,
                    token: trade.token,
                    side: trade.side,
                    amount: trade.amount,
                    price: trade.price,
                    tx_hash: trade.tx_hash,
                    timestamp: trade.timestamp
                }
            });
        } catch (error) {
            console.error('Error in buyToken:', error);
            res.status(500).json({
                error: 'Internal server error',
                message: error.message
            });
        }
    }

    async sellToken(req, res) {
        try {
            const { user_id, token, amount, wallet_address } = req.body;

            // Validate required fields
            if (!user_id || !token || !amount || !wallet_address) {
                return res.status(400).json({
                    error: 'Missing required fields: user_id, token, amount, wallet_address'
                });
            }

            // Get current token price
            const price = await solanaService.getTokenPrice(token);
            
            // Execute sell transaction on Solana
            let transactionResult;
            
            if (token === 'SOL') {
                transactionResult = await solanaService.sellSolana(amount, wallet_address);
            } else {
                transactionResult = await solanaService.sellToken(token, amount, wallet_address);
            }

            if (!transactionResult.success) {
                return res.status(500).json({
                    error: 'Failed to execute sell transaction'
                });
            }

            // Confirm transaction
            const isConfirmed = await solanaService.confirmTransaction(transactionResult.txHash);
            
            if (!isConfirmed) {
                return res.status(500).json({
                    error: 'Transaction failed to confirm'
                });
            }

            // Save trade to database
            const trade = new Trade({
                user_id,
                token,
                side: 'sell',
                amount,
                price,
                tx_hash: transactionResult.txHash,
            });

            await trade.save();

            res.json({
                message: 'Sell transaction successful',
                trade: {
                    id: trade._id,
                    user_id: trade.user_id,
                    token: trade.token,
                    side: trade.side,
                    amount: trade.amount,
                    price: trade.price,
                    tx_hash: trade.tx_hash,
                    timestamp: trade.timestamp
                }
            });
        } catch (error) {
            console.error('Error in sellToken:', error);
            res.status(500).json({
                error: 'Internal server error',
                message: error.message
            });
        }
    }

    async getPnL(req, res) {
        try {
            const { user_id } = req.params;

            if (!user_id) {
                return res.status(400).json({
                    error: 'Missing user_id parameter'
                });
            }

            // Get all trades for the user
            const trades = await Trade.find({ user_id }).sort({ timestamp: 1 });

            if (trades.length === 0) {
                return res.json({
                    user_id,
                    tokens: [],
                    total_pnl: 0
                });
            }

            // Group trades by token and calculate PnL
            const tokenData = {};
            
            trades.forEach(trade => {
                if (!tokenData[trade.token]) {
                    tokenData[trade.token] = {
                        token: trade.token,
                        totalBought: 0,
                        totalSold: 0,
                        buyValue: 0,
                        sellValue: 0
                    };
                }

                const value = trade.amount * trade.price;

                if (trade.side === 'buy') {
                    tokenData[trade.token].totalBought += trade.amount;
                    tokenData[trade.token].buyValue += value;
                } else {
                    tokenData[trade.token].totalSold += trade.amount;
                    tokenData[trade.token].sellValue += value;
                }
            });

            // Calculate PnL for each token
            const tokens = Object.values(tokenData).map(data => ({
                token: data.token,
                pnl: Math.round((data.sellValue - data.buyValue) * 100) / 100
            }));

            // Calculate total PnL
            const total_pnl = tokens.reduce((total, token) => total + token.pnl, 0);

            res.json({
                user_id,
                tokens,
                total_pnl: Math.round(total_pnl * 100) / 100
            });
        } catch (error) {
            console.error('Error in getPnL:', error);
            res.status(500).json({
                error: 'Internal server error',
                message: error.message
            });
        }
    }

    async getUserTrades(req, res) {
        try {
            const { user_id } = req.params;

            if (!user_id) {
                return res.status(400).json({
                    error: 'Missing user_id parameter'
                });
            }

            const trades = await Trade.find({ user_id }).sort({ timestamp: -1 });

            res.json({
                user_id,
                trades: trades.map(trade => ({
                    id: trade._id,
                    token: trade.token,
                    side: trade.side,
                    amount: trade.amount,
                    price: trade.price,
                    tx_hash: trade.tx_hash,
                    timestamp: trade.timestamp
                }))
            });
        } catch (error) {
            console.error('Error in getUserTrades:', error);
            res.status(500).json({
                error: 'Internal server error',
                message: error.message
            });
        }
    }


}

module.exports = new TradeController();