"use client";

import Link from "next/link";
import { useState } from "react";
import { Notice } from "@/components/ui";
import { copy, fill } from "@/lib/copy";

/* ---------- Dashboard (/me) ---------- */

export type ProtectionState = keyof typeof copy.dashboard.states;

export type DashboardState =
  | { kind: "signedOut" }
  | { kind: "empty" }
  | { kind: "protection"; state: ProtectionState; data: ProtectionData }
  | { kind: "stopConfirm"; data: ProtectionData }
  | { kind: "stopping"; data: ProtectionData }
  | { kind: "stopped"; data: ProtectionData; txLink: string }
  | { kind: "stopFailed"; data: ProtectionData; reason: string };

export type ProtectionData = {
  hf: string;
  line: string;
  balance: string;
  asset: string;
  used: string;
  cap: string;
  keyEnds: string;
  seconds: number;
};

export function DashboardView({ state }: { state: DashboardState }) {
  const c = copy.dashboard;
  const [confirming, setConfirming] = useState(false);

  if (state.kind === "signedOut") {
    return (
      <>
        <h1>Your protections</h1>
        <p>Sign in with your rescue wallet passkey to see them.</p>
        <div className="actions">
          <button type="button" disabled>Sign in</button>
        </div>
      </>
    );
  }
  if (state.kind === "empty") {
    return (
      <>
        <h1>Your protections</h1>
        <p>{c.empty}</p>
        <Link className="btn" href="/">{copy.landing.primaryButton}</Link>
      </>
    );
  }

  const d = state.data;
  const label =
    state.kind === "protection"
      ? c.states[state.state]
      : state.kind === "stopped"
        ? c.states.stopped
        : c.states.watching;
  const showConfirm = state.kind === "stopConfirm" || confirming;

  return (
    <>
      <h1>Your protections</h1>
      <p>
        <strong>{label}</strong>
      </p>

      <dl className="cards">
        <div><dt>{c.cards.healthFactor}</dt><dd>{d.hf} / {d.line}</dd></div>
        <div><dt>{c.cards.balance}</dt><dd>{d.balance} {d.asset}</dd></div>
        <div><dt>{fill(c.cards.usedToday, { cap: `${d.cap} ${d.asset}` })}</dt><dd>{d.used} {d.asset}</dd></div>
        <div><dt>{fill(c.cards.keyEnds, { date: "" }).trim()}</dt><dd>{d.keyEnds}</dd></div>
        <div><dt>{fill(c.cards.lastCheck, { seconds: d.seconds })}</dt><dd>{d.seconds}s</dd></div>
      </dl>

      {state.kind === "stopping" ? <p role="status">{c.stopping}</p> : null}
      {state.kind === "stopped" ? <Notice tone="ok">{fill(c.stopped, { link: state.txLink })}</Notice> : null}
      {state.kind === "stopFailed" ? <Notice tone="bad">{fill(c.stopFailed, { reason: state.reason })}</Notice> : null}

      {showConfirm ? (
        <div role="alertdialog" aria-labelledby="stop-q" className="notice warn">
          <p id="stop-q">{c.stopConfirm}</p>
          <div className="actions">
            <button type="button">{c.stopYes}</button>
            <button type="button" className="secondary" onClick={() => setConfirming(false)}>{c.stopKeep}</button>
          </div>
        </div>
      ) : (
        <div className="actions">
          <button type="button" onClick={() => setConfirming(true)}>{c.buttons.stop}</button>
          <Link className="btn secondary" href="/">{c.buttons.addMoney}</Link>
          <button type="button" className="secondary">{c.buttons.changeRule}</button>
          <button type="button" className="secondary">{c.buttons.renew}</button>
          <Link className="btn secondary" href="/me/withdraw">{c.buttons.withdraw}</Link>
          <button type="button" className="secondary">{c.buttons.connectTelegram}</button>
        </div>
      )}
    </>
  );
}

/* ---------- Withdraw (/me/withdraw) ---------- */

export type WithdrawState =
  | { kind: "amount" }
  | { kind: "reserveWarning" }
  | { kind: "signing" }
  | { kind: "done" }
  | { kind: "failed"; reason: string };

export function WithdrawView({
  state,
  amount,
  asset,
  loanAddress,
  reserve,
}: {
  state: WithdrawState;
  amount: string;
  asset: string;
  loanAddress: string;
  reserve: string;
}) {
  const c = copy.dashboard;
  return (
    <>
      <h1>{c.buttons.withdraw}</h1>
      <p>{fill(c.withdraw, { amount, asset, loanAddress })}</p>
      {state.kind === "reserveWarning" ? <Notice tone="warn">{fill(c.withdrawReserve, { reserve, asset })}</Notice> : null}
      {state.kind === "signing" ? <p role="status">Waiting for your passkey...</p> : null}
      {state.kind === "done" ? <Notice tone="ok">Sent.</Notice> : null}
      {state.kind === "failed" ? <Notice tone="bad">{state.reason}</Notice> : null}
      <div className="actions">
        <button type="button" disabled={state.kind === "signing"}>{c.buttons.withdraw}</button>
      </div>
    </>
  );
}

/* ---------- Receipt (/r/{rescueId}) ---------- */

export type ReceiptState = "pending" | "confirmed" | "refused" | "failed" | "notFound";

export function ReceiptView({ state }: { state: ReceiptState }) {
  const c = copy.alerts;
  return (
    <>
      <h1>Repayment receipt</h1>
      {state === "pending" ? <Notice>{c.notConfirmed}</Notice> : null}
      {state === "confirmed" ? <Notice tone="ok">Repayment confirmed on Celo.</Notice> : null}
      {state === "refused" ? <Notice tone="warn">The contract refused this repayment. Nothing was taken.</Notice> : null}
      {state === "failed" ? <Notice tone="bad">The repayment did not go through. Nothing was taken.</Notice> : null}
      {state === "notFound" ? <Notice>No repayment with this ID.</Notice> : null}
    </>
  );
}
