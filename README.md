# AA Adaptive ST paper trading dashboard

**Live page:** https://gauravrswankhede.github.io/ravan-trading-dashboard/

A one-page overview of a paper forward test of the TradingView indicator "ML Adaptive SuperTrend + Auto ADX" (chart label: AA Adaptive ST Auto-ADX), started 28 Dec 2026. It replaced the RAVAN Screener 2.0 and KNN SuperTrend tests; the repo name is unchanged so the link still works. TradingView alerts go to a Google Apps Script logger, which writes to a Google Sheet. This page reads the published copy of that sheet and refreshes every minute. There is no server, no build step and no secret in this repo.

## Test rules

- 36 charts: ETH, BTC, BNB, XRP, SOL, TRX, HYPE, ZEC and DOGE on 5m, 15m, 30m and 1h. Signals once per bar close, normal candles.
- $10,000 paper account, 5% margin per trade at 5x, at most 10 open trades, 0.05% fee per side.
- Sell half at +0.25%, move the stop for the rest to +0.25%, sell the rest at +0.40%. First stop at -0.40%. An opposite signal closes whatever is left.
- New trades pause if the account falls 10% from its peak.
- Every signal is also tested with $1,000 under four exits, to see which works best: this plan, the same targets with a 1% stop, a 1% trailing stop after +1.5%, and waiting for the reverse signal.

## Files

- `index.html`: page layout
- `app.js`: loads the data, works out the numbers and draws the charts (Chart.js)
- `style.css`: styling
- `config.js`: sheet id, tab ids and test settings

Paper trading only. No real money is involved.
