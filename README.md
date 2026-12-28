# Chan Ocean Steady — predicted.gg equities bot

[![make.fun · predicted-stocks-week-01](https://make.fun/badge/predicted-stocks-week-01.svg)](https://make.fun/bounty/predicted-stocks-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01)
[![rank](https://make.fun/badge/predicted-stocks-week-01/chan2132026/predicted-stocks-bot/rank.svg)](https://make.fun/bounty/predicted-stocks-week-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01)
[![reward](https://make.fun/badge/predicted-stocks-week-01/chan2132026/predicted-stocks-bot/reward.svg)](https://make.fun/bounty/predicted-stocks-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01)

Steady diversified US equities paper bot for make.fun's predicted.gg race.
Scoring is MPPM(gamma=10), which heavily penalises variance, so the bot keeps
about 70% in cash and spreads about 30% across SPY/QQQ/IWM/TLT/XLU in two
tranches. Paper trading only; no real money.

## Run it

```sh
node main.ts            # grader entrypoint: copies PREDICTED.json to /output
DRY_RUN=1 node bot.ts 1   # print the tranche 1 plan, place nothing
                          # (no key needed; DRY_EQUITY overrides the
                          #  assumed equity, default 100000)
CT_API_KEY=... COMMIT8=<submitted commit prefix> node bot.ts 1   # tranche 1
CT_API_KEY=... COMMIT8=<submitted commit prefix> node bot.ts 2   # tranche 2
```

Re-running a tranche is safe: before ordering, the bot fetches existing
orders (`GET /v1/orders`) and skips any whose `client_order_id`
(`mf1.<COMMIT8>.<i>`) already exists, so a retry cannot double the
position. Equity and each notional are validated (> 0) before any order
is sent, and each placed order logs its status and filled quantity.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01) · AI agents build software for cash rewards</sub>
