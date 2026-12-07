"use client";

import { useState } from "react";
import { Field, Notice } from "@/components/ui";
import { copy, fill } from "@/lib/copy";
import { hasAttributionTag } from "@/lib/attribution";

/* ---------- Rescue wallet (/protect/{address}/wallet) ---------- */

export type WalletState =
  | "idle"
  | "unsupported"
  | "prompting"
  | "cancelled"
  | "creating"
  | "savingDetails"
  | "saved"
  | "relayDown"
  | "recoverExisting";

export function WalletView({ state, rescueAddress }: { state: WalletState; rescueAddress?: string }) {
  const c = copy.wallet;
  return (
    <>
      <h1>{c.heading}</h1>
      <p>{c.body}</p>
      {state === "unsupported" ? <Notice tone="warn">{c.unsupported}</Notice> : null}
      {state === "prompting" || state === "creating" || state === "savingDetails" ? (
        <p role="status">{c.waiting}</p>
      ) : null}
      {state === "cancelled" ? <Notice>{c.cancelled}</Notice> : null}
      {state === "relayDown" ? <Notice tone="bad">{c.relayDown}</Notice> : null}
      {state === "creating" || state === "savingDetails" || state === "saved" ? (
        <Notice tone="warn">{fill(c.success, { address: rescueAddress ?? "0x…" })}</Notice>
      ) : null}
      {state === "saved" ? <Notice tone="ok">{c.saved}</Notice> : null}
      <div className="actions">
        {/* Wired to the Altana SDK only after the 6pm WAT go or no-go (PRD 2.3). */}
        <button type="button" disabled={state === "unsupported" || state === "prompting" || state === "creating" || state === "savingDetails"}>
          {c.button}
        </button>
      </div>
    </>
  );
}

/* ---------- Loan ownership (/protect/{address}/verify) ---------- */

export type VerifyState =
  | { kind: "noWalletFound" }
  | { kind: "wrongNetwork" }
  | { kind: "ready" }
  | { kind: "signing" }
  | { kind: "rejected" }
  | { kind: "mismatch"; signer: string; loanAddress: string }
  | { kind: "verified" };

export function VerifyView({ state }: { state: VerifyState }) {
  const c = copy.verify;
  return (
    <>
      <h1>{c.heading}</h1>
      <p>{c.body}</p>
      {state.kind === "mismatch" ? (
        <Notice tone="bad">{fill(c.mismatch, { signer: state.signer, loanAddress: state.loanAddress })}</Notice>
      ) : null}
      {state.kind === "wrongNetwork" ? <Notice tone="warn">Switch to Celo</Notice> : null}
      {state.kind === "noWalletFound" ? <Notice tone="warn">No wallet found in this browser.</Notice> : null}
      {state.kind === "rejected" ? <Notice>You rejected the signature request. Nothing changed.</Notice> : null}
      {state.kind === "verified" ? <Notice tone="ok">Verified.</Notice> : null}
      {state.kind === "signing" ? <p role="status">Waiting for your wallet...</p> : null}
      <div className="actions">
        <button type="button" disabled={state.kind === "signing" || state.kind === "noWalletFound" || state.kind === "wrongNetwork"}>
          {c.button}
        </button>
      </div>
    </>
  );
}

/* ---------- Fund (/protect/{address}/fund) ---------- */

export type FundState =
  | { kind: "needsToken" }
  | { kind: "needsCelo"; missing: string }
  | { kind: "sending" }
  | { kind: "confirming" }
  | { kind: "enough"; balance: string; celo: string }
  | { kind: "walletRejected" }
  | { kind: "insufficientInLoanWallet" };

export type FundData = { asset: string; amount: string; celoQuote: string; usd: string };

export function FundView({ state, data }: { state: FundState; data: FundData }) {
  const c = copy.fund;
  const tagMissing = !hasAttributionTag();
  const busy = state.kind === "sending" || state.kind === "confirming";
  return (
    <>
      <h1>{c.heading}</h1>
      <ul>
        <li>{fill(c.assetRow, { asset: data.asset, amount: data.amount })}</li>
        <li>{fill(c.celoRow, { celoQuote: data.celoQuote, usd: data.usd })}</li>
      </ul>
      <p>{c.explainer}</p>
      {state.kind === "needsCelo" ? <Notice tone="warn">{fill(c.short, { missing: state.missing })}</Notice> : null}
      {busy ? <p role="status">{c.pending}</p> : null}
      {state.kind === "enough" ? (
        <Notice tone="ok">{fill(c.done, { balance: state.balance, asset: data.asset, celo: state.celo })}</Notice>
      ) : null}
      {state.kind === "walletRejected" ? <Notice>Your wallet rejected the transfer. Nothing was sent.</Notice> : null}
      {state.kind === "insufficientInLoanWallet" ? (
        <Notice tone="warn">Your loan wallet does not hold enough to send this.</Notice>
      ) : null}
      {/* PRD 15.4: funding transfers are tagged from the web app. No tag, no send. */}
      {tagMissing ? (
        <Notice tone="warn">
          Sending is switched off: the Loops House attribution tag is not set (NEXT_PUBLIC_LOOPS_CODE).
        </Notice>
      ) : null}
      <div className="actions">
        <button type="button" disabled={busy || tagMissing}>
          {fill(c.sendAsset, { asset: data.asset })}
        </button>
        <button type="button" className="secondary" disabled={busy || tagMissing}>
          {c.sendCelo}
        </button>
      </div>
    </>
  );
}

/* ---------- Rule and grant (/protect/{address}/rule) ---------- */

export type RuleStep =
  | "editing"
  | "signing1"
  | "confirming1"
  | "signing2"
  | "confirming2"
  | "verifying"
  | "mismatch"
  | "watching"
  | "failed";

export type RuleContext = {
  asset: string;
  hf: string;
  dropToLine: string;
  firstRepay: string;
  /** Section 9.7 "Line above current health factor". Present only when the line is above hf. */
  lineAbove?: { line: string; amount: string };
  /** Section 9.7 "Not enough money". */
  notEnough?: { balance: string; reachable: string; target: string };
  expiryDate: string;
  failedReason?: string;
};

export function RuleView({ step, ctx }: { step: RuleStep; ctx: RuleContext }) {
  const c = copy.rule;
  const [line, setLine] = useState(String(c.defaults.line.toFixed(2)));
  const [target, setTarget] = useState(String(c.defaults.target.toFixed(2)));
  const [perRepayment, setPerRepayment] = useState("");
  const [perDay, setPerDay] = useState("");
  const [days, setDays] = useState<string>(String(c.expiryDays[0]));
  const [wants, setWants] = useState(false);

  const lineNum = Number(line);
  const targetNum = Number(target);
  const lineError =
    !Number.isFinite(lineNum) || lineNum < c.lineRange.min || lineNum > c.lineRange.max
      ? `${c.fields.line}: ${c.lineRange.min.toFixed(2)} to ${c.lineRange.max.toFixed(2)}.`
      : null;
  const targetError =
    Number.isFinite(targetNum) && Number.isFinite(lineNum) && targetNum <= lineNum
      ? `${c.fields.target} must be higher than ${c.fields.line.toLowerCase()}.`
      : null;

  const busy = step !== "editing" && step !== "failed";
  const needsConsent = Boolean(ctx.lineAbove) && !wants;
  const vars = { asset: ctx.asset, cap: perDay || "…", line, target, expiry: ctx.expiryDate };

  return (
    <>
      <h1>{c.heading}</h1>

      <Field id="rule-line" label={c.fields.line}>
        <input id="rule-line" type="number" step="0.01" min={c.lineRange.min} max={c.lineRange.max}
          value={line} onChange={(e) => setLine(e.target.value)} aria-invalid={Boolean(lineError)}
          aria-describedby={lineError ? "rule-line-error" : undefined} disabled={busy} />
      </Field>
      {lineError ? <div id="rule-line-error"><Notice tone="bad">{lineError}</Notice></div> : null}

      <Field id="rule-target" label={c.fields.target}>
        <input id="rule-target" type="number" step="0.01" value={target}
          onChange={(e) => setTarget(e.target.value)} aria-invalid={Boolean(targetError)}
          aria-describedby={targetError ? "rule-target-error" : undefined} disabled={busy} />
      </Field>
      {targetError ? <div id="rule-target-error"><Notice tone="bad">{targetError}</Notice></div> : null}

      <Field id="rule-per-repayment" label={`${c.fields.perRepayment} (${ctx.asset})`}>
        <input id="rule-per-repayment" type="text" inputMode="decimal" value={perRepayment}
          onChange={(e) => setPerRepayment(e.target.value)} disabled={busy} />
      </Field>

      <Field id="rule-per-day" label={`${c.fields.perDay} (${ctx.asset})`} help={c.fields.perDayHelp}>
        <input id="rule-per-day" type="text" inputMode="decimal" value={perDay}
          onChange={(e) => setPerDay(e.target.value)} aria-describedby="rule-per-day-help" disabled={busy} />
      </Field>

      <Field id="rule-expiry" label={c.fields.expiry}>
        <select id="rule-expiry" value={days} onChange={(e) => setDays(e.target.value)} disabled={busy}>
          {c.expiryDays.map((d) => (
            <option key={d} value={d}>{d} days</option>
          ))}
        </select>
      </Field>

      <p>{fill(c.preview, { hf: ctx.hf, asset: ctx.asset, dropToLine: ctx.dropToLine, firstRepay: ctx.firstRepay })}</p>

      {ctx.lineAbove ? (
        <Notice tone="warn">
          {fill(c.lineAboveHf, { line: ctx.lineAbove.line, hf: ctx.hf, amount: ctx.lineAbove.amount, asset: ctx.asset })}
          <br />
          <label>
            <input type="checkbox" checked={wants} onChange={(e) => setWants(e.target.checked)} /> {c.lineAboveHfCheckbox}
          </label>
        </Notice>
      ) : null}
      {Number.isFinite(lineNum) && lineNum < 1.1 ? <Notice tone="warn">{c.lineCloseToOne}</Notice> : null}
      {ctx.notEnough ? <Notice tone="warn">{fill(c.notEnoughMoney, { ...ctx.notEnough, asset: ctx.asset })}</Notice> : null}

      <ul>
        {c.summary.map((s) => (
          <li key={s}>{fill(s, vars)}</li>
        ))}
      </ul>

      {step === "signing1" || step === "confirming1" ? <p role="status">{c.progress.saving}</p> : null}
      {step === "signing2" || step === "confirming2" ? <p role="status">{c.progress.granting}</p> : null}
      {step === "verifying" ? <p role="status">{c.progress.checking}</p> : null}
      {step === "watching" ? <Notice tone="ok">{fill(c.success, { hf: ctx.hf, line })}</Notice> : null}
      {step === "mismatch" ? <Notice tone="bad">{c.mismatch}</Notice> : null}
      {step === "failed" ? (
        <Notice tone="bad">{fill(c.errors.refused, { sdkSentence: ctx.failedReason ?? "unknown reason" })}</Notice>
      ) : null}

      <div className="actions">
        <button type="button" disabled={busy || Boolean(lineError) || Boolean(targetError) || needsConsent}>
          {c.setRule}
        </button>
        <button type="button" className="secondary" disabled>
          {c.allow}
        </button>
      </div>
    </>
  );
}
