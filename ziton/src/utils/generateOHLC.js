/**
 * Generates simulated OHLC candlestick data for TradingView Lightweight Charts.
 * @param {number} count - Number of candles to generate
 * @param {number} startPrice - Starting price
 * @param {number} startTime - Unix timestamp for the first candle
 * @returns {Array} Array of { time, open, high, low, close } objects
 */
export function generateOHLC(count = 120, startPrice = 72000, startTime = null) {
  const data = [];
  let price = startPrice;
  const now = startTime || Math.floor(Date.now() / 1000) - count * 3600;

  for (let i = 0; i < count; i++) {
    const time = now + i * 3600;
    const open = price;
    const volatility = price * 0.008;
    const change = (Math.random() - 0.48) * volatility;
    const close = open + change;
    const high = Math.max(open, close) + Math.random() * volatility * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * 0.5;

    data.push({
      time,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
    });

    price = close;
  }

  return data;
}
