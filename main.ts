
function processLine(line: string): string {
  let data: any;
  try {
    data = JSON.parse(line);
  } catch {
    return '{"action":"hold"}';
  }

  const asset = data?.asset;
  const t = data?.t;
  const openStr = data?.open;
  const closeStr = data?.close;

  // (1) Validate
  if (
    typeof asset !== 'string' ||
    typeof t !== 'number' ||
    !Number.isSafeInteger(t) ||
    typeof openStr !== 'string' ||
    !/^\d{1,20}$/.test(openStr) ||
    typeof closeStr !== 'string' ||
    !/^\d{1,20}$/.test(closeStr)
  ) {
    return '{"action":"hold"}';
  }

  const open = BigInt(openStr);
  const close = BigInt(closeStr);

  // State management per asset
  if (!(globalThis as any).assets) {
    (globalThis as any).assets = new Map();
    (globalThis as any).step = 0;
    (globalThis as any).seenInStep = new Set();
    (globalThis as any).lastRankedAsset = null;
    (globalThis as any).lastRankedStep = -1;
  }

  const assets = (globalThis as any).assets;
  if (!assets.has(asset)) {
    assets.set(asset, { closes: [], held: false, pending: null });
  }
  const st = assets.get(asset);

  // Step tracking
  const seenInStep = (globalThis as any).seenInStep;
  if (seenInStep.has(asset)) {
    (globalThis as any).step++;
    seenInStep.clear();
  }
  seenInStep.add(asset);
  const currentStep = (globalThis as any).step;

  // (2) Fill resolution
  // one 15-minute step, in ms
  if (st.pending !== null && t === st.pending.t + 900000) {
    st.held = (st.pending.side === 'buy');
    st.pending = null;
  } else {
    st.pending = null;
  }

  // (3) Append close
  st.closes.push(close);

  // (4) Ranking on RAY
  if (asset === 'RAY') {
const allHave16 = ['ETH', 'SOL', 'RAY'].every(symbol => {
  const state = assets.get(symbol);
  return state && state.closes.length > 16;
});
if (allHave16) {
    let bestAsset: string | null = null;
    let bestClose: bigint | null = null;
    let bestOld: bigint | null = null;

    const universe = ['ETH', 'SOL', 'RAY'];
    for (const name of universe) {
      const asset = assets.get(name);
      if (!asset) continue;
      const closes = asset.closes;
      const currentClose = closes[closes.length - 1];
      const oldClose = closes[closes.length - 1 - 16];

      if (bestAsset === null || bestClose === null || bestOld === null) {
        bestAsset = name;
        bestClose = currentClose;
        bestOld = oldClose;
      } else {
        // return(a) > return(best) exactly when (closeA - oldA) * oldBest > (closeBest - oldBest) * oldA
        const diffA = currentClose - oldClose;
        const diffBest = bestClose - bestOld;
        if (diffA * bestOld > diffBest * oldClose) {
          bestAsset = name;
          bestClose = currentClose;
          bestOld = oldClose;
        }
      }
    }

    if (bestAsset !== null) {
      (globalThis as any).lastRankedAsset = bestAsset;
      (globalThis as any).lastRankedStep = currentStep;
    }
  }
  }

  // (5) Sell check
  if (st.held && st.closes.length > 48) {
    const old48 = st.closes[st.closes.length - 1 - 48];
    // (old48 - close) * 1000n > old48 * 20n
    if ((old48 - close) * 1000n > old48 * 20n) {
      st.pending = { side: 'sell', t };
      return '{"action":"sell","pct":100}';
    }
  }

  // (6) Buy check
  let anyHeld = false;
  for (const [, state] of assets) {
    if (state.held) {
      anyHeld = true;
      break;
    }
  }

  if (
    !anyHeld &&
    (globalThis as any).lastRankedAsset === asset &&
    (globalThis as any).lastRankedStep === currentStep - 1 &&
    st.closes.length > 16
  ) {
    const old16 = st.closes[st.closes.length - 1 - 16];
    // (close - old16) * 1000n > old16 * 5n
    if ((close - old16) * 1000n > old16 * 5n) {
      st.pending = { side: 'buy', t };
      return '{"action":"buy","pct":100}';
    }
  }

  // (7) Otherwise hold
  return '{"action":"hold"}';
}

async function main() {
  let buffer = "";
  for await (const chunk of process.stdin) {
    buffer += chunk.toString("utf8");
    let newlineIndex;
    while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, newlineIndex);
      buffer = buffer.slice(newlineIndex + 1);
      const answer = processLine(line);
      const ok = process.stdout.write(answer + "\n");
      if (!ok) {
        await new Promise((resolve) => process.stdout.once("drain", resolve));
      }
    }
  }
  if (buffer.length > 0) {
    const answer = processLine(buffer);
    const ok = process.stdout.write(answer + "\n");
    if (!ok) {
      await new Promise((resolve) => process.stdout.once("drain", resolve));
    }
  }
}

await main();
