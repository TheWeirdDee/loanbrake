# Architecture

## Pieces

| Piece | Where | Role |
|---|---|---|
| Loan wallet | any EOA | Holds the Aave loan. Gives Loanbrake nothing. |
| Rescue wallet | Altana smart account | Holds spare USD₮. Its admin key approves `LoanbrakeRepayer` and sets the rule, then grants the session key. |
| Session key | secp256k1 | Signs rescues only. Call permission `repay(address,uint256)` on the repayer, USD₮ spend cap per day, expiry. |
| `LoanbrakeRepayer` | `contracts/src` | Pins the borrower, re-checks the health factor onchain, bounds the amount. No owner, no upgrade, no custody between calls. |
| Agent wallet | EOA | Deployed the contract and owns ERC-8004 agent #10333. |
| Scripts | `scripts/` | Create the wallet, set the rule, grant, rescue, revoke, verify tags. |
| Web | `apps/web` | Landing, loan check and setup screens. |

## Rescue path

```
session key ── signs intent ──> Altana relay ──> Orchestrator ──> rescue wallet
rescue wallet ── repay(USDT, amount) ──> LoanbrakeRepayer
LoanbrakeRepayer ── getUserAccountData(borrower) ──> Aave Pool   (refuse if HF >= line)
LoanbrakeRepayer ── transferFrom(wallet) + Pool.repay(USDT, amount, 2, borrower)
LoanbrakeRepayer ── getUserAccountData(borrower)                 (refuse if HF did not rise)
                 ── emit Repaid(wallet, borrower, asset, repaid, hfBefore, hfAfter)
```

## Amount bound

```
needed     = ceil( ceil(D * (target - H) / target) * 10^dec / price )
maxAllowed = min( maxPerRepay, needed + needed/100 + 1 )
```

`D` is total debt in base units (8 decimals), `H` is the health factor (18 decimals) and `price` is the Aave oracle price of the debt token. `H * D` stays constant when debt is repaid, so this uses the returned health factor and never `C * LT`, which has lost precision.

## Network config

The stock Altana `CELO` network also provisions on Ethereum (`provisionAlso: [ETHEREUM]`), which failed with altana-sdk #186. Loanbrake uses `{ ...CELO, provisionAlso: [] }`. Wallets created this way exist only on Celo.
