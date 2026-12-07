# Loanbrake

Loanbrake repays part of your Aave V3 loan on Celo when its health factor falls to a line you set.
The money comes from a separate Altana wallet you own. An agent can spend from it only through one
contract function, up to a daily limit, until an expiry, and you can revoke it in one transaction.
Your loan and collateral stay in your own wallet, which gives Loanbrake no approval at all.

## Implementation status

The description above is the intended product. This repository currently contains the Next.js frontend scaffold and the screens and states from the product specification. Live loan reads, Altana wallet creation, session grants, the repayment contract and watcher are not connected. The live Altana feasibility gate has not passed. No production deployment or verified repayments are available.

## Development

Requires Node.js 22 or newer and pnpm. Run `pnpm install`, then `pnpm dev`.
Use `pnpm typecheck` and `pnpm build` to validate the frontend. `/dev/states` previews product states using illustrative fixtures; it is not financial activity.

## Transaction attribution

Obtain the entry's real `celo_...` tag by enrolling on Loops House. Set `NEXT_PUBLIC_LOOPS_CODE` in `apps/web/.env.local` before building. Never invent a tag. `apps/web/lib/attribution.ts` refuses to create a sending wallet client without a valid configured tag. Every future transaction path must use attribution, including server and relay paths.

Private planning files and credentials are excluded from version control. This is new, unaudited software. Automated repayments cannot guarantee protection from liquidation.
