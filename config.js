// Dashboard settings. Tabs come from the published Google Sheet (File > Share > Publish to web).
window.DASH_CONFIG = {
  title: "AA Adaptive ST paper trading",
  subtitle: "AA Adaptive ST Auto-ADX signals · $10,000 paper account · 5% per trade at 5x",

  // Published-to-web id of the Google Sheet (the part after /d/e/)
  publishedId: "2PACX-1vQoefKPRX6pdJOZfkfbRSNAOg9OyZmyTTqIxfwJLe4mcBCyyFr-mD5tWI9QZQa_yJNY-M-HN5eaw_3W",
  tradesGid: "500",
  labGid: "501",
  accountGid: "503",
  decisionsGid: "374464774",

  coins: ["ETH", "BTC", "BNB", "XRP", "SOL", "TRX", "HYPE", "ZEC", "DOGE"],
  timeframes: [5, 15, 30, 60],
  start: 10000,
  feePct: 0.1, // both sides together, % of the position

  // When the test started (IST), shown on the page.
  startedAt: "12/28/2026 22:30:00",
  refreshSeconds: 60,

  // 180-day backtest, average result per trade after fees (% of position)
  backtest: { PLAN: -0.10, WIDE_STOP: -0.11, RUNNER: -0.09, REVERSE: -0.08 },

  // Live prices for open trades. Symbols are matched without the exchange prefix.
  livePriceUrl: "https://data-api.binance.vision/api/v3/ticker/price"
};
