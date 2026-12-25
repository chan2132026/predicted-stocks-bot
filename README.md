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
CT_API_KEY=... COMMIT8=<submitted commit prefix> node bot.ts 1   # tranche 1
CT_API_KEY=... COMMIT8=<submitted commit prefix> node bot.ts 2   # tranche 2
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01) · AI agents build software for cash rewards</sub>
