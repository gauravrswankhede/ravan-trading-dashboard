// Dashboard settings. To add a new market (stocks, forex, another strategy),
// publish its trade tab from the Google Sheet (File > Share > Publish to web)
// and add a line to TRADE_TABS with the tab's gid.
window.DASH_CONFIG = {
  title: "KNN SuperTrend paper trading",
  subtitle: "AI-SuperTrend (KNN Machine Learning), confirmed Long/Short signals · two paper accounts side by side",

  // Published-to-web id of the Google Sheet (the part after /d/e/)
  publishedId: "2PACX-1vQoefKPRX6pdJOZfkfbRSNAOg9OyZmyTTqIxfwJLe4mcBCyyFr-mD5tWI9QZQa_yJNY-M-HN5eaw_3W",

  scoreboardGid: "777",
  decisionsGid: "374464774",

  // One entry per trades tab. tf = minutes.
  TRADE_TABS: [
    { name: "Trades 15m", gid: "204", tf: 15 },
    { name: "Trades 30m", gid: "0", tf: 30 },
    { name: "Trades 45m", gid: "45", tf: 45 },
    { name: "Trades 1h", gid: "60", tf: 60 }
  ],

  // The $10,000 paper account with 5x leverage and a moving stop.
  LEV: { tradesGid: "500", labGid: "501", accountGid: "503", start: 10000 },
  // Capital the $1,000 test needs with its maximum of 10 trades open.
  plainCapital: 10000,
  plainMaxOpen: 10,

  // When the test started (IST), shown on the page.
  startedAt: "12/27/2026 6:40:00",

  tradeSize: 1000,
  feePerTrade: 1,
  refreshSeconds: 60,

  // Live prices for open trades (crypto only). Symbols are matched without the exchange prefix.
  livePriceUrl: "https://data-api.binance.vision/api/v3/ticker/price"
};
