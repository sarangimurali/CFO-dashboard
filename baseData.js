// src/data/baseData.js

export const BASE_OVERVIEW = {
  revenue: 84.2,
  cash: 31.7,
  ebitda: 22.8,
  variance: -3.2,
  departments: [
    { name: "Engineering",  actual: 14.2, budget: 13.5 },
    { name: "Sales & Mktg", actual: 9.8,  budget: 11.0 },
    { name: "Operations",   actual: 7.1,  budget: 6.8  },
    { name: "G&A",          actual: 4.3,  budget: 4.5  },
    { name: "R&D",          actual: 5.9,  budget: 5.5  },
  ],
  plRows: [
    { label: "Revenue",      q1: 72.1, q2: 74.9, q3: 84.2, trend: "green", pct: "+12%" },
    { label: "COGS",         q1: 28.4, q2: 29.1, q3: 31.8, trend: "amber", pct: "+9%"  },
    { label: "Gross Profit", q1: 43.7, q2: 45.8, q3: 52.4, trend: "green", pct: "+14%" },
    { label: "OpEx",         q1: 31.2, q2: 32.6, q3: 33.8, trend: "amber", pct: "+4%"  },
    { label: "EBITDA",       q1: 18.2, q2: 17.8, q3: 19.2, trend: "green", pct: "+8%"  },
    { label: "Net Income",   q1: 11.4, q2: 10.9, q3: 12.7, trend: "green", pct: "+16%" },
  ],
  inflowMonthly:  [18.2, 19.4, 17.8, 20.1, 21.3, 22.6],
  outflowMonthly: [15.8, 16.2, 17.1, 16.4, 17.9, 18.4],
};

export const CUSTOMERS = [
  { name: "Apex Dynamics",      rev: 12.4, cos: 6.1, churn: "low",  ltv: 340, cac: 18 },
  { name: "NovaTech Corp",      rev: 9.8,  cos: 4.2, churn: "low",  ltv: 290, cac: 22 },
  { name: "Stellar Logistics",  rev: 7.2,  cos: 3.8, churn: "med",  ltv: 210, cac: 19 },
  { name: "Brightfield Group",  rev: 6.4,  cos: 5.9, churn: "high", ltv: 95,  cac: 24 },
  { name: "Crestwood Intl",     rev: 5.8,  cos: 2.9, churn: "low",  ltv: 185, cac: 16 },
  { name: "Pinehurst Holdings", rev: 5.1,  cos: 4.8, churn: "high", ltv: 88,  cac: 21 },
  { name: "Meridian Partners",  rev: 4.9,  cos: 2.1, churn: "low",  ltv: 160, cac: 14 },
  { name: "Solaris Ventures",   rev: 4.2,  cos: 3.1, churn: "med",  ltv: 130, cac: 20 },
  { name: "Irongate Capital",   rev: 3.8,  cos: 4.2, churn: "high", ltv: 72,  cac: 25 },
  { name: "Wavecrest Ltd",      rev: 3.4,  cos: 1.8, churn: "low",  ltv: 120, cac: 15 },
  { name: "Clearfield Tech",    rev: 2.9,  cos: 2.1, churn: "med",  ltv: 95,  cac: 18 },
  { name: "Harborview Systems", rev: 2.6,  cos: 3.1, churn: "med",  ltv: 68,  cac: 23 },
  { name: "Summit Analytics",   rev: 2.2,  cos: 1.2, churn: "low",  ltv: 85,  cac: 12 },
  { name: "Dawnfield Corp",     rev: 1.8,  cos: 1.9, churn: "med",  ltv: 52,  cac: 19 },
  { name: "Vortex Solutions",   rev: 1.4,  cos: 2.1, churn: "high", ltv: 38,  cac: 28 },
];

export const COST_CENTRES = [
  { name: "Engineering",  q2: 13.1, budget: 13.5, actual: 14.2, color: "#1a1916" },
  { name: "Sales & Mktg", q2: 9.4,  budget: 11.0, actual: 9.8,  color: "#6b6760" },
  { name: "Operations",   q2: 6.8,  budget: 6.8,  actual: 7.1,  color: "#a09d98" },
  { name: "G&A",          q2: 4.1,  budget: 4.5,  actual: 4.3,  color: "#c8c4be" },
  { name: "R&D",          q2: 5.6,  budget: 5.5,  actual: 5.9,  color: "#d4cfc8" },
];

export const HC_DEPARTMENTS = [
  { name: "Engineering",  hc: 112, plan: 115, cost: 9.1, color: "#1a1916" },
  { name: "Sales & Mktg", hc: 68,  plan: 72,  cost: 5.2, color: "#6b6760" },
  { name: "Operations",   hc: 54,  plan: 52,  cost: 3.8, color: "#a09d98" },
  { name: "G&A",          hc: 28,  plan: 28,  cost: 1.8, color: "#c8c4be" },
  { name: "R&D",          hc: 22,  plan: 23,  cost: 1.4, color: "#d4cfc8" },
];

export const TABS = [
  {
    id: "overview",
    label: "Overview",
    icon: "◎",
    chips: [
      { label: "Revenue −10%",  query: "What if revenue drops 10%?" },
      { label: "Eng budget +5%", query: "Increase Engineering budget by 5%" },
      { label: "Best case",     query: "Show best case scenario" },
    ],
    placeholder: "Ask anything — e.g. "what if revenue drops 10%?" or "increase Engineering budget by 5%"",
  },
  {
    id: "customers",
    label: "Customer Profitability",
    icon: "◈",
    badge: "3 at risk",
    chips: [
      { label: "Negative margin",  query: "Which customers have negative margin?" },
      { label: "Churn risk",       query: "Show churn risk accounts" },
      { label: "Upsell potential", query: "Which customers have the best upsell potential?" },
    ],
    placeholder: "Ask about customers — e.g. "which customers have negative margin?"",
  },
  {
    id: "costcentre",
    label: "Cost Centre Analysis",
    icon: "◧",
    chips: [
      { label: "Over budget",  query: "Which departments are most over budget?" },
      { label: "R&D −10%",    query: "What if we cut R&D spend by 10%?" },
      { label: "Cost ratio",  query: "What is our cost to revenue ratio?" },
    ],
    placeholder: "Ask about costs — e.g. "which dept is most over budget?"",
  },
  {
    id: "headcount",
    label: "Headcount & People Cost",
    icon: "◉",
    chips: [
      { label: "+5 engineers", query: "What if we hire 5 more engineers?" },
      { label: "HC +8%",       query: "What if total headcount grows 8%?" },
      { label: "Cost per hire", query: "What is cost per employee by department?" },
    ],
    placeholder: "Ask about people — e.g. "what if we hire 5 engineers?"",
  },
];
