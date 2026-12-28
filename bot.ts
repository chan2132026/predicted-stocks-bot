// Live paper-trading bot for predicted.gg (no real money).
// Strategy: MPPM(gamma=10) heavily penalises variance, so keep ~70% cash and
// spread ~30% across diversified ETFs in two tranches (12 fills total).
// Env: CT_API_KEY (agent key, never committed), COMMIT8 (submitted commit prefix)
// DRY_RUN=1 prints the planned orders without calling the API at all
// (equity then comes from DRY_EQUITY, default 100000), so the plan can be
// checked offline with no key and no risk of placing an order.
const API = "https://api.predicted.gg";
const DRY_RUN = process.env.DRY_RUN === "1";
const KEY = process.env.CT_API_KEY ?? "";
const COMMIT8 = process.env.COMMIT8 ?? (DRY_RUN ? "dryrun00" : "");
if (!DRY_RUN && (!KEY || !COMMIT8)) {
  throw new Error("CT_API_KEY and COMMIT8 required (or set DRY_RUN=1)");
}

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

// Idempotency: fetch existing orders once and collect their
// client_order_ids, so re-running a tranche skips orders already placed
// instead of doubling the position. Tolerates the list being a bare
// array or wrapped in {orders}/{data}, and ids nested under .order.
async function existingClientOrderIds(): Promise<Set<string>> {
  const body = await api("/v1/orders");
  const list: any[] = Array.isArray(body) ? body : body.orders ?? body.data ?? [];
  const ids = new Set<string>();
  for (const o of list) {
    const id = o?.client_order_id ?? o?.order?.client_order_id;
    if (typeof id === "string" && id) ids.add(id);
  }
  return ids;
}

// Place one tranche: half of each target weight as notional market orders.
// Safe to re-run: orders whose client_order_id already exists are skipped.
// With DRY_RUN=1 nothing is sent; the plan is printed using DRY_EQUITY.
export async function tranche(n: 1 | 2) {
  if (n !== 1 && n !== 2) throw new Error(`tranche must be 1 or 2, got ${n}`);
  const equity = DRY_RUN
    ? Number(process.env.DRY_EQUITY ?? "100000")
    : Number((await api("/v1/account")).equity);
  if (!Number.isFinite(equity) || equity <= 0) {
    throw new Error(`invalid equity: ${equity}`);
  }
  const existing = DRY_RUN ? new Set<string>() : await existingClientOrderIds();
  console.log(
    `${DRY_RUN ? "[dry-run] " : ""}tranche ${n}: equity=${equity}, ` +
    `${existing.size} existing order(s) on account`,
  );
  let i = (n - 1) * 5;
  for (const [symbol, w] of Object.entries(TARGETS)) {
    i++;
    const clientOrderId = `mf1.${COMMIT8}.${i}`;
    const notional = Math.floor(equity * w * 0.5);
    if (!Number.isFinite(notional) || notional <= 0) {
      throw new Error(`invalid notional for ${symbol}: ${notional}`);
    }
    if (existing.has(clientOrderId)) {
      console.log(`skip ${symbol} ${clientOrderId}: already exists`);
      continue;
    }
    if (DRY_RUN) {
      console.log(`[dry-run] would buy ${symbol} notional=${notional} id=${clientOrderId}`);
      continue;
    }
    const res = await api("/v1/orders", {
      method: "POST",
      body: JSON.stringify({
        client_order_id: clientOrderId,
        symbol, asset_class: "stock", side: "buy", type: "market",
        time_in_force: "day", notional: String(notional),
      }),
    });
    const o = res.order ?? res;
    console.log(
      `${symbol} notional=${notional} id=${o.id ?? "ok"} ` +
      `status=${o.status ?? "?"} filled_qty=${o.filled_qty ?? "?"} ` +
      `filled_avg_price=${o.filled_avg_price ?? "?"}`,
    );
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const n = Number(process.argv[2] ?? "1") as 1 | 2;
  tranche(n).catch((e) => { console.error(e); process.exit(1); });
}
