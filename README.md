# AA + UT Bot paper trading dashboard

**Live page:** https://gauravrswankhede.github.io/ravan-trading-dashboard/

A one-page overview of a $10,000 paper-trading account, started 28 Dec 2026 with the TradingView indicator "ML Adaptive SuperTrend + Auto ADX" (AA). The rules changed on 29 Dec 2026: only 1h signals are traded, and UT Bot (key 2, ATR 300) was added. AA signals come from TradingView alerts; UT Bot is worked out from Binance 1h candles by the same Google Apps Script. Everything is written to a Google Sheet, and this page reads the published copy every minute. There is no server, no build step and no secret in this repo.

## Test rules since 29 Dec 2026

- Coins: ETH, BTC, BNB, XRP, SOL, TRX, HYPE, ZEC and DOGE, 1h, normal candles.
- Long only above the 1h EMA 200, short only below it, and only while the 1h ATR(14) is at most 1.03% of the price.
- 5% margin per trade at 5x, at most 10 open trades and one per coin, 0.05% fee per side.
- First stop -2%. At +2.5% the stop moves to +0.2%, at +4% to +2%. Full exit at +6%. An opposite signal of the same indicator closes the trade.
- New trades pause if the account falls 10% from its peak.
- The old plan (half at +0.25%, rest at +0.40%, stop -0.40%) and three other exits still run on every AA alert with $1,000 each, for comparison.

## Files

- `index.html`: page layout
- `app.js`: loads the data, works out the numbers and draws the charts (Chart.js)
- `style.css`: styling
- `config.js`: sheet id, tab ids and test settings

Paper trading only. No real money is involved.
