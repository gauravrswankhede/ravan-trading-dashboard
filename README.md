# RAVAN paper trading dashboard

**Live page:** https://gauravrswankhede.github.io/ravan-trading-dashboard/

A one-page overview of the RAVAN Screener 2.0 paper forward test, started 27 Dec 2026. TradingView alerts go to a Google Apps Script logger, which writes to a Google Sheet. This page reads the published copy of that sheet and refreshes every minute. There is no server, no build step and no secret in this repo.

## Test rules

- Signals: "Buy Normal" opens a long, "Sell Normal" opens a short. Once per bar close, normal candles.
- 28 charts: ETH, BTC, BNB, XRP, SOL, TRX, HYPE, ZEC and DOGE on 30m, 45m and 1h, plus ETH on 15m.
- $1,000 per trade, no leverage, 0.05% fee per side ($1 per round trip).
- A trade stays open until the opposite signal on the same coin and timeframe.

## Data

| Piece | Where |
|---|---|
| Trades and decisions | Sheet tabs published to the web: Scoreboard, Decisions, Trades 15m/30m/45m/1h |
| Live prices | Binance public market data (`data-api.binance.vision`) |

The raw alert log and the Control tab are **not** published.

## Files

- `index.html`: page layout
- `app.js`: loads the data, works out the numbers and draws the charts (Chart.js)
- `style.css`: styling
- `config.js`: sheet id, tab ids, trade size and fees

Paper trading only. No real money is involved.
