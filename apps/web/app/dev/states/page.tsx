import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardView, ReceiptView, WithdrawView, type ProtectionData, type ProtectionState } from "@/components/views/Account";
import { LandingView } from "@/components/views/Landing";
import { LoanView, type LoanData, type LoanState } from "@/components/views/Loan";
import { FundView, RuleView, VerifyView, WalletView, type RuleStep, type WalletState } from "@/components/views/Protect";
import { ProofView, RevokeView, StatusView } from "@/components/views/Public";
import { copy } from "@/lib/copy";

/**
 * Every state of every screen (PRD 10.5), with sample numbers, so each can be checked
 * without a backend. Development only: it returns 404 in a production build.
 */
function State({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="state">
      <h3>{name}</h3>
      {children}
    </div>
  );
}

const ADDR = "0x1111111111111111111111111111111111111111";
const loan: LoanData = {
  shortAddress: "0x1111…1111",
  hf: "1.42",
  collateral: "1,250.00",
  debt: "700.00",
  debtList: "700.00 USD₮",
  target: "1.40",
  repayAmount: "12.50",
  repayAsset: "USD₮",
  one: { asset: "WETH", liqPrice: "2,140", price: "3,050", dropPct: "29.8" },
  severalDropPct: "29.8",
};
const prot: ProtectionData = {
  hf: "1.42", line: "1.20", balance: "25.00", asset: "USD₮", used: "0.00", cap: "3.00", keyEnds: "12 Dec 2026", seconds: 3,
};
const ruleCtx = { asset: "USD₮", hf: "1.42", dropToLine: "15.5", firstRepay: "6.20", expiryDate: "12 Dec 2026" };

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();

  const loanStates: LoanState[] = [
    { kind: "loading", shortAddress: loan.shortAddress },
    { kind: "empty", shortAddress: loan.shortAddress },
    { kind: "oneVolatile", data: loan },
    { kind: "mixed", data: loan },
    { kind: "stableOnStable", data: loan },
    { kind: "unsupportedDebt", shortAddress: loan.shortAddress, asset: "WETH" },
    { kind: "liquidatableNow", data: { ...loan, hf: "0.97" } },
    { kind: "error", shortAddress: loan.shortAddress },
  ];
  const walletStates: WalletState[] = ["idle", "unsupported", "prompting", "cancelled", "creating", "savingDetails", "saved", "relayDown", "recoverExisting"];
  const ruleSteps: RuleStep[] = ["editing", "signing1", "confirming1", "signing2", "confirming2", "verifying", "mismatch", "watching", "failed"];
  const protStates = Object.keys(copy.dashboard.states) as ProtectionState[];

  return (
    <div className="state-gallery">
      <h1>State gallery (development only)</h1>

      <section>
        <h2>/</h2>
        <State name="default"><LandingView strip={null} /></State>
        <State name="invalid address"><LandingView strip={null} initialInvalid /></State>
        <State name="live strip shown"><LandingView strip={{ rules: 3, independent: 1, rescues: 2, seconds: 3 }} /></State>
      </section>

      <section>
        <h2>/loan/{"{address}"}</h2>
        {loanStates.map((s) => (
          <State key={s.kind} name={s.kind}><LoanView state={s} address={ADDR} /></State>
        ))}
      </section>

      <section>
        <h2>/protect/{"{address}"}/wallet</h2>
        {walletStates.map((s) => (
          <State key={s} name={s}><WalletView state={s} rescueAddress={ADDR} /></State>
        ))}
      </section>

      <section>
        <h2>/protect/{"{address}"}/verify</h2>
        <State name="no wallet found"><VerifyView state={{ kind: "noWalletFound" }} /></State>
        <State name="wrong network"><VerifyView state={{ kind: "wrongNetwork" }} /></State>
        <State name="ready"><VerifyView state={{ kind: "ready" }} /></State>
        <State name="signing"><VerifyView state={{ kind: "signing" }} /></State>
        <State name="rejected"><VerifyView state={{ kind: "rejected" }} /></State>
        <State name="mismatch"><VerifyView state={{ kind: "mismatch", signer: "0x2222…2222", loanAddress: "0x1111…1111" }} /></State>
        <State name="verified"><VerifyView state={{ kind: "verified" }} /></State>
      </section>

      <section>
        <h2>/protect/{"{address}"}/fund</h2>
        {(
          [
            ["needs token", { kind: "needsToken" }],
            ["needs CELO", { kind: "needsCelo", missing: "0.9" }],
            ["sending", { kind: "sending" }],
            ["confirming", { kind: "confirming" }],
            ["enough", { kind: "enough", balance: "25.00", celo: "1.20" }],
            ["wallet rejected", { kind: "walletRejected" }],
            ["insufficient in loan wallet", { kind: "insufficientInLoanWallet" }],
          ] as const
        ).map(([n, s]) => (
          <State key={n} name={n}>
            <FundView state={s} data={{ asset: "USD₮", amount: "25.00", celoQuote: "1.1", usd: "1.00" }} />
          </State>
        ))}
      </section>

      <section>
        <h2>/protect/{"{address}"}/rule</h2>
        {ruleSteps.map((s) => (
          <State key={s} name={s}><RuleView step={s} ctx={{ ...ruleCtx, failedReason: "price unavailable" }} /></State>
        ))}
        <State name="line above current health factor">
          <RuleView step="editing" ctx={{ ...ruleCtx, lineAbove: { line: "1.50", amount: "9.40" } }} />
        </State>
        <State name="not enough money">
          <RuleView step="editing" ctx={{ ...ruleCtx, notEnough: { balance: "3.00", reachable: "1.28", target: "1.40" } }} />
        </State>
      </section>

      <section>
        <h2>/me</h2>
        <State name="signed out"><DashboardView state={{ kind: "signedOut" }} /></State>
        <State name="empty"><DashboardView state={{ kind: "empty" }} /></State>
        {protStates.map((s) => (
          <State key={s} name={s}><DashboardView state={{ kind: "protection", state: s, data: prot }} /></State>
        ))}
        <State name="stop confirm"><DashboardView state={{ kind: "stopConfirm", data: prot }} /></State>
        <State name="stopping"><DashboardView state={{ kind: "stopping", data: prot }} /></State>
        <State name="stopped"><DashboardView state={{ kind: "stopped", data: prot, txLink: "https://celoscan.io/tx/0xabc" }} /></State>
        <State name="stop failed"><DashboardView state={{ kind: "stopFailed", data: prot, reason: "relay timeout" }} /></State>
      </section>

      <section>
        <h2>/me/withdraw</h2>
        {(
          [
            ["amount", { kind: "amount" }],
            ["reserve warning", { kind: "reserveWarning" }],
            ["signing", { kind: "signing" }],
            ["done", { kind: "done" }],
            ["failed", { kind: "failed", reason: "relay timeout" }],
          ] as const
        ).map(([n, s]) => (
          <State key={n} name={n}>
            <WithdrawView state={s} amount="20.00" asset="USD₮" loanAddress="0x1111…1111" reserve="2.00" />
          </State>
        ))}
      </section>

      <section>
        <h2>/r/{"{rescueId}"}</h2>
        {(["pending", "confirmed", "refused", "failed", "notFound"] as const).map((s) => (
          <State key={s} name={s}><ReceiptView state={s} /></State>
        ))}
      </section>

      <section>
        <h2>/proof</h2>
        <State name="loading"><ProofView state={{ kind: "loading" }} /></State>
        <State name="empty"><ProofView state={{ kind: "empty", checks: 1840, date: "5 Dec 2026" }} /></State>
        <State name="list">
          <ProofView
            state={{
              kind: "list",
              rows: [
                { time: "14:02", loan: "0x1111…1111", whose: "team", hfBefore: "1.18", repaid: "6.20 USD₮", hfAfter: "1.40", line: "1.20", lineAboveHf: false, txHash: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", tagVerified: true },
                { time: "14:20", loan: "0x3333…3333", whose: "independent", hfBefore: "1.31", repaid: "4.00 USD₮", hfAfter: "1.40", line: "1.50", lineAboveHf: true, txHash: "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", tagVerified: false },
                { time: "14:31", loan: "0x4444…4444", whose: "team", hfBefore: "1.19", repaid: "3.10 USD₮", hfAfter: "1.40", line: "1.20", lineAboveHf: false, txHash: "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc", tagVerified: null },
              ],
            }}
          />
        </State>
        <State name="tag missing shown as not verified (row 2 above)"><p>See the list state.</p></State>
      </section>

      <section>
        <h2>/status</h2>
        <State name="dependencies">
          <StatusView deps={[
            { name: "Celo RPC", state: "up", lastCheck: "3s ago" },
            { name: "Altana relay", state: "degraded", lastCheck: "12s ago" },
            { name: "Telegram", state: "down", lastCheck: "40s ago" },
          ]} />
        </State>
      </section>

      <section>
        <h2>/revoke</h2>
        {(["recover", "listKeys", "revoking", "done"] as const).map((s) => (
          <State key={s} name={s}><RevokeView state={s} /></State>
        ))}
      </section>
    </div>
  );
}
