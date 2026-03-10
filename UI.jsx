// src/components/shared/UI.jsx
import { fmtDelta } from "../../utils/format";

/* ── Card ────────────────────────────────────── */
export function Card({ children, className = "", style = {} }) {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 10,
        padding: 20,
        ...style,
      }}
      className={className}
    >
      {children}
    </div>
  );
}

/* ── Card Header ─────────────────────────────── */
export function CardHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.2px", color: "var(--tp)" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: "var(--tm)", marginTop: 2 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

/* ── Section Label ───────────────────────────── */
export function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: 10,
      fontWeight: 600,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "var(--tm)",
      marginBottom: 10,
    }}>
      {children}
    </div>
  );
}

/* ── KPI Card ────────────────────────────────── */
export function KpiCard({ label, value, baseValue, deltaLabel, deltaDir, meta1, meta1Color, meta2, barColor, barWidth, animDelay = 0, isChanged }) {
  return (
    <div
      className="fade-up"
      style={{
        background: "var(--surface)",
        border: `1px solid ${isChanged ? "var(--amber)" : "var(--border)"}`,
        borderRadius: 10,
        padding: "18px 20px",
        position: "relative",
        overflow: "hidden",
        transition: "border-color 0.3s",
        animationDelay: `${animDelay}ms`,
      }}
    >
      <div style={{ fontSize: 11, color: "var(--tm)", fontWeight: 500, marginBottom: 5 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginBottom: 4 }}>
        <div className="mono" style={{ fontSize: 24, fontWeight: 400, letterSpacing: "-0.8px", color: "var(--tp)", lineHeight: 1 }}>
          {value}
        </div>
        {isChanged && baseValue && (
          <span className="mono" style={{ fontSize: 12, color: "var(--tm)", textDecoration: "line-through" }}>{baseValue}</span>
        )}
        {isChanged && deltaLabel && (
          <span style={{
            fontSize: 11,
            fontWeight: 600,
            padding: "2px 6px",
            borderRadius: 4,
            background: deltaDir === "up" ? "var(--green-light)" : deltaDir === "dn" ? "var(--red-light)" : "var(--amber-light)",
            color:      deltaDir === "up" ? "var(--green)"       : deltaDir === "dn" ? "var(--red)"       : "var(--amber)",
          }}>
            {deltaLabel}
          </span>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 11 }}>
        {meta1 && <span style={{ color: meta1Color || "var(--ts)" }}>{meta1}</span>}
        {meta2 && <span style={{ color: "var(--tm)" }}>{meta2}</span>}
      </div>
      {barColor && (
        <div style={{
          position: "absolute", bottom: 0, left: 0,
          height: 3, width: `${barWidth || 50}%`,
          background: barColor, borderRadius: "0 2px 0 0",
          transition: "width 0.8s",
        }} />
      )}
    </div>
  );
}

/* ── Delta Card (in Impact Panel) ────────────── */
export function DeltaCard({ label, base, cur, unit, hib }) {
  const { baseStr, curStr, changeStr, better, worse } = fmtDelta(base, cur, unit, hib);
  const cls = better ? "imp" : worse ? "wor" : "neu";
  const borderColor = better ? "rgba(45,106,79,0.5)" : worse ? "rgba(192,57,43,0.4)" : "rgba(255,255,255,0.08)";
  const bgColor     = better ? "rgba(45,106,79,0.1)"  : worse ? "rgba(192,57,43,0.08)" : "rgba(255,255,255,0.05)";
  const textColor   = better ? "#6fcf97" : worse ? "#f08080" : "rgba(255,255,255,0.7)";

  return (
    <div style={{
      background: bgColor,
      border: `1px solid ${borderColor}`,
      borderRadius: 8,
      padding: "12px 14px",
    }}>
      <div style={{ fontSize: 10, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 6 }}>
        {label}
      </div>
      <div className="mono" style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", textDecoration: "line-through" }}>{baseStr}</div>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", margin: "2px 0" }}>↓</div>
      <div className="mono" style={{ fontSize: 18, letterSpacing: "-0.5px", color: textColor }}>{curStr}</div>
      <div style={{ fontSize: 11, fontWeight: 600, marginTop: 3, color: textColor }}>{changeStr}</div>
    </div>
  );
}

/* ── Budget Bar ──────────────────────────────── */
export function BudgetBar({ name, actual, budget, baseBudget, isScenario }) {
  const over = actual > budget;
  const fill = Math.min((actual / budget) * 100, 108);
  const color = over ? "var(--red)" : "var(--green)";
  const changed = isScenario && baseBudget != null && Math.abs(budget - baseBudget) > 0.04;

  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
        <span style={{ fontSize: 12, color: "var(--ts)", fontWeight: 500 }}>{name}</span>
        <span className="mono" style={{ fontSize: 11, color: "var(--tm)", display: "flex", alignItems: "center", gap: 6 }}>
          ${actual.toFixed(1)}M / ${budget.toFixed(1)}M
          {changed && (
            <span style={{
              fontSize: 10, fontWeight: 600, padding: "1px 5px", borderRadius: 3,
              background: budget > baseBudget ? "var(--green-light)" : "var(--red-light)",
              color: budget > baseBudget ? "var(--green)" : "var(--red)",
            }}>
              {budget > baseBudget ? "↑" : "↓"}${Math.abs(budget - baseBudget).toFixed(1)}M
            </span>
          )}
        </span>
      </div>
      <div style={{ height: 6, background: "var(--bg)", borderRadius: 3, position: "relative", overflow: "visible" }}>
        <div style={{ height: "100%", width: `${fill}%`, background: color, borderRadius: 3, transition: "width 0.8s" }} />
        <div style={{ position: "absolute", top: -2, left: "80%", width: 2, height: 10, background: "var(--tm)", borderRadius: 1 }} />
      </div>
    </div>
  );
}

/* ── Insight Card (Customer tab) ─────────────── */
export function InsightCard({ customer, finding, severity }) {
  const sev = severity === "high" ? { border: "rgba(192,57,43,0.4)", bg: "rgba(192,57,43,0.08)", text: "#f08080" }
            : severity === "med"  ? { border: "rgba(255,255,255,0.08)", bg: "rgba(255,255,255,0.05)", text: "rgba(255,255,255,0.7)" }
            : { border: "rgba(45,106,79,0.5)", bg: "rgba(45,106,79,0.1)", text: "#6fcf97" };

  return (
    <div style={{ background: sev.bg, border: `1px solid ${sev.border}`, borderRadius: 8, padding: "12px 14px" }}>
      <div style={{ fontSize: 10, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 6 }}>
        {customer || "General Insight"}
      </div>
      <div style={{ fontSize: 13, lineHeight: 1.5, color: sev.text }}>{finding}</div>
    </div>
  );
}

/* ── Dots loader ─────────────────────────────── */
export function ThinkingDots() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "rgba(255,255,255,0.45)", padding: "6px 0" }}>
      Working out the numbers&nbsp;
      <span style={{ display: "flex", gap: 3 }}>
        {[0, 200, 400].map(d => (
          <span key={d} style={{
            display: "inline-block", width: 4, height: 4, borderRadius: "50%",
            background: "rgba(255,255,255,0.4)",
            animation: `blink 1.2s ${d}ms infinite`,
          }} />
        ))}
      </span>
    </div>
  );
}

/* ── Empty state ─────────────────────────────── */
export function EmptyImpact() {
  return (
    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", padding: "4px 0" }}>
      Insights generated — no numeric changes to display.
    </div>
  );
}
