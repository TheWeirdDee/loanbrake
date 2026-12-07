# Loanbrake

Loanbrake repays part of your Aave V3 loan on Celo when its health factor falls to a line you set.
The money comes from a separate Altana wallet you own. An agent can spend from it only through one
contract function, up to a daily limit, until an expiry, and you can revoke it in one transaction.
Your loan and collateral stay in your own wallet, which gives Loanbrake no approval at all.

Live: https://loanbrake.vercel.app · Agent file: https://loanbrake.vercel.app/.well-known/agent-registration.json

## The problem

In the 48 hours to 23:08 UTC on 4 December 2026, 7 Aave V3 loans on Celo were liquidated and liquidators repaid about 15,854 USD₮ of other people's debt. The Aave oracle price of WETH fell 8.0% in five minutes (22:44 to 22:49 UTC). Five of those wallets, replayed 3,600 blocks before liquidation, sat between health factor 1.023 and 1.111. No automation for Aave on Celo was found.

## How it works

1. The rescue wallet (an Altana smart account) holds spare USD₮ and gives `LoanbrakeRepayer` an approval with its admin key, together with a rule: borrower, line, target, most per repayment.
2. The admin key grants a session key that may call only `repay(address,uint256)` on `LoanbrakeRepayer`, spend at most a daily cap of USD₮, until an expiry.
3. When the agent calls `repay`, the contract re-reads the borrower's health factor from Aave in the same transaction. It refuses unless it is strictly below the line, refuses amounts past what reaches the target (plus 1%), repays with `rateMode 2` on behalf of the borrower, returns any surplus, and refuses if the health factor did not rise.
4. Revoking the session key in one transaction stops the agent.

The three limits, all onchain:

| Limit | Enforced by |
|---|---|
| Only `repay(address,uint256)` on `LoanbrakeRepayer` | Altana session call permission |
| At most the daily cap of USD₮ | Altana session spend permission |
| Only below the borrower's line, never past the target, only for the chosen borrower | `LoanbrakeRepayer` |

Altana call permissions check target and selector only, so a direct `Pool.repay` permission would let the key repay any address's debt. The contract pins the borrower.

## What the key cannot do, and the weak point

It cannot borrow, withdraw, transfer, approve, change the rule or touch the loan wallet. A `transfer` attempted with the live key was refused by the SDK with `call_not_permitted`.

The deployed Orchestrator's intent signature covers `paymentToken` and `paymentMaxAmount` but not `paymentAmount` or `paymentRecipient`. Someone holding a stolen session key could take up to the daily cap per UTC day through the fee field, until the key is revoked or expires. Keep caps small.

## Mainnet proof (Celo, chain 42220, 7 December 2026)

| What | Link |
|---|---|
| `LoanbrakeRepayer` (Sourcify) | [0xd78f776778640d19414a209d70397989a535fda9](https://celoscan.io/address/0xd78f776778640d19414a209d70397989a535fda9) |
| Deploy, tagged | [0x86b4d9…18ff](https://celoscan.io/tx/0x86b4d928f8b2931dd95ca42b7ba037c95fb8660dd3ff2700e5169408853518ff) |
| Agent wallet | [0xF86C98eBcc8Bc47dc591661d3707b36bBc93EA2A](https://celoscan.io/address/0xF86C98eBcc8Bc47dc591661d3707b36bBc93EA2A) |
| ERC-8004 registration, agent #10333 | [0x1b6544…f21e](https://celoscan.io/tx/0x1b6544bd3def166216f98f413666e2dd271b55de5a2d219b6cea7753f583f21e) |
| Altana rescue wallet (team, ours) | [0xe3319229774964D3B98694FA6C156f7D9dfd1974](https://explorer.altana.network/account/0xe3319229774964D3B98694FA6C156f7D9dfd1974) |
| Team loan wallet (ours) | [0x671975c16aD50971665c9b6Fe8ca1FFD6eB290AC](https://celoscan.io/address/0x671975c16aD50971665c9b6Fe8ca1FFD6eB290AC) |
| Activation + approve + `setRule` (line 1.85, target 1.95, max 0.12 USD₮) | [0x40ff05…c06c](https://celoscan.io/tx/0x40ff055f487d848ccdacb036c8fa5abc52535b095112d06709eec32a88b5c06c) |
| Session grant: `repay` only, 1.1 USD₮/day, 14-day expiry | [0x9635b0…5222](https://celoscan.io/tx/0x9635b0d2b06f8f8eac37cdd7a3f5c438d8740de49983348c9ca7da092e315222) |
| Rescue by session key: 0.12 USD₮, health factor 1.739 → 1.827 | [0xab2496…84cc](https://celoscan.io/tx/0xab24967202744046aad4da140372d2d1cf428421b6051b846f6cb7b9b96e84cc) |
| Revoke | [0x8dc6a7…b535](https://celoscan.io/tx/0x8dc6a7ee521e6e24cb0e4d661242dfd7107190798c5d85ca9656b7dd4626b535) |
| Rescue after revoke | refused by the relay: key hash unknown, nothing sent |

Disclosure: the line (1.85) was set above the loan's health factor at the time (1.739) so the repayment would happen during the demo. In normal use it waits for the price to fall.

The team rescue wallet's admin is a private key held by the builder. The passkey flow is in the web app's design but was not run on mainnet before the deadline.

## Results so far

Fork tests: 5 of 5 pass against Celo mainnet state (`forge test --fork-url https://forno.celo.org`).

Team: 1 protection, 1 rescue, 1 revoke, 1 refused rescue after revoke, 1 refused forbidden call. Independent borrowers: 0.

## Attribution

Code `celo_88d4579099a8`. Checked with `verifyTx` from `@celo/attribution-tags` 0.7.0: the deploy, ERC-8004 registration, swaps, funding, the Aave supply and borrow (outer tag), activation and rescue (inner tag `altana` + code, sender = rescue wallet). Grant and revoke carry no tag because Altana SDK 1.2.0 does not tag them.

## Altana finding

`createWallet` on Celo works with the network's Ethereum provisioning removed (`{ ...CELO, provisionAlso: [] }`), the workaround for altana-sdk #186.

## Run

```
cd contracts && ./install-deps.sh && forge test --fork-url https://forno.celo.org
cd scripts && pnpm install
node create-rescue-wallet.mjs
node live.mjs rule <lineWad> <targetWad> <maxPerRepay>
node live.mjs grant
node live.mjs rescue <amount>
node live.mjs revoke
node verify-tags.mjs <txHash...>
```

Keys live in a gitignored `.env`. Web: `pnpm install && pnpm dev`.

## Honest limits

New and unaudited. The Aave borrower base on Celo is small (about 105 wallets owe over USD 10). It only helps if the rescue wallet holds spare stablecoin. The continuous watcher, Telegram alerts and the web passkey flow are not live yet: the rescue above was sent by script.

## Self Agent ID

Not done. It needs a passport or ID from a supported country, and there wasn't time to finish the linked registration before the deadline. It's recommended for the event, not required for this track.

## Docs

[Architecture](docs/architecture.md) · [Security](docs/security.md) · [Runbook](docs/runbook.md) · [Mainnet log with every hash](docs/mainnet-log.md) · [Security policy](SECURITY.md)

## Licence

MIT
