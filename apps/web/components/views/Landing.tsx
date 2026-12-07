"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Notice } from "@/components/ui";
import { copy, fill } from "@/lib/copy";
import { parseCeloAddress } from "@/lib/address";

export type LiveStrip = { rules: number; independent: number; rescues: number; seconds: number } | null;

/** A compact, explicitly illustrative repayment sequence. */
function Art() {
  return (
    <figure className="loan-demo">
      <figcaption><span className="demo-symbol" aria-hidden="true">L/</span> A little room to recover.<small>Illustrative example &#183; not live activity</small></figcaption>
      <div className="demo-body">
        <div className="demo-reading"><span>Health factor</span><strong>1.18 <i aria-hidden="true">&#8594;</i> <em>1.40</em></strong><small>After an illustrative partial repayment</small></div>
        <div className="demo-chart">
          <div className="chart-label"><span>Recovery target</span><b>1.40</b></div>
          <svg viewBox="0 0 600 150" role="img" aria-label="Health factor falls below the repay line at 1.20, then a partial repayment restores it towards 1.40.">
            <defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#58aa8c" stopOpacity=".22"/><stop offset="1" stopColor="#58aa8c" stopOpacity="0"/></linearGradient></defs>
            <path d="M8 28C100 15 150 40 230 70S290 110 310 115C330 44 395 25 475 24L592 24V150H8Z" fill="url(#chart-fill)"/>
            <path d="M8 102H592" stroke="#9b8870" strokeDasharray="4 6"/>
            <path className="health-curve" d="M8 28C100 15 150 40 230 70S290 110 310 115C330 44 395 25 475 24L592 24" fill="none" stroke="#194b38" strokeWidth="3" strokeLinecap="round"/>
            <circle className="repay-point" cx="310" cy="115" r="6" fill="#194b38"/>
          </svg>
          <div className="chart-label"><span>Your repay line <b>1.20</b></span><span className="repay-caption">Partial repayment &#8599;</span></div>
        </div>
      </div>
      <div className="demo-footer"><span>01 Watch the line</span><span>02 Check your rules</span><span>03 Repay part of the loan</span></div>
      <p className="demo-risk">Liquidation is possible below 1.00. Repayment is not guaranteed.</p>
    </figure>
  );
}

/** Styles one phrase of the heading. The words come from copy.ts and are not changed. */
function accentHeading(heading: string) {
  const phrase = "repaid in part";
  const i = heading.indexOf(phrase);
  if (i < 0) return heading;
  return (
    <>
      {heading.slice(0, i)}
      <span className="accent">{phrase}</span>
      {heading.slice(i + phrase.length)}
    </>
  );
}

export function LandingView({ strip, initialInvalid = false }: { strip: LiveStrip; initialInvalid?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [invalid, setInvalid] = useState(initialInvalid);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const address = parseCeloAddress(value);
    if (!address) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    router.push(`/loan/${address}`);
  }

  const c = copy.landing;
  return (
    <div className="wide landing">
      <section className="hero"><div className="hero-wash" aria-hidden="true" />
        <div className="hero-inner">
          <div>
            <h1>{accentHeading(c.heading)}</h1>
            <p className="lede">{c.sub}</p>

            <form className="hero-form" onSubmit={onSubmit} noValidate>
              <label htmlFor="loan-address">{c.inputLabel}</label>
              <div className="pill">
                <input
                  id="loan-address"
                  name="address"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="0x…"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? "loan-address-error" : undefined}
                />
                <button type="submit">{c.primaryButton}</button>
              </div>
              {invalid ? (
                <div id="loan-address-error">
                  <Notice tone="bad">{c.invalidInput}</Notice>
                </div>
              ) : null}
              <p className="hero-links">
                <Link href="/limits">{c.secondaryLink}</Link>
              </p>
            </form>
          </div>
          <div className="art">
            <Art />
          </div>
        </div>
      </section>

      <section className="signature" aria-labelledby="signature-title">
        <div className="signature-intro"><h2 id="signature-title">Your loan. Your wallet. Your rules.</h2><p>An automated repayment agent with deliberately limited authority.</p></div>
        <div className="wallet-diagram" role="img" aria-label="Intended architecture: the original wallet keeps the loan and collateral. A separate Altana rescue wallet grants scoped permission to the agent. The agent calls the repayment contract, which checks the rule and repays Aave V3 using rescue wallet funds.">
          <div className="original-wallet"><span>01 / EXISTING WALLET</span><strong>Your loan &amp; collateral</strong><p>Stay where they are.<br />No spending approval to Loanbrake.</p></div>
          <div className="rescue-wallet"><span>02 / ALTANA RESCUE WALLET</span><strong>Allocated repayment funds</strong><p>Your passkey. Your spending cap.</p></div>
          <div className="permission-path">Scoped session permission &#8595;</div>
          <div className="execution-path"><span>Loanbrake agent</span><b aria-hidden="true">&#8594;</b><span>Repayment contract<small>Checks line &amp; target</small></span><b aria-hidden="true">&#8594;</b><span>Aave V3<small>Repays your debt</small></span></div>
        </div>
        <p className="architecture-note">Intended architecture &#183; live wallet and permission verification pending.</p>
        <Link href="/limits">{c.secondaryLink} <span aria-hidden="true">&#8599;</span></Link>
      </section>

      <section className="band" id="how-it-works">
        <ol className="step-cards">
          {c.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section className="band limits-preview">
        <h2>Know the limits.</h2>
        <div className="callout">
          <span className="mark" aria-hidden="true">⚠</span>
          <p>{c.honestBox}</p>
        </div>
      </section>

      {/* Hidden when there is nothing to show (zero or error). */}
      {strip && strip.rules > 0 ? (
        <section className="band strip">
          <p aria-live="polite">{fill(c.liveStrip, strip)}</p>
        </section>
      ) : null}
    </div>
  );
}
