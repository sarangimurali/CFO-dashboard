/**
 * aiService.js
 * ─────────────────────────────────────────────────────────────────────
 * ABSTRACTION LAYER — this is the ONLY file you replace in Lovable.
 *
 * Contract: callAI(tab, userQuery) → Promise<AIResponse>
 *
 * AIResponse shape:
 * {
 *   response:       string       // human-readable summary (may contain <strong>)
 *   scenario_label: string       // short label e.g. "Revenue −10%"
 *   changes:        object|null  // tab-specific numeric mutations (see below)
 *   insights:       array|null   // customer insight cards (customers tab only)
 *   working: {
 *     assumptions: [{ name, value, source, editable }]
 *     steps:       [{ label, formula, result, note? }]
 *     confidence:  number        // 0–100
 *     confidence_note: string
 *   }
 * }
 *
 * changes shapes per tab:
 *   overview:   { revenue_delta_pct, engineering_budget_delta_pct,
 *                 salesmarketing_budget_delta_pct, operations_budget_delta_pct,
 *                 rnd_budget_delta_pct, ga_budget_delta_pct,
 *                 all_budgets_delta_pct, outflow_delta_pct, reset }
 *   headcount:  { engineering_hires, sales_hires, ops_hires,
 *                 rnd_hires, ga_hires, all_hc_delta_pct, reset }
 *   costcentre: { rnd_delta_pct, engineering_delta_pct, sales_delta_pct,
 *                 ops_delta_pct, ga_delta_pct }
 *   customers:  null (insights array used instead)
 * ─────────────────────────────────────────────────────────────────────
 */

// ─── MOCK RESPONSES ──────────────────────────────────────────────────
// Replace this entire section with a real LLM call in Lovable.
// Keep callAI(tab, query) signature identical.

const MOCK_RESPONSES = {
  overview: {
    reset: {
      response: "Dashboard reset to <strong>base case</strong> — Q3 2025 actuals.",
      scenario_label: "Base Case",
      changes: { reset: true },
      insights: null,
      working: null,
    },
    revenue_down: {
      response: "A <strong>10% revenue decline</strong> would reduce quarterly revenue to <strong>$75.8M</strong>, compress EBITDA margin to <strong>21.3%</strong>, and reduce net cash to <strong>$28.4M</strong>.",
      scenario_label: "Revenue −10%",
      changes: { revenue_delta_pct: -10 },
      insights: null,
      working: {
        assumptions: [
          { name: "Revenue decline", value: "−10%", source: "User input", editable: true },
          { name: "EBITDA flow-through", value: "15% of revenue delta", source: "Historical operating leverage", editable: true },
          { name: "Cash conversion rate", value: "40% of revenue delta", source: "Q3 actuals DSO", editable: true },
        ],
        steps: [
          { label: "New revenue", formula: "$84.2M × (1 − 10%)", result: "$75.8M", note: null },
          { label: "EBITDA margin impact", formula: "22.8% + (−10 × 0.15)", result: "21.3%", note: "Each 1% revenue move shifts margin ~0.15pts" },
          { label: "Cash impact", formula: "$31.7M + ($75.8M − $84.2M) × 40%", result: "$28.4M", note: "40% of incremental revenue converts to cash in quarter" },
          { label: "Absolute EBITDA", formula: "$75.8M × 21.3%", result: "$16.1M", note: "Down from $19.2M" },
        ],
        confidence: 72,
        confidence_note: "Revenue elasticity to EBITDA is based on Q2/Q3 historical pattern. Actual result depends on fixed/variable cost mix (assumed 60/40).",
      },
    },
    eng_up: {
      response: "Increasing the <strong>Engineering budget by 5%</strong> adds <strong>$0.7M</strong> in planned spend, widening the existing overage to <strong>$1.4M</strong> and nudging variance to <strong>−4.1%</strong>.",
      scenario_label: "Eng Budget +5%",
      changes: { engineering_budget_delta_pct: 5 },
      insights: null,
      working: {
        assumptions: [
          { name: "Eng budget increase", value: "+5%", source: "User input", editable: true },
        ],
        steps: [
          { label: "New Eng budget", formula: "$13.5M × 1.05", result: "$14.2M", note: null },
          { label: "Eng variance", formula: "$14.2M actual − $14.2M budget", result: "$0.0M (breakeven)", note: "Actual spend unchanged; budget catches up to actuals" },
          { label: "New total budget", formula: "Previous $41.3M + $0.7M", result: "$42.0M", note: null },
          { label: "New portfolio variance", formula: "($41.3M actual − $42.0M budget) / $42.0M", result: "−1.7%", note: "Improved from −3.2%" },
        ],
        confidence: 95,
        confidence_note: "Pure arithmetic — no estimation required. Budget changes are deterministic.",
      },
    },
    default: {
      response: "Based on current Q3 data, <strong>revenue is $84.2M</strong> against a target of $80M. EBITDA margin of <strong>22.8%</strong> trails the 25% target but improved from Q1.",
      scenario_label: "Q3 Analysis",
      changes: null,
      insights: null,
      working: {
        assumptions: [],
        steps: [
          { label: "Revenue vs target", formula: "$84.2M / $80.0M − 1", result: "+5.3% above target", note: null },
          { label: "EBITDA gap to target", formula: "25.0% − 22.8%", result: "−2.2pts", note: "OpEx running 49.1% of revenue vs 45% target" },
        ],
        confidence: 98,
        confidence_note: "Directly from Q3 actuals — no projections involved.",
      },
    },
  },
  customers: {
    negative_margin: {
      response: "<strong>Irongate Capital</strong> and <strong>Vortex Solutions</strong> have negative gross margins (−10.5% and −50% respectively), costing the business <strong>$1.1M/quarter</strong> combined.",
      scenario_label: "Negative Margin Customers",
      changes: null,
      insights: [
        { customer: "Irongate Capital", finding: "Negative margin: −$0.4M/qtr. CoS $4.2M exceeds revenue $3.8M. LTV:CAC of 2.9× suggests retention value but immediate action needed.", severity: "high" },
        { customer: "Vortex Solutions", finding: "Worst in portfolio: −$0.7M/qtr, LTV:CAC just 1.4×. Recommend pricing renegotiation or exit strategy.", severity: "high" },
        { customer: "Pinehurst Holdings", finding: "Near-negative: 5.9% margin with HIGH churn risk. Combined exposure with Irongate and Vortex = $15.3M revenue at risk.", severity: "high" },
      ],
      working: {
        assumptions: [
          { name: "Margin threshold for action", value: "<10%", source: "CFO policy benchmark", editable: true },
        ],
        steps: [
          { label: "Irongate margin", formula: "($3.8M − $4.2M) / $3.8M", result: "−10.5%", note: null },
          { label: "Vortex margin", formula: "($1.4M − $2.1M) / $1.4M", result: "−50.0%", note: null },
          { label: "Combined quarterly loss", formula: "−$0.4M + (−$0.7M)", result: "−$1.1M/qtr", note: null },
          { label: "Annualised loss", formula: "−$1.1M × 4", result: "−$4.4M/year", note: "Cost of inaction" },
        ],
        confidence: 99,
        confidence_note: "Directly computed from CoS and revenue actuals. No estimation.",
      },
    },
    churn: {
      response: "<strong>3 accounts</strong> are high churn risk: Brightfield Group, Pinehurst Holdings, and Irongate Capital. Combined at-risk revenue is <strong>$16.3M/quarter</strong>.",
      scenario_label: "Churn Risk Accounts",
      changes: null,
      insights: [
        { customer: "Brightfield Group", finding: "High churn, 7.8% margin. At $6.4M/qtr this is your largest at-risk account. Low LTV:CAC of 3.96× makes retention investment borderline.", severity: "high" },
        { customer: "Pinehurst Holdings", finding: "High churn, 5.9% margin, $5.1M/qtr. Two consecutive quarters of declining engagement signals impending churn.", severity: "high" },
        { customer: "Irongate Capital", finding: "Negative margin AND high churn. Losing this account would actually improve portfolio margin by $0.4M/qtr.", severity: "high" },
        { customer: "Stellar Logistics", finding: "Medium churn risk, 47% margin. Worth proactive engagement — $7.2M/qtr at a strong margin is worth protecting.", severity: "med" },
      ],
      working: {
        assumptions: [
          { name: "Churn probability (high)", value: "70% within 2 quarters", source: "Industry SaaS benchmark", editable: true },
          { name: "Recovery cost if churned", value: "$45K CAC per replacement", source: "Your avg CAC", editable: true },
        ],
        steps: [
          { label: "At-risk revenue", formula: "$6.4M + $5.1M + $3.8M + ($7.2M × 30%)", result: "$17.5M expected", note: "Stellar weighted at 30% churn probability" },
          { label: "Expected annual loss (high churn accounts)", formula: "($6.4M + $5.1M + $3.8M) × 70% × 4 quarters", result: "$42.1M annualised risk", note: null },
          { label: "Replacement cost", formula: "3 accounts × avg $45K CAC × 12 prospects needed", result: "$1.6M to replace", note: null },
        ],
        confidence: 55,
        confidence_note: "Churn probability is a benchmark estimate — actual rate depends on contract terms, NPS scores, and usage data not in this dataset.",
      },
    },
    upsell: {
      response: "Upselling <strong>top 5 healthy accounts</strong> by 10–15% could add <strong>$3.5–5.2M</strong> annualised revenue at minimal incremental cost, improving EBITDA by <strong>1.2–1.8pts</strong>.",
      scenario_label: "Upsell Potential",
      changes: null,
      insights: [
        { customer: "Apex Dynamics", finding: "Best upsell candidate: 50.8% margin, low churn, LTV:CAC 18.9×. An additional 15% uplift = $1.86M/qtr incremental revenue.", severity: "low" },
        { customer: "NovaTech Corp", finding: "57% margin (highest in portfolio), low churn. A 10% upsell = $0.98M/qtr at near-zero cost to serve.", severity: "low" },
        { customer: "Crestwood Intl", finding: "50% margin, low churn, under-monetised. Expand contract scope to capture additional $0.5–0.8M/qtr.", severity: "low" },
      ],
      working: {
        assumptions: [
          { name: "Upsell conversion rate", value: "15% of targeted accounts", source: "Industry B2B benchmark", editable: true },
          { name: "Average revenue uplift", value: "12% per converted account", source: "Estimated; replace with actuals", editable: true },
          { name: "Incremental gross margin", value: "72%", source: "High-margin accounts — minimal CoS increase", editable: true },
        ],
        steps: [
          { label: "Target account base revenue", formula: "$12.4M + $9.8M + $5.8M + $4.9M + $3.4M", result: "$36.3M targeted", note: "Top 5 healthy accounts" },
          { label: "Incremental revenue (mid case)", formula: "$36.3M × 12% uplift", result: "$4.4M/year incremental", note: null },
          { label: "Incremental gross profit", formula: "$4.4M × 72% margin", result: "$3.2M", note: "Existing infra absorbs uplift" },
          { label: "EBITDA margin improvement", formula: "$3.2M / ($84.2M + $4.4M)", result: "+3.6pts annualised EBITDA", note: "Quarterly: +0.9pts" },
        ],
        confidence: 60,
        confidence_note: "Upsell conversion rate and uplift % are benchmarks. Replace with your actual cross-sell pipeline data for precision.",
      },
    },
    default: {
      response: "Your customer portfolio has <strong>$58.6M</strong> quarterly revenue across 15 tracked accounts. Average gross margin is <strong>38.4%</strong> with 3 high-churn risk accounts representing <strong>$16.3M</strong> at risk.",
      scenario_label: "Portfolio Overview",
      changes: null,
      insights: [
        { customer: null, finding: "4 customers have margins below 10% — representing $15.7M/qtr revenue but only $0.8M gross profit (5.1% blended).", severity: "high" },
        { customer: null, finding: "Top 3 customers (Apex, NovaTech, Stellar) generate 49.8% of revenue at an average margin of 52% — portfolio is highly concentrated.", severity: "med" },
      ],
      working: { assumptions: [], steps: [], confidence: 99, confidence_note: "Directly from actuals." },
    },
  },
  costcentre: {
    over_budget: {
      response: "<strong>Engineering (+5.2%)</strong>, <strong>Operations (+4.4%)</strong>, and <strong>R&D (+7.3%)</strong> are all over budget. Combined overspend is <strong>$2.0M</strong> against the total $41.3M OpEx.",
      scenario_label: "Over Budget Analysis",
      changes: null,
      insights: null,
      working: {
        assumptions: [],
        steps: [
          { label: "Eng overspend", formula: "$14.2M − $13.5M", result: "+$0.7M (5.2%)", note: null },
          { label: "Ops overspend", formula: "$7.1M − $6.8M", result: "+$0.3M (4.4%)", note: null },
          { label: "R&D overspend", formula: "$5.9M − $5.5M", result: "+$0.4M (7.3%)", note: null },
          { label: "Total overspend", formula: "$0.7M + $0.3M + $0.4M", result: "+$1.4M", note: "Sales and G&A underspend offset: −$0.9M combined" },
          { label: "Net portfolio variance", formula: "$41.3M actual − $41.8M budget", result: "−$0.5M (−1.2% net)", note: null },
        ],
        confidence: 99,
        confidence_note: "Pure arithmetic from actuals vs budget.",
      },
    },
    rnd_cut: {
      response: "Cutting <strong>R&D by 10%</strong> saves <strong>$0.59M/quarter</strong> and brings the department under budget, improving cost/revenue ratio by <strong>0.7pts</strong> to 48.4%.",
      scenario_label: "R&D −10%",
      changes: { rnd_delta_pct: -10 },
      insights: null,
      working: {
        assumptions: [
          { name: "R&D cut", value: "−10%", source: "User input", editable: true },
          { name: "Cost/revenue formula", value: "OpEx / Revenue", source: "Standard definition", editable: false },
        ],
        steps: [
          { label: "New R&D budget", formula: "$5.9M × 90%", result: "$5.3M", note: null },
          { label: "New total OpEx", formula: "$41.3M − $0.59M", result: "$40.7M", note: null },
          { label: "New cost/revenue ratio", formula: "$40.7M / $84.2M", result: "48.3%", note: "Down from 49.1%" },
          { label: "Savings annualised", formula: "$0.59M × 4", result: "$2.4M/year", note: null },
        ],
        confidence: 88,
        confidence_note: "Arithmetic is precise. Caveat: R&D cuts may affect future revenue pipelines — impact not modelled here.",
      },
    },
    default: {
      response: "Total OpEx is <strong>$41.3M</strong> against a $41.8M budget. The cost-to-revenue ratio is <strong>49.1%</strong> — above the 45% target. Engineering is the largest cost centre at 34% of OpEx.",
      scenario_label: "Cost Centre Overview",
      changes: null,
      insights: null,
      working: {
        assumptions: [],
        steps: [
          { label: "Cost/revenue ratio", formula: "$41.3M / $84.2M", result: "49.1%", note: null },
          { label: "Gap to target", formula: "49.1% − 45.0%", result: "+4.1pts", note: "Requires $3.5M OpEx reduction at current revenue" },
          { label: "Eng share of OpEx", formula: "$14.2M / $41.3M", result: "34.4%", note: null },
        ],
        confidence: 99,
        confidence_note: "Directly from actuals.",
      },
    },
  },
  headcount: {
    hire_engineers: {
      response: "Hiring <strong>5 more engineers</strong> adds <strong>$0.4M/quarter</strong> in people cost, raising total to <strong>$21.7M</strong>. Engineering headcount increases to <strong>117</strong>.",
      scenario_label: "+5 Engineers",
      changes: { engineering_hires: 5 },
      insights: null,
      working: {
        assumptions: [
          { name: "Hires", value: "5 engineers", source: "User input", editable: true },
          { name: "Cost per engineer/qtr", value: "$81.3K", source: "Engineering dept avg ($9.1M / 112)", editable: true },
        ],
        steps: [
          { label: "Cost per engineer", formula: "$9.1M / 112 people", result: "$81.3K/person/qtr", note: null },
          { label: "Incremental cost", formula: "5 × $81.3K", result: "$406K/qtr", note: null },
          { label: "New Eng cost", formula: "$9.1M + $0.4M", result: "$9.5M", note: null },
          { label: "New total people cost", formula: "$21.3M + $0.4M", result: "$21.7M", note: null },
          { label: "Annualised cost increase", formula: "$0.4M × 4", result: "$1.6M/year", note: null },
          { label: "Revenue per employee (new)", formula: "$84.2M / 289 employees", result: "$291K/qtr", note: "Down from $296K" },
        ],
        confidence: 90,
        confidence_note: "Cost is arithmetic from current dept avg. Actual cost depends on seniority mix and benefits taken up.",
      },
    },
    hc_growth: {
      response: "An <strong>8% headcount increase</strong> would bring total to <strong>307 people</strong> and raise quarterly people cost by <strong>$1.7M</strong> to <strong>$23.0M</strong>.",
      scenario_label: "HC +8%",
      changes: { all_hc_delta_pct: 8 },
      insights: null,
      working: {
        assumptions: [
          { name: "Growth rate", value: "8%", source: "User input", editable: true },
          { name: "Cost scales linearly", value: "Assumed", source: "Simplification — ignores economies of scale", editable: false },
        ],
        steps: [
          { label: "New headcount", formula: "284 × 1.08", result: "307 people", note: null },
          { label: "New cost", formula: "$21.3M × 1.08", result: "$23.0M", note: null },
          { label: "Cost increase", formula: "$23.0M − $21.3M", result: "+$1.7M/qtr", note: null },
          { label: "Annualised", formula: "$1.7M × 4", result: "+$6.8M/year", note: null },
          { label: "New cost/revenue ratio (people)", formula: "$23.0M / $84.2M", result: "27.3%", note: "Up from 25.3%" },
        ],
        confidence: 82,
        confidence_note: "Linear cost scaling is a simplification. Real hiring includes recruiter fees, onboarding, equipment (~15% premium on first year).",
      },
    },
    default: {
      response: "Total headcount is <strong>284 people</strong> at a quarterly people cost of <strong>$21.3M</strong>. Revenue per employee is <strong>$296K/qtr</strong>. Engineering is the largest dept at 39% of headcount.",
      scenario_label: "Headcount Overview",
      changes: null,
      insights: null,
      working: {
        assumptions: [],
        steps: [
          { label: "Revenue per employee", formula: "$84.2M / 284", result: "$296.5K/qtr", note: null },
          { label: "Avg cost per employee", formula: "$21.3M / 284", result: "$75K/qtr ($300K annualised)", note: null },
          { label: "People cost % of revenue", formula: "$21.3M / $84.2M", result: "25.3%", note: null },
        ],
        confidence: 99,
        confidence_note: "Directly from actuals.",
      },
    },
  },
};

function matchMockResponse(tab, query) {
  const q = query.toLowerCase();
  if (q.includes("reset") || q.includes("base case") || q.includes("clear")) {
    return MOCK_RESPONSES.overview.reset;
  }
  if (tab === "overview") {
    if (q.includes("revenue") && (q.includes("drop") || q.includes("down") || q.includes("fall") || q.includes("10%") || q.includes("-10"))) return MOCK_RESPONSES.overview.revenue_down;
    if (q.includes("engineer") && (q.includes("budget") || q.includes("increase") || q.includes("+5") || q.includes("5%"))) return MOCK_RESPONSES.overview.eng_up;
    return MOCK_RESPONSES.overview.default;
  }
  if (tab === "customers") {
    if (q.includes("negative") || q.includes("loss")) return MOCK_RESPONSES.customers.negative_margin;
    if (q.includes("churn") || q.includes("risk") || q.includes("at risk")) return MOCK_RESPONSES.customers.churn;
    if (q.includes("upsell") || q.includes("cross-sell") || q.includes("potential")) return MOCK_RESPONSES.customers.upsell;
    return MOCK_RESPONSES.customers.default;
  }
  if (tab === "costcentre") {
    if (q.includes("over budget") || q.includes("overspend")) return MOCK_RESPONSES.costcentre.over_budget;
    if (q.includes("r&d") || q.includes("rnd") || q.includes("research")) return MOCK_RESPONSES.costcentre.rnd_cut;
    return MOCK_RESPONSES.costcentre.default;
  }
  if (tab === "headcount") {
    if (q.includes("engineer") && (q.includes("hire") || q.includes("+5") || q.includes("5 more"))) return MOCK_RESPONSES.headcount.hire_engineers;
    if (q.includes("8%") || q.includes("grow") || q.includes("all") || q.includes("total")) return MOCK_RESPONSES.headcount.hc_growth;
    return MOCK_RESPONSES.headcount.default;
  }
  return MOCK_RESPONSES.overview.default;
}

// ─── PUBLIC API — keep this signature when replacing with real LLM ────

/**
 * callAI(tab, userQuery) → Promise<AIResponse>
 *
 * To replace in Lovable:
 *   1. Delete matchMockResponse and MOCK_RESPONSES above.
 *   2. Implement your LLM call below (OpenAI, Anthropic, Supabase edge fn, etc.)
 *   3. Return the same AIResponse shape.
 */
export async function callAI(tab, userQuery) {
  // Simulate network latency
  await new Promise((r) => setTimeout(r, 900 + Math.random() * 600));
  return matchMockResponse(tab, userQuery);
}
