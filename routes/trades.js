const Router = require("express");
const tradeRouter = new Router();

const tradeController = require("../controllers/tradeController");

// Price endpoint
tradeRouter.get('/price/:token', tradeController.getTokenPrice);

// Trading endpoints
tradeRouter.post('/buy', tradeController.buyToken);
tradeRouter.post('/sell', tradeController.sellToken);

// PnL endpoint
tradeRouter.get('/pnl/:user_id', tradeController.getPnL);

// endpoint to get user trades
tradeRouter.get('/trades/:user_id', tradeController.getUserTrades);

module.exports = tradeRouter;