// src/components/overview/OverviewPage.jsx
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from "recharts";
import { BASE_OVERVIEW } from "../../data/baseData";
import { KpiCard, Card, CardHeader, SectionLabel, BudgetBar } from "../shared/UI";
import { fmtM } from "../../utils/format";

const TOOLTIP_STYLE = {
  backgroundColor: "#1a1916", border: "none", borderRadius: 6,
  fontFamily: "DM Mono, monospace", fontSize: 12, padding: "8px 12px",
};

export default function OverviewPage({ ovState, isScenario }) {
  const base = BASE_OVERVIEW;

  // KPI helpers
  const revChanged = isScenario && Math.abs(ovState.revenue - base.revenue) > 0.04;
  const cashChanged = isScenario && Math.abs(ovState.cash - base.cash) > 0.04;
  const ebitdaChanged = isScenario && Math.abs(ovState.ebitda - base.ebitda) > 0.04;
  const varChanged = isScenario && Math.abs(ovState.variance - base.variance) > 0.04;

  const revDiff = ovState.revenue - base.revenue;
  const cashDiff = ovState.cash - base.cash;
  const ebitdaDiff = ovState.ebitda - base.ebitda;
  const varDiff = ovState.variance - base.variance;

  // Revenue chart data
  const revChartData = [
    { q: "Q1", Revenue: 72.1, "Gross Profit": 43.7, "Net Income": 11.4 },
    { q: "Q2", Revenue: 74.9, "Gross Profit": 45.8, "Net Income": 10.9 },
    { q: "Q3 (Scenario)", Revenue: ovState.revenue, "Gross Profit": ovState.plRows[2].q3, "Net Income": ovState.plRows[5].q3 },
    { q: "Q4 Est.", Revenue: 88.5, "Gross Profit": 55.1, "Net Income": 13.8 },
  ];

  // Cash flow monthly chart
  const cashFlowData = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"].map((m, i) => ({
    month: m,
    Inflow:  ovState.inflowMonthly?.[i]  ?? BASE_OVERVIEW.inflowMonthly[i],
    Outflow: ovState.outflowMonthly?.[i] ?? BASE_OVERVIEW.outflowMonthly[i],
  }));

  return (
    <div style={{ padding: "22px 28px", maxWidth: 1440, margin: "0 auto" }}>
      {/* KPIs */}
      <SectionLabel>Key Performance Indicators · Q3 2025</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
        <KpiCard
          label="Total Revenue" value={fmtM(ovState.revenue)}
          baseValue={revChanged ? fmtM(base.revenue) : null}
          deltaLabel={revChanged ? `${revDiff >= 0 ? "↑+" : "↓"}${Math.abs(revDiff / base.revenue * 100).toFixed(1)}%` : null}
          deltaDir={revChanged ? (revDiff > 0 ? "up" : "dn") : null}
          meta1="↑ 12.4% vs Q2" meta1Color="var(--green)" meta2="Target $80M"
          barColor="var(--green)" barWidth={84} animDelay={40} isChanged={revChanged}
        />
        <KpiCard
          label="Net Cash Position" value={fmtM(ovState.cash)}
          baseValue={cashChanged ? fmtM(base.cash) : null}
          deltaLabel={cashChanged ? `${cashDiff >= 0 ? "↑+" : "↓"}${fmtM(Math.abs(cashDiff))}` : null}
          deltaDir={cashChanged ? (cashDiff > 0 ? "up" : "dn") : null}
          meta1="↑ $4.1M MoM" meta1Color="var(--green)" meta2="Runway: 18mo"
          barColor="var(--blue)" barWidth={72} animDelay={80} isChanged={cashChanged}
        />
        <KpiCard
          label="EBITDA Margin" value={`${ovState.ebitda.toFixed(1)}%`}
          baseValue={ebitdaChanged ? `${base.ebitda.toFixed(1)}%` : null}
          deltaLabel={ebitdaChanged ? `${ebitdaDiff >= 0 ? "↑+" : "↓"}${Math.abs(ebitdaDiff).toFixed(1)}pts` : null}
          deltaDir={ebitdaChanged ? (ebitdaDiff > 0 ? "up" : "dn") : null}
          meta1="↓ 1.2pts vs Q2" meta1Color="var(--amber)" meta2="Target 25%"
          barColor="var(--amber)" barWidth={55} animDelay={120} isChanged={ebitdaChanged}
        />
        <KpiCard
          label="Budget Variance" value={`${ovState.variance > 0 ? "+" : ""}${ovState.variance.toFixed(1)}%`}
          baseValue={varChanged ? `${base.variance.toFixed(1)}%` : null}
          deltaLabel={varChanged ? `${varDiff >= 0 ? "↑+" : "↓"}${Math.abs(varDiff).toFixed(1)}pts` : null}
          deltaDir={varChanged ? (varDiff < 0 ? "dn" : "up") : null}
          meta1={ovState.variance < 0 ? "↓ Overspend" : "↑ Under budget"}
          meta1Color={ovState.variance < 0 ? "var(--red)" : "var(--green)"}
          barColor="var(--red)" barWidth={40} animDelay={160} isChanged={varChanged}
        />
      </div>

      {/* Revenue chart + Cash flow */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 10 }}>
        <Card className="fade-up" style={{ animationDelay: "200ms" }}>
          <CardHeader title="Revenue & P&L" subtitle="Quarterly · FY 2025" action={
            <button style={{ fontSize: 11, color: "var(--tm)", padding: "3px 8px", border: "1px solid var(--border)", borderRadius: 5, background: "none", cursor: "pointer", fontFamily: "DM Sans, sans-serif" }}>
              Export ↗
            </button>
          } />
          <div style={{ display: "flex", gap: 14, marginBottom: 13 }}>
            {[["#1a1916", "Revenue"], ["#8a8580", "Gross Profit"], ["#d4cfc8", "Net Income"]].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--ts)" }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
                {l}
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={revChartData} barCategoryGap="25%">
              <XAxis dataKey="q" tick={{ fontFamily: "DM Sans", fontSize: 11, fill: "#a09d98" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontFamily: "DM Mono", fontSize: 11, fill: "#a09d98" }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}M`} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v, n) => [`$${v}M`, n]} />
              <Bar dataKey="Revenue"      fill="#1a1916" radius={[3,3,0,0]} />
              <Bar dataKey="Gross Profit" fill="#8a8580" radius={[3,3,0,0]} />
              <Bar dataKey="Net Income"   fill="#d4cfc8" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="fade-up" style={{ animationDelay: "240ms" }}>
          <CardHeader title="Cash Flow" subtitle="Sources & uses · Q3" />
          {[
            { label: "Operating CF",   val: "+$18.4M", color: "var(--green)", cls: "pos" },
            { label: "Investing",      val: "−$6.1M",  color: "var(--red)",   cls: "neg" },
            { label: "Financing",      val: "−$2.9M",  color: "var(--red)",   cls: "neg" },
            { label: "Free Cash Flow", val: "+$9.4M",  color: "var(--green)", bold: true },
          ].map(row => (
            <div key={row.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border-light)" }}>
              <span style={{ fontSize: 12, color: "var(--ts)", fontWeight: row.bold ? 600 : 400 }}>{row.label}</span>
              <span className="mono" style={{ fontSize: 13, color: row.color, fontWeight: row.bold ? 600 : 400 }}>{row.val}</span>
            </div>
          ))}
          <div style={{ marginTop: 14 }}>
            <SectionLabel>Monthly Inflow vs Outflow</SectionLabel>
            <ResponsiveContainer width="100%" height={90}>
              <BarChart data={cashFlowData} barCategoryGap="30%">
                <XAxis dataKey="month" tick={{ fontFamily: "DM Sans", fontSize: 10, fill: "#a09d98" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v, n) => [`$${v}M`, n]} />
                <Bar dataKey="Inflow"  fill="#2d6a4f" radius={[2,2,0,0]} />
                <Bar dataKey="Outflow" fill="#e07060" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Budget vs Actuals + P&L */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        <Card className="fade-up" style={{ animationDelay: "280ms" }}>
          <CardHeader title="Budget vs. Actuals" subtitle="By department · Q3" />
          {ovState.departments.map((d, i) => (
            <BudgetBar
              key={d.name}
              name={d.name}
              actual={d.actual}
              budget={d.budget}
              baseBudget={isScenario ? base.departments[i].budget : null}
              isScenario={isScenario}
            />
          ))}
        </Card>

        <Card className="fade-up" style={{ animationDelay: "320ms" }}>
          <CardHeader title="P&L Summary" subtitle="Quarter-over-quarter" />
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Item", "Q1", "Q2", "Q3", "Δ"].map(h => (
                  <th key={h} style={{
                    fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase",
                    color: "var(--tm)", paddingBottom: 9, textAlign: h === "Item" ? "left" : "right",
                    borderBottom: "1px solid var(--border)",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ovState.plRows.map((row, i) => {
                const baseQ3 = base.plRows[i].q3;
                const diff = row.q3 - baseQ3;
                const changed = isScenario && Math.abs(diff) > 0.04;
                return (
                  <tr key={row.label}>
                    <td style={{ padding: "10px 0", fontSize: 12, fontWeight: 500, color: "var(--tp)", borderBottom: "1px solid var(--border-light)" }}>{row.label}</td>
                    {["q1", "q2", "q3"].map(q => (
                      <td key={q} className="mono" style={{ padding: "10px 0", fontSize: 12, color: "var(--ts)", textAlign: "right", borderBottom: "1px solid var(--border-light)" }}>
                        ${row[q].toFixed(1)}M
                      </td>
                    ))}
                    <td style={{ padding: "10px 0", textAlign: "right", borderBottom: "1px solid var(--border-light)" }}>
                      {changed ? (
                        <span style={{ fontSize: 10, fontWeight: 600, color: "var(--amber)" }}>
                          {diff >= 0 ? "↑+" : "↓"}${Math.abs(diff).toFixed(1)}M
                        </span>
                      ) : (
                        <span style={{
                          display: "inline-flex", alignItems: "center", padding: "2px 6px", borderRadius: 4,
                          fontSize: 10, fontWeight: 500,
                          background: row.trend === "green" ? "var(--green-light)" : "var(--amber-light)",
                          color: row.trend === "green" ? "var(--green)" : "var(--amber)",
                        }}>{row.pct}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </div>

      {/* Summary bar */}
      <div style={{
        background: "var(--tp)", borderRadius: 10, padding: "15px 22px",
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, marginBottom: 20,
      }}>
        {[
          { label: "YTD Revenue",     val: `$${(ovState.revenue * 2.74).toFixed(1)}M` },
          { label: "Net Income",      val: "$35.0M" },
          { label: "Cash",            val: fmtM(ovState.cash) },
          { label: "Budget Used",     val: "76.4%" },
          { label: "Annual Forecast", val: "$310M" },
        ].map((item, i) => (
          <>
            {i > 0 && <div key={`div-${i}`} style={{ width: 1, height: 30, background: "rgba(255,255,255,0.1)" }} />}
            <div key={item.label} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.38)", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase" }}>{item.label}</div>
              <div className="mono" style={{ fontSize: 16, color: "#fff", letterSpacing: "-0.5px" }}>{item.val}</div>
            </div>
          </>
        ))}
        <div style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "6px 13px", background: "rgba(255,255,255,0.08)", borderRadius: 6,
          fontSize: 12, color: "rgba(255,255,255,0.65)", fontWeight: 500, whiteSpace: "nowrap",
        }}>
          ↑ On track for FY target
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 14, borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--tm)" }}>
        <div>Data as of March 9, 2026 · Auto-refreshes every 15 min</div>
        <div>Meridian Finance ERP v4.2 · FY ends Dec 31</div>
      </div>
    </div>
  );
}
