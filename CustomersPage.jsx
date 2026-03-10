// src/components/customers/CustomersPage.jsx
import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { CUSTOMERS } from "../../data/baseData";
import { Card, CardHeader, KpiCard, SectionLabel } from "../shared/UI";

const TOOLTIP_STYLE = {
  backgroundColor: "#1a1916", border: "none", borderRadius: 6,
  fontFamily: "DM Mono, monospace", fontSize: 12, padding: "8px 12px",
};

function ChurnBadge({ level }) {
  const cls = level === "high" ? "churn-high" : level === "med" ? "churn-med" : "churn-low";
  const label = level === "high" ? "High risk" : level === "med" ? "Medium" : "Low";
  return <span className={`churn-badge ${cls}`}>{label}</span>;
}

export default function CustomersPage() {
  const [filter, setFilter] = useState("all");

  const filtered = CUSTOMERS.filter(c => {
    const margin = ((c.rev - c.cos) / c.rev) * 100;
    if (filter === "atrisk")   return c.churn === "high";
    if (filter === "negative") return margin < 0;
    if (filter === "top")      return margin > 40 && c.churn === "low";
    return true;
  });

  const atRisk   = CUSTOMERS.filter(c => c.churn === "high");
  const negative = CUSTOMERS.filter(c => c.rev - c.cos < 0);

  // Revenue vs CoS chart (top 8)
  const top8 = CUSTOMERS.slice(0, 8);
  const revCostData = top8.map(c => ({ name: c.name.split(" ")[0], Revenue: c.rev, "Cost of Serving": c.cos }));

  // LTV:CAC
  const ltvcacData = CUSTOMERS.slice(0, 8).map(c => ({ name: c.name.split(" ")[0], ratio: +(c.ltv / c.cac).toFixed(1) }));

  return (
    <div style={{ padding: "22px 28px", maxWidth: 1440, margin: "0 auto" }}>
      <SectionLabel>Customer Profitability · Q3 2025</SectionLabel>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
        <KpiCard label="Active Customers" value="142"
          meta1="↑ 8 new this quarter" meta1Color="var(--green)"
          barColor="var(--blue)" barWidth={70} animDelay={40} />
        <KpiCard label="Avg. Gross Margin / Customer" value="38.4%"
          meta1="↑ 2.1pts vs Q2" meta1Color="var(--green)"
          barColor="var(--green)" barWidth={60} animDelay={80} />
        <KpiCard label="At-Risk Revenue" value="$6.4M"
          meta1="3 high churn-risk accounts" meta1Color="var(--red)"
          barColor="var(--red)" barWidth={35} animDelay={120} />
        <KpiCard label="Negative Margin Customers" value="4"
          meta1="↓ Costing $1.2M/qtr" meta1Color="var(--red)"
          barColor="var(--amber)" barWidth={20} animDelay={160} />
      </div>

      {/* Main table + alerts */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 10 }}>
        <Card className="fade-up" style={{ animationDelay: "200ms" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--tp)" }}>Customer Profitability Breakdown</div>
              <div style={{ fontSize: 11, color: "var(--tm)", marginTop: 2 }}>Top accounts · click row for detail</div>
            </div>
            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{
                fontFamily: "DM Sans, sans-serif", fontSize: 11,
                border: "1px solid var(--border)", background: "var(--bg)",
                color: "var(--ts)", padding: "3px 8px", borderRadius: 5, outline: "none",
              }}
            >
              <option value="all">All customers</option>
              <option value="atrisk">At risk only</option>
              <option value="negative">Negative margin</option>
              <option value="top">Top performers</option>
            </select>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Customer", "Revenue", "CoS", "Gross Margin", "Margin %", "Churn Risk"].map(h => (
                  <th key={h} style={{
                    fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase",
                    color: "var(--tm)", paddingBottom: 9, textAlign: h === "Customer" ? "left" : "right",
                    borderBottom: "1px solid var(--border)",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => {
                const margin    = c.rev - c.cos;
                const marginPct = (margin / c.rev) * 100;
                const neg       = margin < 0;
                const barW      = Math.max(0, Math.min(Math.abs(marginPct), 100));
                const barColor  = neg ? "var(--red)" : marginPct > 40 ? "var(--green)" : "var(--amber)";
                return (
                  <tr key={c.name} style={{ cursor: "pointer" }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--bg)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "10px 0", fontSize: 12, fontWeight: 600, color: "var(--tp)", borderBottom: "1px solid var(--border-light)" }}>{c.name}</td>
                    <td className="mono" style={{ padding: "10px 0", fontSize: 12, textAlign: "right", color: "var(--ts)", borderBottom: "1px solid var(--border-light)" }}>${c.rev.toFixed(1)}M</td>
                    <td className="mono" style={{ padding: "10px 0", fontSize: 12, textAlign: "right", color: "var(--ts)", borderBottom: "1px solid var(--border-light)" }}>${c.cos.toFixed(1)}M</td>
                    <td className="mono" style={{ padding: "10px 0", fontSize: 12, textAlign: "right", color: neg ? "var(--red)" : "var(--green)", borderBottom: "1px solid var(--border-light)" }}>
                      {neg ? "−" : ""}${Math.abs(margin).toFixed(1)}M
                    </td>
                    <td style={{ padding: "10px 0", textAlign: "right", borderBottom: "1px solid var(--border-light)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end" }}>
                        <div style={{ width: 60, height: 5, background: "var(--bg)", borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ width: `${barW}%`, height: "100%", background: barColor, borderRadius: 3 }} />
                        </div>
                        <span className="mono" style={{ fontSize: 11, color: barColor }}>{marginPct.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td style={{ padding: "10px 0", textAlign: "right", borderBottom: "1px solid var(--border-light)" }}>
                      <ChurnBadge level={c.churn} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {/* Margin by tier */}
          <Card className="fade-up" style={{ animationDelay: "240ms" }}>
            <CardHeader title="Margin Distribution" subtitle="By customer segment" />
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={[
                { range: "<0%",   count: 4 },
                { range: "0–10%", count: 3 },
                { range: "10–20%",count: 5 },
                { range: "20–40%",count: 8 },
                { range: "40%+",  count: 15 },
              ]} barCategoryGap="30%">
                <XAxis dataKey="range" tick={{ fontFamily: "DM Sans", fontSize: 10, fill: "#a09d98" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => [`${v} customers`]} />
                <Bar dataKey="count" radius={[3,3,0,0]}>
                  {["#c0392b","#e07060","#b45309","#8a8580","#2d6a4f"].map((c, i) => (
                    <Cell key={i} fill={c} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Churn alerts */}
          <Card className="fade-up" style={{ animationDelay: "280ms", border: "1px solid var(--red-border)" }}>
            <CardHeader title={<span style={{ color: "var(--red)" }}>⚠ Churn Risk Alerts</span>} subtitle="Accounts needing attention" />
            {atRisk.map(c => {
              const margin = ((c.rev - c.cos) / c.rev) * 100;
              return (
                <div key={c.name} style={{ paddingBottom: 10, marginBottom: 10, borderBottom: "1px solid var(--border-light)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--tp)" }}>{c.name}</span>
                    <span className="mono" style={{ fontSize: 12, color: "var(--red)" }}>${c.rev.toFixed(1)}M/qtr</span>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--ts)", marginBottom: 5 }}>
                    Margin: {margin.toFixed(1)}% · LTV:CAC = {(c.ltv / c.cac).toFixed(1)}×
                  </div>
                  <div style={{ height: 4, background: "var(--bg)", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${Math.max(5, margin + 20)}%`, background: margin < 10 ? "var(--red)" : "var(--amber)" }} />
                  </div>
                  <div style={{ marginTop: 6, display: "flex", gap: 6 }}>
                    <span style={{ fontSize: 10, background: "var(--red-light)", color: "var(--red)", padding: "2px 7px", borderRadius: 10, fontWeight: 500 }}>
                      Needs action
                    </span>
                    {margin < 0 && (
                      <span style={{ fontSize: 10, background: "var(--amber-light)", color: "var(--amber)", padding: "2px 7px", borderRadius: 10, fontWeight: 500 }}>
                        Negative margin
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>

      {/* Revenue vs CoS + LTV:CAC */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        <Card className="fade-up" style={{ animationDelay: "320ms" }}>
          <CardHeader title="Revenue vs. Cost of Serving" subtitle="Top 8 customers · Q3 2025" />
          <div style={{ display: "flex", gap: 14, marginBottom: 12 }}>
            {[["#1a1916","Revenue"],["#e07060","Cost of Serving"]].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--ts)" }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
                {l}
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={revCostData} barCategoryGap="25%">
              <XAxis dataKey="name" tick={{ fontFamily: "DM Sans", fontSize: 10, fill: "#a09d98" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontFamily: "DM Mono", fontSize: 10, fill: "#a09d98" }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}M`} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v, n) => [`$${v}M`, n]} />
              <Bar dataKey="Revenue"          fill="#1a1916" radius={[3,3,0,0]} />
              <Bar dataKey="Cost of Serving"  fill="#e07060" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="fade-up" style={{ animationDelay: "360ms" }}>
          <CardHeader title="LTV : CAC Ratio" subtitle="Customer acquisition efficiency" />
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={ltvcacData} barCategoryGap="30%">
              <XAxis dataKey="name" tick={{ fontFamily: "DM Sans", fontSize: 10, fill: "#a09d98" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontFamily: "DM Mono", fontSize: 10, fill: "#a09d98" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}×`} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => [`${v}×`, "LTV:CAC"]} />
              <Bar dataKey="ratio" radius={[3,3,0,0]}>
                {ltvcacData.map((d, i) => (
                  <Cell key={i} fill={d.ratio > 5 ? "#2d6a4f" : d.ratio > 3 ? "#b45309" : "#c0392b"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[{ label: "AVG LTV", val: "$142K", sub: "↑ 8.2% vs Q2" }, { label: "AVG CAC", val: "$18.4K", sub: "LTV:CAC = 7.7×" }].map(s => (
              <div key={s.label} style={{ background: "var(--bg)", borderRadius: 7, padding: 12 }}>
                <div style={{ fontSize: 10, color: "var(--tm)", fontWeight: 500, marginBottom: 4 }}>{s.label}</div>
                <div className="mono" style={{ fontSize: 18, color: "var(--tp)" }}>{s.val}</div>
                <div style={{ fontSize: 11, color: "var(--green)" }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 14, borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--tm)" }}>
        <div>Customer data · Salesforce + ERP sync · Last updated 09:41 AM</div>
        <div>142 active accounts · Q3 2025</div>
      </div>
    </div>
  );
}
