import Link from "next/link";
import { Notice } from "@/components/ui";
import { copy, fill } from "@/lib/copy";

export type LoanData = {
  shortAddress: string;
  hf: string;
  collateral: string;
  debt: string;
  debtList: string;
  target: string;
  repayAmount: string;
  repayAsset: string;
  one?: { asset: string; liqPrice: string; price: string; dropPct: string };
  severalDropPct?: string;
};

export type LoanState =
  | { kind: "loading"; shortAddress: string }
  | { kind: "empty"; shortAddress: string }
  | { kind: "oneVolatile"; data: LoanData }
  | { kind: "mixed"; data: LoanData }
  | { kind: "stableOnStable"; data: LoanData }
  | { kind: "unsupportedDebt"; shortAddress: string; asset: string }
  | { kind: "liquidatableNow"; data: LoanData }
  | { kind: "error"; shortAddress: string };

const c = copy.loan;

function Figures({ d }: { d: LoanData }) {
  return (
    <ul>
      <li>{fill(c.healthFactor, { hf: d.hf })}</li>
      <li>{fill(c.collateral, { collateral: d.collateral })}</li>
      <li>{fill(c.debt, { debt: d.debt, debtList: d.debtList })}</li>
    </ul>
  );
}

export function LoanView({ state, address }: { state: LoanState; address: string }) {
  const short = "shortAddress" in state ? state.shortAddress : state.data.shortAddress;
  return (
    <>
      <h1>{fill(c.heading, { shortAddress: short })}</h1>
      <Body state={state} address={address} />
    </>
  );
}

function Body({ state, address }: { state: LoanState; address: string }) {
  switch (state.kind) {
    case "loading":
      return <p role="status">{c.loading}</p>;
    case "empty":
      return <Notice>{c.empty}</Notice>;
    case "error":
      return <Notice tone="bad">{c.error}</Notice>;
    case "unsupportedDebt":
      return <Notice tone="warn">{fill(c.unsupportedDebt, { asset: state.asset })}</Notice>;
    case "liquidatableNow":
      return (
        <>
          <Notice tone="bad">{c.liquidatableNow}</Notice>
          <Figures d={state.data} />
          <Repair d={state.data} />
          <Protect address={address} />
        </>
      );
    case "oneVolatile":
      return (
        <>
          <Figures d={state.data} />
          {state.data.one ? <p>{fill(c.liqOneAsset, state.data.one)}</p> : null}
          <Repair d={state.data} />
          <Protect address={address} />
        </>
      );
    case "mixed":
      return (
        <>
          <Figures d={state.data} />
          <p>{fill(c.liqSeveral, { dropPct: state.data.severalDropPct ?? "" })}</p>
          <Repair d={state.data} />
          <Protect address={address} />
        </>
      );
    case "stableOnStable":
      return (
        <>
          <Figures d={state.data} />
          <p>{c.safeByStructure}</p>
          <Repair d={state.data} />
          <Protect address={address} />
        </>
      );
  }
}

function Repair({ d }: { d: LoanData }) {
  return (
    <p>{fill(c.repairLine, { target: d.target, amount: d.repayAmount, asset: d.repayAsset })}</p>
  );
}

function Protect({ address }: { address: string }) {
  return (
    <div className="actions">
      <Link className="btn" href={`/protect/${address}/wallet`}>
        {c.primaryButton}
      </Link>
    </div>
  );
}
