# KNN SuperTrend paper trading dashboard

**Live page:** https://gauravrswankhede.github.io/ravan-trading-dashboard/

A one-page overview of the paper forward test of [AI-SuperTrend (KNN Machine Learning)](https://www.tradingview.com/script/uioXJrhV/) by SatohK, started 27 Dec 2026. It replaced the RAVAN Screener 2.0 test, which closed the same day; the repo name is unchanged so the link still works. TradingView alerts go to a Google Apps Script logger, which writes to a Google Sheet. This page reads the published copy of that sheet and refreshes every minute. There is no server, no build step and no secret in this repo.

## Test rules

- Signals: the indicator's confirmed "Long" and "Short" alerts (SuperTrend direction and KNN prediction agree, at least 90% confidence). Standard settings, once per bar close, normal candles.
- 36 charts: ETH, BTC, BNB, XRP, SOL, TRX, HYPE, ZEC and DOGE on 15m, 30m, 45m and 1h.
- **No-leverage test:** $1,000 per trade, at most 10 open trades, 0.05% fee per side, exit on the opposite signal.
- **$10,000 account:** 10% margin at 5x, at most 10 open trades, 0.05% fee per side, exit on a moving stop or the opposite signal.
- **Moving stop:** starts 2 ATR away (never more than 4%), moves just past entry at 1.5 ATR profit, then trails 2 ATR behind the best price. It never moves back.

## Data

| Piece | Where |
|---|---|
| Trades and decisions | Sheet tabs published to the web: Scoreboard, Decisions, Trades 15m/30m/45m/1h, Leveraged Account, Leveraged Trades, Stop Lab |
| Live prices | Binance public market data (`data-api.binance.vision`) |

The raw alert log and the Control tab are **not** published.

## Files

- `index.html`: page layout
- `app.js`: loads the data, works out the numbers and draws the charts (Chart.js)
- `style.css`: styling
- `config.js`: sheet id, tab ids, trade size and fees

Paper trading only. No real money is involved.
