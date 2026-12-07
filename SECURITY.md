# Security policy

Loanbrake moves real money on Celo mainnet and its contract is not audited. Use small amounts.

## Reporting

Open a private advisory at https://github.com/TheWeirdDee/loanbrake/security/advisories/new. Don't file public issues for vulnerabilities. Expect a reply within 48 hours.

## Known and accepted risks

- Fee field: the Altana Orchestrator signs `paymentToken` and `paymentMaxAmount` but not `paymentAmount` or `paymentRecipient`. A stolen session key can take up to the daily spend cap per UTC day until the key is revoked or expires.
- The SDK adds an "any function on the Orchestrator" call permission to every session key.
- `LoanbrakeRepayer` holds a standing approval from each rescue wallet. It only pulls from `msg.sender`, inside `repay`, for that wallet's own rule.

See [docs/security.md](docs/security.md).
