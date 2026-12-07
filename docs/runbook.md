# Runbook

## Stop an agent

Revoke its session key with the rescue wallet's admin key:

```
cd scripts && node live.mjs revoke
```

It doesn't depend on any Loanbrake server.

## Grant a new key

Re-granting the same key never removes permissions, so always grant a fresh one:

```
node live.mjs grant
```

The first grant on a wallet registers two keys in the Altana KeyStore at about USD 0.50 each, paid in CELO. Fund about 22 CELO at current prices. The fee is read from `getRegistrationFeeInWei()` on `0x47bA5fc2A5b0CcB24BA3fAC9D4B59400eE9fd1D6`.

## Change line, target or per-repay maximum

```
node live.mjs rule <lineWad> <targetWad> <maxPerRepayBaseUnits>
```

## Check attribution

```
node verify-tags.mjs <txHash> [...]
```

Every counted transaction must return `celo_88d4579099a8`. Grant and revoke are not tagged by Altana SDK 1.2.0.

## RPC

Forno times out under load. Retry on `https://celo-rpc.publicnode.com` and check the nonce before resending.
