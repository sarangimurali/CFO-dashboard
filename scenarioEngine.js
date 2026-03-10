// src/services/scenarioEngine.js
// Pure functions — no React, no side effects.

import { BASE_OVERVIEW, HC_DEPARTMENTS } from "../data/baseData";

export function applyOverviewChanges(changes) {
  if (!changes || changes.reset) return JSON.parse(JSON.stringify(BASE_OVERVIEW));
  const s = JSON.parse(JSON.stringify(BASE_OVERVIEW));
  const c = changes;

  if (c.revenue_delta_pct != null) {
    const f = 1 + c.revenue_delta_pct / 100;
    s.revenue = +(BASE_OVERVIEW.revenue * f).toFixed(1);
    s.ebitda  = +(BASE_OVERVIEW.ebitda + c.revenue_delta_pct * 0.15).toFixed(1);
    s.cash    = +(BASE_OVERVIEW.cash + (s.revenue - BASE_OVERVIEW.revenue) * 0.4).toFixed(1);
    s.plRows[0].q3 = s.revenue;
    s.plRows[2].q3 = +(BASE_OVERVIEW.plRows[2].q3 * f).toFixed(1);
    s.plRows[4].q3 = +(BASE_OVERVIEW.plRows[4].q3 * (1 + c.revenue_delta_pct * 0.008)).toFixed(1);
    s.plRows[5].q3 = +(BASE_OVERVIEW.plRows[5].q3 * (1 + c.revenue_delta_pct * 0.012)).toFixed(1);
    s.inflowMonthly = BASE_OVERVIEW.inflowMonthly.map(v => +(v * f).toFixed(1));
  }

  if (c.outflow_delta_pct != null) {
    const f = 1 + c.outflow_delta_pct / 100;
    const totalOutflow = BASE_OVERVIEW.outflowMonthly.reduce((a, b) => a + b, 0);
    s.cash = +(s.cash - totalOutflow * (f - 1) * 0.8).toFixed(1);
    s.outflowMonthly = BASE_OVERVIEW.outflowMonthly.map(v => +(v * f).toFixed(1));
  }

  const deptKeys = ["engineering", "salesmarketing", "operations", "ga", "rnd"];
  deptKeys.forEach((k, i) => {
    const key = `${k}_budget_delta_pct`;
    if (c[key] != null)
      s.departments[i].budget = +(BASE_OVERVIEW.departments[i].budget * (1 + c[key] / 100)).toFixed(1);
  });

  if (c.all_budgets_delta_pct != null) {
    s.departments = s.departments.map((d, i) => ({
      ...d,
      budget: +(BASE_OVERVIEW.departments[i].budget * (1 + c.all_budgets_delta_pct / 100)).toFixed(1),
    }));
  }

  const totalActual = s.departments.reduce((a, d) => a + d.actual, 0);
  const totalBudget = s.departments.reduce((a, d) => a + d.budget, 0);
  s.variance = +((totalActual - totalBudget) / totalBudget * 100).toFixed(1);

  return s;
}

export function applyHeadcountChanges(changes) {
  const base = {
    totalHC: 284,
    totalCost: 21.3,
    depts: JSON.parse(JSON.stringify(HC_DEPARTMENTS)),
  };
  if (!changes || changes.reset) return base;

  const s = JSON.parse(JSON.stringify(base));
  const deptMap = { engineering: 0, sales: 1, ops: 2, rnd: 3, ga: 4 };

  Object.entries(deptMap).forEach(([k, i]) => {
    const hires = changes[`${k}_hires`];
    if (hires) {
      const costPer = s.depts[i].cost / s.depts[i].hc;
      s.depts[i].hc += hires;
      s.depts[i].cost = +(s.depts[i].cost + hires * costPer).toFixed(1);
    }
  });

  if (changes.all_hc_delta_pct != null) {
    const f = 1 + changes.all_hc_delta_pct / 100;
    s.depts = s.depts.map(d => ({ ...d, hc: Math.round(d.hc * f), cost: +(d.cost * f).toFixed(1) }));
  }

  s.totalHC   = s.depts.reduce((a, d) => a + d.hc, 0);
  s.totalCost = +s.depts.reduce((a, d) => a + d.cost, 0).toFixed(1);
  return s;
}

export function computeOverviewDeltas(scenarioState) {
  const deltas = [];
  const pairs = [
    { label: "Revenue",       base: BASE_OVERVIEW.revenue,  cur: scenarioState.revenue,  unit: "$M", hib: true  },
    { label: "Net Cash",      base: BASE_OVERVIEW.cash,     cur: scenarioState.cash,     unit: "$M", hib: true  },
    { label: "EBITDA Margin", base: BASE_OVERVIEW.ebitda,   cur: scenarioState.ebitda,   unit: "%",  hib: true  },
    { label: "Bdgt Variance", base: BASE_OVERVIEW.variance, cur: scenarioState.variance, unit: "%",  hib: false },
  ];
  pairs.forEach(p => { if (Math.abs(p.cur - p.base) > 0.04) deltas.push(p); });
  scenarioState.departments.forEach((d, i) => {
    const base = BASE_OVERVIEW.departments[i].budget;
    if (Math.abs(d.budget - base) > 0.04)
      deltas.push({ label: `${d.name} Budget`, base, cur: d.budget, unit: "$M", hib: true });
  });
  return deltas;
}

export function computeHCDeltas(scenarioHC) {
  const deltas = [];
  if (Math.abs(scenarioHC.totalHC - 284) > 0)
    deltas.push({ label: "Headcount", base: 284, cur: scenarioHC.totalHC, unit: "ppl", hib: true });
  if (Math.abs(scenarioHC.totalCost - 21.3) > 0.04)
    deltas.push({ label: "People Cost", base: 21.3, cur: scenarioHC.totalCost, unit: "$M", hib: false });
  scenarioHC.depts.forEach((d, i) => {
    if (Math.abs(d.hc - HC_DEPARTMENTS[i].hc) > 0)
      deltas.push({ label: `${d.name} HC`, base: HC_DEPARTMENTS[i].hc, cur: d.hc, unit: "ppl", hib: true });
  });
  return deltas;
}
