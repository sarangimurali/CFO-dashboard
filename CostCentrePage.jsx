// src/components/costcentre/CostCentrePage.jsx
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { COST_CENTRES } from "../../data/baseData";
import { Card, CardHeader, KpiCard, SectionLabel } from "../shared/UI";

const TOOLTIP_STYLE = {
  backgroundColor: "#1a1916", border: "none", borderRadius: 6,
  fontFamily: "DM Mono, monospace", fontSize: 12, padding: "8px 12px",
};

export default function CostCentrePage() {
  // Trend chart: stacked quarterly
  const trendData = [
    { q: "Q1", Engineering: 12.1, "Sales & Mktg": 8.5, Operations: 6.1, "G&A": 3.7, "R&D": 5.0 },
    { q: "Q2", Engineering: 13.1, "Sales & Mktg": 9.4, Operations: 6.8, "G&A": 4.1, "R&D": 5.6 },
    { q: "Q3", Engineering: 14.2, "Sales & Mktg": 9.8, Operations: 7.1, "G&A": 4.3, "R&D": 5.9 },
    { q: "Q4 Est.", Engineering: 14.5, "Sales & Mktg": 10.1, Operations: 7.2, "G&A": 4.4, "R&D": 6.0 },
  ];

  const deptColors = {
    Engineering:    "#1a1916",
    "Sales & Mktg": "#6b6760",
    Operations:     "#a09d98",
    "G&A":          "#c8c4be",
    "R&D":          "#d4cfc8",
  };

  return (
    <div style={{ padding: "22px 28px", maxWidth: 1440, margin: "0 auto" }}>
      <SectionLabel>Cost Centre Analysis · Q3 2025</SectionLabel>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
        <KpiCard label="Total OpEx" value="$41.3M"
          meta1="↑ 3.8% vs Q2" meta1Color="var(--amber)" meta2="Budget $40.3M"
          barColor="var(--amber)" barWidth={68} animDelay={40} />
        <KpiCard label="Cost/Revenue Ratio" value="49.1%"
          meta1="Target ≤45%" meta1Color="var(--red)"
          barColor="var(--red)" barWidth={55} animDelay={80} />
        <KpiCard label="Largest Cost Centre" value="Engineering"
          meta1="$14.2M · 34% of OpEx" meta1Color="var(--ts)"
          barColor="var(--blue)" barWidth={80} animDelay={120} />
        <KpiCard label="Centres Over Budget" value="3 / 5"
          meta1="Eng, Ops, R&D" meta1Color="var(--red)"
          barColor="var(--red)" barWidth={60} animDelay={160} />
      </div>

      {/* Trend + Donut */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 10 }}>
        <Card className="fade-up" style={{ animationDelay: "200ms" }}>
          <CardHeader title="Cost Trend by Centre" subtitle="Quarterly · FY 2025" />
          <div style={{ display: "flex", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
            {Object.entries(deptColors).map(([name, color]) => (
              <div key={name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--ts)" }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
                {name}
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trendData} barCategoryGap="20%" stackOffset="none">
              <XAxis dataKey="q" tick={{ fontFamily: "DM Sans", fontSize: 11, fill: "#a09d98" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontFamily: "DM Mono", fontSize: 11, fill: "#a09d98" }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}M`} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v, n) => [`$${v}M`, n]} />
              {Object.entries(deptColors).map(([name, color]) => (
                <Bar key={name} dataKey={name} stackId="a" fill={color} radius={name === "R&D" ? [3,3,0,0] : [0,0,0,0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="fade-up" style={{ animationDelay: "240ms" }}>
          <CardHeader title="Cost Composition" subtitle="Q3 2025 mix" />
          {/* Simple visual breakdown instead of recharts Pie */}
          {COST_CENTRES.map(d => {
            const total = COST_CENTRES.reduce((a, c) => a + c.actual, 0);
            const pct = (d.actual / total * 100).toFixed(1);
            return (
              <div key={d.name} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <div style={{ width: 7, height: 7, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 11, color: "var(--ts)" }}>{d.name}</span>
                  </div>
                  <span className="mono" style={{ fontSize: 12, color: "var(--ts)" }}>${d.actual.toFixed(1)}M</span>
                </div>
                <div style={{ height: 4, background: "var(--bg)", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: d.color, borderRadius: 2 }} />
                </div>
              </div>
            );
          })}
        </Card>
      </div>

      {/* Detail table */}
      <Card className="fade-up" style={{ animationDelay: "280ms", marginBottom: 20 }}>
        <CardHeader title="Department Cost Detail" subtitle="Actual vs. budget vs. prior quarter" />
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Department", "Q2 Actual", "Q3 Budget", "Q3 Actual", "Variance $", "Variance %", "Status"].map(h => (
                <th key={h} style={{
                  fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase",
                  color: "var(--tm)", paddingBottom: 9, textAlign: h === "Department" ? "left" : "right",
                  borderBottom: "1px solid var(--border)",
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COST_CENTRES.map(d => {
              const varAbs = d.actual - d.budget;
              const varPct = (varAbs / d.budget * 100);
              const over   = varAbs > 0;
              return (
                <tr key={d.name}>
                  <td style={{ padding: "10px 0", fontSize: 12, fontWeight: 500, color: "var(--tp)", borderBottom: "1px solid var(--border-light)" }}>{d.name}</td>
                  <td className="mono" style={{ padding: "10px 0", fontSize: 12, textAlign: "right", color: "var(--ts)", borderBottom: "1px solid var(--border-light)" }}>${d.q2.toFixed(1)}M</td>
                  <td className="mono" style={{ padding: "10px 0", fontSize: 12, textAlign: "right", color: "var(--ts)", borderBottom: "1px solid var(--border-light)" }}>${d.budget.toFixed(1)}M</td>
                  <td className="mono" style={{ padding: "10px 0", fontSize: 12, textAlign: "right", color: "var(--ts)", borderBottom: "1px solid var(--border-light)" }}>${d.actual.toFixed(1)}M</td>
                  <td className="mono" style={{ padding: "10px 0", fontSize: 12, textAlign: "right", color: over ? "var(--red)" : "var(--green)", borderBottom: "1px solid var(--border-light)" }}>
                    {over ? "+" : ""}${varAbs.toFixed(1)}M
                  </td>
                  <td className="mono" style={{ padding: "10px 0", fontSize: 12, textAlign: "right", color: over ? "var(--red)" : "var(--green)", borderBottom: "1px solid var(--border-light)" }}>
                    {varPct >= 0 ? "+" : ""}{varPct.toFixed(1)}%
                  </td>
                  <td style={{ padding: "10px 0", textAlign: "right", borderBottom: "1px solid var(--border-light)" }}>
                    <span style={{
                      display: "inline-flex", alignItems: "center", padding: "2px 7px", borderRadius: 4,
                      fontSize: 10, fontWeight: 500,
                      background: over ? "var(--red-light)" : "var(--green-light)",
                      color: over ? "var(--red)" : "var(--green)",
                    }}>
                      {over ? "Over budget" : "Under budget"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 14, borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--tm)" }}>
        <div>Cost data · ERP sync · Last updated 09:41 AM</div>
        <div>5 cost centres · FY 2025</div>
      </div>
    </div>
  );
}
