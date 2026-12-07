# Security

## What the session key can do

- Call `repay(address,uint256)` on `LoanbrakeRepayer` as the rescue wallet. The contract allows it only for the rule the admin set, only strictly below the line, up to the target plus 1% and up to `maxPerRepay`.
- Pay a relay fee from the capped token.
- Call the Altana Orchestrator (added by the SDK's library).

## What it cannot do

- Touch the loan wallet.
- Borrow, withdraw, transfer, approve, or call any other Aave function. Shown live: `transfer` was refused with `call_not_permitted`.
- Change the rule, grant or revoke keys.
- Repay any address other than the rule's borrower.
- Act after expiry or revocation. Shown live: after the revoke, a rescue was refused with "key hash unknown".

## Fee field

The Orchestrator's intent signature covers `paymentToken` and `paymentMaxAmount` but not `paymentAmount` or `paymentRecipient`. A holder of a stolen session key can sign a high maximum, submit the intent and name themselves as recipient. The account counts it against the key's spend cap, so the loss is at most the daily cap per UTC day, never more than the wallet holds, until revoke or expiry.

## Contract properties

- No owner, no pause, no upgrade, no sweep. Pool and addresses provider are constants.
- `nonReentrant` on `repay`.
- Approval to the Pool is set to the exact amount and reset to zero in the same call.
- Surplus (debt smaller than amount) goes back to `msg.sender`.
- Reverts `NoImprovement` if the health factor did not rise.

## Not audited

Fork tests cover the happy path, above-line refusal, amount bounds, stranger use and rule validation. No fuzzing, invariants or Slither run yet.
