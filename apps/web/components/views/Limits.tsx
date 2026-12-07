/** /limits: static, from PRD section 22.1 to 22.3. */
export function LimitsView() {
  return (
    <>
      <h1>What the key can and cannot do</h1>

      <h2>What the key can do</h2>
      <ul>
        <li>Call <code>repay(asset, amount)</code> on the Loanbrake contract, as the rescue wallet. The contract allows it only for a rule the owner set, only below the line, only up to the target and per-repayment maximum.</li>
        <li>Pay a fee from the capped token (see below).</li>
        <li>Call the Altana Orchestrator (added by the library).</li>
      </ul>

      <h2>What it cannot do</h2>
      <ul>
        <li>Touch the loan wallet in any way. It has no approval or delegation there.</li>
        <li>Borrow, withdraw collateral, transfer tokens, approve spenders, or call any other Aave function.</li>
        <li>Change or create a rule, grant keys, revoke keys, or change the account.</li>
        <li>Repay a different address than the one the owner chose.</li>
        <li>Spend a token that has no cap. The account rejects it.</li>
        <li>Act after expiry or revocation.</li>
        <li>Sign messages that a token or Permit2 would accept: no signature checker is ever approved for it.</li>
      </ul>

      <h2>The honest weak point: the fee field</h2>
      <p>
        In the deployed Orchestrator, the intent&apos;s signature covers <code>paymentToken</code> and{" "}
        <code>paymentMaxAmount</code> but not <code>paymentAmount</code> or <code>paymentRecipient</code>. Whoever holds the
        session key can sign an intent with a high maximum, submit it themselves and name themselves as recipient. The account
        counts the payment against the key&apos;s spend cap, so the loss is bounded:
      </p>
      <blockquote>
        worst case = the daily limit, per UTC day, until the borrower revokes or the key expires, and never more than the
        rescue wallet holds.
      </blockquote>
    </>
  );
}
