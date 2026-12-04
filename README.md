[![make.fun · u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![rank](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/tronolllanj-creator/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![reward](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/tronolllanj-creator/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

# BTC Ledger: Keep the Most

A deterministic TypeScript paper-trading bot for the make.fun BTC Ledger bounty. Written as a standalone, dependency-free script for Node 22 (`main.ts`) using erasable TypeScript syntax, strictly avoiding floating-point math in favor of exact `BigInt` cross-multiplications.

## How the Bot Decides

- **Step Tracking & Validation:** Inspects incoming 15-minute candles across universe assets (`ETH`, `SOL`, `RAY`), tracking step boundaries whenever an already-seen asset reappears.
- **Exact Cross-Multiplication Ranking:** Evaluates 16-candle momentum without floats, ranking assets strictly via `BigInt` cross-multiplication (`(closeA - oldA) * oldB > (closeB - oldB) * oldA`).
- **Strict Sell Check:** Triggers a 100% sell if a held asset drops below a -2% return over 48 candles (`(old48 - close) * 1000n > old48 * 20n`).
- **Filtered Buy Check:** Buys 100% of the top-ranked asset from the previous step only if its 16-candle return exceeds +0.5% (`(close - old16) * 1000n > old16 * 5n`) and no asset is currently held.

## How to Run Locally

Ensure you have Node 22 installed. Feed candle lines into `main.ts` via standard input:

```bash
node --experimental-strip-types main.ts < candles.jsonl
```

## Dev-Window Backtest Result

- **Final Score:** `1.063074 BTC on the kit dev window`
- **Total Trades:** `1`
- **Worst Drawdown:** `18101 ppm`
- **Baseline Comparison:** Outperforms the kit momentum baseline (`0.620892 BTC` with `440` trades).

## License

MIT License.