// src/App.jsx
import { useState, useCallback } from "react";
import "./index.css";

// Layout
import Header      from "./components/layout/Header";
import TabBar      from "./components/layout/TabBar";
import AIBar       from "./components/layout/AIBar";
import ImpactPanel from "./components/layout/ImpactPanel";

// Pages
import OverviewPage    from "./components/overview/OverviewPage";
import CustomersPage   from "./components/customers/CustomersPage";
import CostCentrePage  from "./components/costcentre/CostCentrePage";
import HeadcountPage   from "./components/headcount/HeadcountPage";

// Services
import { callAI }                                  from "./services/aiService";
import { applyOverviewChanges, applyHeadcountChanges,
         computeOverviewDeltas, computeHCDeltas } from "./services/scenarioEngine";
import { BASE_OVERVIEW, HC_DEPARTMENTS }           from "./data/baseData";

export default function App() {
  // ─── Navigation ─────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState("overview");

  // ─── Scenario state ──────────────────────────────────────────────────
  const [ovState,  setOvState]  = useState(JSON.parse(JSON.stringify(BASE_OVERVIEW)));
  const [hcState,  setHcState]  = useState({ totalHC: 284, totalCost: 21.3, depts: JSON.parse(JSON.stringify(HC_DEPARTMENTS)) });
  const [isScenario,  setIsScenario]  = useState(false);
  const [scenarioLabel, setScenarioLabel] = useState("");

  // ─── AI / impact panel ───────────────────────────────────────────────
  const [loading,    setLoading]    = useState(false);
  const [panelOpen,  setPanelOpen]  = useState(false);
  const [aiResult,   setAiResult]   = useState(null);
  const [deltaCards, setDeltaCards] = useState([]);

  // ─── Query handler (called by AIBar and WorkingPanel recompute) ───────
  const handleQuery = useCallback(async (query) => {
    setLoading(true);
    setPanelOpen(true);
    setAiResult(null);
    setDeltaCards([]);

    try {
      const result = await callAI(activeTab, query);
      setAiResult(result);

      const isReset = result?.changes?.reset === true;

      if (isReset) {
        setOvState(JSON.parse(JSON.stringify(BASE_OVERVIEW)));
        setHcState({ totalHC: 284, totalCost: 21.3, depts: JSON.parse(JSON.stringify(HC_DEPARTMENTS)) });
        setIsScenario(false);
        setScenarioLabel("");
        setDeltaCards([]);
      } else {
        // Apply changes per tab
        if (activeTab === "overview" && result.changes) {
          const newState = applyOverviewChanges(result.changes);
          setOvState(newState);
          setDeltaCards(computeOverviewDeltas(newState));
          setIsScenario(true);
          setScenarioLabel(result.scenario_label || "Scenario");
        } else if (activeTab === "headcount" && result.changes) {
          const newHC = applyHeadcountChanges(result.changes);
          setHcState(newHC);
          setDeltaCards(computeHCDeltas(newHC));
          setIsScenario(true);
          setScenarioLabel(result.scenario_label || "Scenario");
        } else if (activeTab === "customers" || activeTab === "costcentre") {
          // Insight-only tabs: no state mutation, delta cards come from insights
          setDeltaCards([]); // InsightCards rendered from result.insights in ImpactPanel
          if (result.scenario_label) {
            setIsScenario(false); // no data change, no ribbon needed
          }
        }
      }
    } catch (err) {
      setAiResult({
        response: "<strong>Error:</strong> Could not get a response. Check the aiService and try again.",
        scenario_label: "Error",
        working: null,
      });
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  // ─── Reset ────────────────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    setOvState(JSON.parse(JSON.stringify(BASE_OVERVIEW)));
    setHcState({ totalHC: 284, totalCost: 21.3, depts: JSON.parse(JSON.stringify(HC_DEPARTMENTS)) });
    setIsScenario(false);
    setScenarioLabel("");
    setPanelOpen(false);
    setAiResult(null);
    setDeltaCards([]);
  }, []);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
    // Don't close panel — let user see last result
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Header />
      <TabBar activeTab={activeTab} onTabChange={handleTabChange} />
      <AIBar activeTab={activeTab} onQuery={handleQuery} loading={loading} />
      <ImpactPanel
        isOpen={panelOpen}
        loading={loading}
        result={aiResult}
        deltaCards={deltaCards}
        onClose={() => setPanelOpen(false)}
        onQuery={handleQuery}
        isScenario={isScenario}
        onReset={handleReset}
        scenarioLabel={scenarioLabel}
      />

      {/* Pages */}
      {activeTab === "overview"   && <OverviewPage   ovState={ovState}  isScenario={isScenario} />}
      {activeTab === "customers"  && <CustomersPage />}
      {activeTab === "costcentre" && <CostCentrePage />}
      {activeTab === "headcount"  && <HeadcountPage hcState={hcState} isScenario={isScenario} />}
    </div>
  );
}
