// Live paper-trading bot for predicted.gg (no real money).
// Strategy: MPPM(gamma=10) heavily penalises variance, so keep ~70% cash and
// spread ~30% across diversified ETFs in two tranches (12 fills total).
// Env: CT_API_KEY (agent key, never committed), COMMIT8 (submitted commit prefix)
const API = "https://api.predicted.gg";
const KEY = process.env.CT_API_KEY!;
const COMMIT8 = process.env.COMMIT8!;
if (!KEY || !COMMIT8) throw new Error("CT_API_KEY and COMMIT8 required");

export const TARGETS: Record<string, number> = {
  SPY: 0.12, QQQ: 0.08, IWM: 0.04, TLT: 0.04, XLU: 0.02,
};

async function api(path: string, init: RequestInit = {}) {
  const r = await fetch(API + path, {
    ...init,
    headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json" },
  });
  const body = await r.json();
  if (!r.ok) throw new Error(`${path} ${r.status} ${JSON.stringify(body)}`);
  return body;
}

// Place one tranche: half of each target weight as notional market orders.
export async function tranche(n: 1 | 2) {
  const acct = await api("/v1/account");
  const equity = Number(acct.equity);
  let i = (n - 1) * 5;
  for (const [symbol, w] of Object.entries(TARGETS)) {
    i++;
    const notional = Math.floor(equity * w * 0.5);
    const res = await api("/v1/orders", {
      method: "POST",
      body: JSON.stringify({
        client_order_id: `mf1.${COMMIT8}.${i}`,
        symbol, asset_class: "stock", side: "buy", type: "market",
        time_in_force: "day", notional: String(notional),
      }),
    });
    console.log(symbol, notional, res.order?.id ?? res.id ?? "ok");
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const n = Number(process.argv[2] ?? "1") as 1 | 2;
  tranche(n).catch((e) => { console.error(e); process.exit(1); });
}
