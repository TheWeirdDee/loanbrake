import type { ReactNode } from "react";

type Tone = "info" | "ok" | "warn" | "bad";

// Symbols, not words: the copy is used exactly as written, so no label text is added.
// Together with the border style they mean risk is not shown by colour alone.
const MARKS: Record<Tone, string | null> = {
  info: null,
  ok: "✓",
  warn: "⚠",
  bad: "✕",
};

/**
 * A status message. Errors use role="alert", everything else role="status", so a screen
 * reader announces changes. The symbol and border style mean risk is not conveyed by colour alone.
 */
export function Notice({ tone = "info", children }: { tone?: Tone; children: ReactNode }) {
  const mark = MARKS[tone];
  return (
    <div className={`notice ${tone === "info" ? "" : tone}`} role={tone === "bad" ? "alert" : "status"}>
      {mark ? (
        <span className="mark" aria-hidden="true">
          {mark}{" "}
        </span>
      ) : null}
      {children}
    </div>
  );
}

export function Field({
  id,
  label,
  help,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {help ? (
        <p className="help" id={`${id}-help`}>
          {help}
        </p>
      ) : null}
    </div>
  );
}
