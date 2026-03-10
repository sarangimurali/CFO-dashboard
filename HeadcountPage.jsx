// src/components/headcount/HeadcountPage.jsx
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from "recharts";
import { HC_DEPARTMENTS } from "../../data/baseData";
import { Card, CardHeader, KpiCard, SectionLabel } from "../shared/UI";
import { fmtM } from "../../utils/format";

const TOOLTIP_STYLE = {
  backgroundColor: "#1a1916", border: "none", borderRadius: 6,
  fontFamily: "DM Mono, monospace", fontSize: 12, padding: "8px 12px",
};

export default function HeadcountPage({ hcState, isScenario }) {
  const BASE_HC   = 284;
  const BASE_COST = 21.3;

  const totalHC   = hcState?.totalHC   ?? BASE_HC;
  const totalCost = hcState?.totalCost ?? BASE_COST;
  const depts     = hcState?.depts     ?? HC_DEPARTMENTS;

  const hcChanged   = isScenario && Math.abs(totalHC - BASE_HC) > 0;
  const costChanged = isScenario && Math.abs(totalCost - BASE_COST) > 0.04;

  const hcDiff   = totalHC - BASE_HC;
  const costDiff = totalCost - BASE_COST;

  // Headcount chart data
  const hcChartData = depts.map((d, i) => ({
    name: d.name.split(" ")[0],
    Headcount: d.hc,
    Plan: HC_DEPARTMENTS[i].plan,
  }));

  // Trend data
  const trendData = [
    { month: "Oct", cost: 19.2 },
    { month: "Nov", cost: 19.8 },
    { month: "Dec", cost: 20.1 },
    { month: "Jan", cost: 20.4 },
    { month: "Feb", cost: 20.9 },
    { month: "Mar", cost: totalCost },
  ];

  // Cost composition
  const costComposition = [
    { name: "Base Salary", val: +(totalCost * 0.742).toFixed(1) },
    { name: "Benefits",    val: +(totalCost * 0.131).toFixed(1) },
    { name: "Bonus",       val: +(totalCost * 0.089).toFixed(1) },
    { name: "Other",       val: +(totalCost * 0.038).toFixed(1) },
  ];

  return (
    <div style={{ padding: "22px 28px", maxWidth: 1440, margin: "0 auto" }}>
      <SectionLabel>Headcount & People Cost · Q3 2025</SectionLabel>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
        <KpiCard
          label="Total Headcount" value={String(totalHC)}
          baseValue={hcChanged ? String(BASE_HC) : null}
          deltaLabel={hcChanged ? `${hcDiff > 0 ? "↑+" : "↓"}${Math.abs(hcDiff)} people` : null}
          deltaDir={hcChanged ? (hcDiff > 0 ? "up" : "dn") : null}
          meta1="↑ 12 hires Q3" meta1Color="var(--green)" meta2="Plan: 290"
          barColor="var(--blue)" barWidth={80} animDelay={40} isChanged={hcChanged}
        />
        <KpiCard
          label="Total People Cost" value={fmtM(totalCost)}
          baseValue={costChanged ? fmtM(BASE_COST) : null}
          deltaLabel={costChanged ? `${costDiff > 0 ? "↑+" : "↓"}${fmtM(Math.abs(costDiff))}` : null}
          deltaDir={costChanged ? "dn" : null}
          meta1="↑ 4.2% vs Q2" meta1Color="var(--amber)" meta2="Budget $20.8M"
          barColor="var(--amber)" barWidth={65} animDelay={80} isChanged={costChanged}
        />
        <KpiCard
          label="Cost per Employee" value={`$${Math.round(totalCost / totalHC * 1000 / 3)}K`}
          meta1="Annualised avg" meta1Color="var(--ts)"
          barColor="var(--tp)" barWidth={55} animDelay={120}
        />
        <KpiCard
          label="Revenue per Employee" value="$296K"
          meta1="↑ 6.1% vs Q2" meta1Color="var(--green)"
          barColor="var(--green)" barWidth={72} animDelay={160}
        />
      </div>

      {/* HC chart + dept breakdown */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 10 }}>
        <Card className="fade-up" style={{ animationDelay: "200ms" }}>
          <CardHeader title="Headcount by Department" subtitle="Actual vs. plan · Q3 2025" />
          <div style={{ display: "flex", gap: 14, marginBottom: 12 }}>
            {[["#1a1916","Headcount"],["rgba(0,0,0,0.15)","Plan"]].map(([c,l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--ts)" }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
                {l}
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={hcChartData} barCategoryGap="30%">
              <XAxis dataKey="name" tick={{ fontFamily: "DM Sans", fontSize: 11, fill: "#a09d98" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontFamily: "DM Mono", fontSize: 11, fill: "#a09d98" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v, n) => [`${v} people`, n]} />
              <Bar dataKey="Headcount" fill="#1a1916" radius={[3,3,0,0]} />
              <Bar dataKey="Plan"      fill="rgba(0,0,0,0.12)" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="fade-up" style={{ animationDelay: "240ms" }}>
          <CardHeader title="Headcount by Dept" subtitle="Current vs. plan" />
          {depts.map((d, i) => {
            const maxHC = Math.max(...depts.map(x => x.hc));
            return (
              <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--border-light)" }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: "var(--tp)", width: 110, flexShrink: 0 }}>{d.name}</div>
                <div style={{ flex: 1, height: 5, background: "var(--bg)", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(d.hc / maxHC) * 100}%`, background: d.color, borderRadius: 3, transition: "width 0.8s" }} />
                </div>
                <div className="mono" style={{ fontSize: 12, color: "var(--ts)", width: 32, textAlign: "right", flexShrink: 0 }}>{d.hc}</div>
                <div className="mono" style={{ fontSize: 11, color: "var(--tm)", width: 48, textAlign: "right", flexShrink: 0 }}>{fmtM(d.cost)}</div>
              </div>
            );
          })}

          <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--border-light)" }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--tm)", marginBottom: 10 }}>
              Hiring Pipeline
            </div>
            {[
              { dept: "Engineering", open: 8, prog: 5 },
              { dept: "Sales",       open: 4, prog: 3 },
              { dept: "R&D",         open: 3, prog: 1 },
            ].map(h => (
              <div key={h.dept} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid var(--border-light)" }}>
                <span style={{ fontSize: 12, color: "var(--ts)" }}>{h.dept}</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <span style={{ fontSize: 10, background: "var(--blue-light)", color: "var(--blue)", padding: "2px 6px", borderRadius: 4, fontWeight: 500 }}>{h.open} open</span>
                  <span style={{ fontSize: 10, background: "var(--amber-light)", color: "var(--amber)", padding: "2px 6px", borderRadius: 4, fontWeight: 500 }}>{h.prog} in progress</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Trend + Cost composition */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        <Card className="fade-up" style={{ animationDelay: "280ms" }}>
          <CardHeader title="People Cost Trend" subtitle="Monthly · last 6 months" />
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={trendData}>
              <XAxis dataKey="month" tick={{ fontFamily: "DM Sans", fontSize: 11, fill: "#a09d98" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontFamily: "DM Mono", fontSize: 11, fill: "#a09d98" }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}M`} domain={["auto","auto"]} />
              <CartesianGrid stroke="var(--border-light)" vertical={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => [`$${v}M`, "People Cost"]} />
              <Line type="monotone" dataKey="cost" stroke="#1a1916" strokeWidth={2} dot={{ fill: "#1a1916", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="fade-up" style={{ animationDelay: "320ms" }}>
          <CardHeader title="Cost Composition" subtitle="What makes up people cost" />
          {costComposition.map((item, i) => {
            const pct = (item.val / totalCost * 100).toFixed(0);
            const colors = ["#1a1916","#6b6760","#a09d98","#d4cfc8"];
            return (
              <div key={item.name} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <div style={{ width: 7, height: 7, borderRadius: 2, background: colors[i], flexShrink: 0 }} />
                    <span style={{ fontSize: 11, color: "var(--ts)" }}>{item.name}</span>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <span className="mono" style={{ fontSize: 12, color: "var(--ts)" }}>{fmtM(item.val)}</span>
                    <span style={{ fontSize: 11, color: "var(--tm)", width: 32, textAlign: "right" }}>{pct}%</span>
                  </div>
                </div>
                <div style={{ height: 4, background: "var(--bg)", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: colors[i], borderRadius: 2 }} />
                </div>
              </div>
            );
          })}
        </Card>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 14, borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--tm)" }}>
        <div>HRIS + Payroll sync · Last updated 09:41 AM</div>
        <div>{totalHC} employees · 5 departments</div>
      </div>
    </div>
  );
}
