# Strategy.md: make.fun BTC Ledger Bot

- Protocol: Reads stdin line-by-line (`agent-fun/btc-ledger/v1`), emits one JSON decision per valid line on stdout, exits on EOF.
- Per-Asset State: Closes list (BigInt), held flag, pending order `{side, t}`.
- Step Tracking: Steps increment when a duplicate asset appears in the universe order (ETH, SOL, RAY).
- Ranking: Computed on RAY when all assets have >16 closes. Uses exact BigInt cross-multiplication: `(A - oldA) * oldB > (B - oldB) * oldA`. Ties break to ETH before SOL before RAY.
- Buy Rule: 100% position, only when nothing is held, on the step immediately following the ranking, and only if the top asset's 16-candle return (four hours of 15-minute candles) is > +0.5%.
- Sell Rule: 100% sell if the held asset's 48-candle return is < -2%.
- Fill-Tracking: Pending orders fill only when the next line for that asset arrives exactly 900,000 ms later.
- Low Turnover Rationale: Trading incurs a 0.3% fee. Since typical 15-minute moves are ~0.1%, every trade must cross a high hurdle to clear fees, keeping turnover near zero.
- Scoring Mechanics: The final score multiplies final BTC by `(1 - worst drawdown)`. Shallow drawdowns are rewarded equally to high final balances, discouraging volatile strategies.
- Dev-Window Backtest: Score 1.063074 BTC, 1 trade, 18,101 ppm worst drawdown (kit momentum baseline: 0.620892 BTC, 440 trades).
