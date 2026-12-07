import { Notice } from "@/components/ui";
import { copy, fill } from "@/lib/copy";

/* ---------- Proof (/proof) ---------- */

export type ProofRow = {
  time: string;
  loan: string;
  whose: "team" | "independent";
  hfBefore: string;
  repaid: string;
  hfAfter: string;
  line: string;
  lineAboveHf: boolean;
  txHash: string;
  tagVerified: boolean | null; // null = pending
};

export type ProofState =
  | { kind: "loading" }
  | { kind: "empty"; checks: number; date: string }
  | { kind: "list"; rows: ProofRow[] }
  | { kind: "error" };

export function ProofView({ state }: { state: ProofState }) {
  const c = copy.proof;
  return (
    <>
      <h1>{c.heading}</h1>
      <p>{c.sub}</p>
      {state.kind === "loading" ? <p role="status">Loading...</p> : null}
      {state.kind === "error" ? <Notice tone="bad">{copy.loan.error}</Notice> : null}
      {state.kind === "empty" ? <p>{fill(c.empty, { checks: state.checks, date: state.date })}</p> : null}
      {state.kind === "list" ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>{c.columns.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
            </thead>
            <tbody>
              {state.rows.map((r) => (
                <tr key={r.txHash}>
                  <td>{r.time}</td>
                  <td>{r.loan}</td>
                  <td>{r.whose}</td>
                  <td>{r.hfBefore}</td>
                  <td>{r.repaid}</td>
                  <td>{r.hfAfter}</td>
                  <td>{r.line}{r.lineAboveHf ? ` (${c.lineSetAboveHf})` : ""}</td>
                  <td>
                    <a href={`https://celoscan.io/tx/${r.txHash}`}>{r.txHash.slice(0, 10)}…</a>
                  </td>
                  <td>{r.tagVerified === null ? "pending" : r.tagVerified ? "verified" : c.tagNotVerified}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}

/* ---------- Status (/status) ---------- */

export type DependencyStatus = { name: string; state: "up" | "degraded" | "down"; lastCheck: string };

export function StatusView({ deps }: { deps: DependencyStatus[] }) {
  return (
    <>
      <h1>Status</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th scope="col">Dependency</th><th scope="col">State</th><th scope="col">Last check</th></tr>
          </thead>
          <tbody>
            {deps.map((d) => (
              <tr key={d.name}><td>{d.name}</td><td>{d.state}</td><td>{d.lastCheck}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------- Revoke (/revoke), static fallback ---------- */

export type RevokeState = "recover" | "listKeys" | "revoking" | "done";

export function RevokeView({ state }: { state: RevokeState }) {
  return (
    <>
      <h1>Cancel Loanbrake&apos;s key</h1>
      <p>This page works without Loanbrake&apos;s server.</p>
      {state === "recover" ? <p>Recover your rescue wallet with your passkey to see its keys.</p> : null}
      {state === "revoking" ? <p role="status">{copy.dashboard.stopping}</p> : null}
      {state === "done" ? <Notice tone="ok">Done. The key is cancelled.</Notice> : null}
      <div className="actions">
        <button type="button" disabled>Recover passkey</button>
      </div>
    </>
  );
}
