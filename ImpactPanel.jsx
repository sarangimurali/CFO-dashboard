// src/components/layout/ImpactPanel.jsx
import { useState } from "react";
import { DeltaCard, InsightCard, ThinkingDots, EmptyImpact } from "../shared/UI";
import { confColor, confLabel } from "../../utils/format";

function WorkingPanel({ working, onRecompute }) {
  const [editedValues, setEditedValues] = useState({});

  if (!working) return null;

  const cc = confColor(working.confidence || 50);
  const cl = confLabel(working.confidence || 50);

  const handleRecompute = () => {
    const changes = (working.assumptions || []).map((a, i) => ({
      ...a,
      value: editedValues[i] ?? a.value,
    }));
    const summary = changes.map(a => `${a.name} = ${a.value}`).join(", ");
    onRecompute(`Recompute the previous scenario with these updated assumptions: ${summary}`);
  };

  return (
    <div style={{ marginTop: 14, borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 12 }}>
      {/* Assumptions */}
      {(working.assumptions || []).length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{
            fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase",
            color: "rgba(255,255,255,0.28)", marginBottom: 8,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            Assumptions used
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }} />
          </div>
          {working.assumptions.map((a, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.05)",
            }}>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", flex: 1 }}>{a.name}</span>
              {a.editable ? (
                <input
                  value={editedValues[i] ?? a.value}
                  onChange={e => setEditedValues(prev => ({ ...prev, [i]: e.target.value }))}
                  style={{
                    fontFamily: "DM Mono, monospace", fontSize: 12,
                    background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: 4, color: "#fff", padding: "2px 7px", width: 90, outline: "none",
                  }}
                />
              ) : (
                <span className="mono" style={{ fontSize: 12, color: "rgba(255,255,255,0.65)" }}>{a.value}</span>
              )}
              <span style={{
                fontSize: 10, color: "rgba(255,255,255,0.22)",
                padding: "1px 6px", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 3,
              }}>
                {a.source || "Estimated"}
              </span>
            </div>
          ))}
          <button
            onClick={handleRecompute}
            style={{
              marginTop: 10,
              background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.7)", fontFamily: "DM Sans, sans-serif",
              fontSize: 11, fontWeight: 500, padding: "4px 12px", borderRadius: 5, cursor: "pointer",
            }}
          >
            ↻ Recompute with my values
          </button>
        </div>
      )}

      {/* Calculation steps */}
      {(working.steps || []).length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{
            fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase",
            color: "rgba(255,255,255,0.28)", marginBottom: 8,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            Step-by-step calculation
            <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }} />
          </div>
          {working.steps.map((step, i) => (
            <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{
                width: 20, height: 20, borderRadius: "50%",
                background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.35)", flexShrink: 0, marginTop: 1,
              }}>
                {i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.38)", marginBottom: 4 }}>{step.label}</div>
                <div style={{
                  fontFamily: "DM Mono, monospace", fontSize: 12,
                  color: "rgba(255,255,255,0.65)",
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 5, padding: "7px 10px", lineHeight: 1.6,
                }}>
                  <span style={{ color: "#a8d8b8" }}>{step.formula}</span>
                  <span style={{ color: "rgba(255,255,255,0.28)" }}> = </span>
                  <span style={{ color: "#fff", fontWeight: 600 }}>{step.result}</span>
                </div>
                {step.note && (
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.28)", fontStyle: "italic", marginTop: 3 }}>
                    {step.note}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confidence */}
      <div>
        <div style={{
          fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase",
          color: "rgba(255,255,255,0.28)", marginBottom: 8,
          display: "flex", alignItems: "center", gap: 8,
        }}>
          Confidence
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.06)" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <div style={{ flex: 1, height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 2, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${working.confidence || 50}%`, background: cc, borderRadius: 2, transition: "width 0.8s" }} />
          </div>
          <span style={{ fontSize: 10, color: cc, whiteSpace: "nowrap" }}>
            {working.confidence || 50}% · {cl}
          </span>
        </div>
        {working.confidence_note && (
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.28)", fontStyle: "italic" }}>
            {working.confidence_note}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ImpactPanel({ isOpen, loading, result, deltaCards, onClose, onQuery, isScenario, onReset, scenarioLabel }) {
  const [showWorking, setShowWorking] = useState(false);

  // Reset working visibility when new result arrives
  if (!loading && result && showWorking === undefined) setShowWorking(false);

  return (
    <>
      {/* Impact panel */}
      {(isOpen || loading) && (
        <div style={{ background: "#1a1916", borderBottom: "2px solid rgba(255,255,255,0.06)" }}>
          <div style={{ padding: "14px 28px 18px" }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", gap: 8 }}>
                Scenario Impact
                {result?.scenario_label && (
                  <span style={{
                    fontSize: 11, fontWeight: 500, padding: "3px 9px", borderRadius: 4,
                    background: "var(--amber-light)", color: "var(--amber)", border: "1px solid var(--amber-border)",
                  }}>
                    {result.scenario_label}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer", fontSize: 14, padding: "2px 6px" }}
              >
                ✕
              </button>
            </div>

            {/* Summary */}
            {loading ? (
              <ThinkingDots />
            ) : (
              result?.response && (
                <div
                  style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", lineHeight: 1.6, marginBottom: 14 }}
                  dangerouslySetInnerHTML={{ __html: result.response.replace(/<strong>/g, '<strong style="color:rgba(255,255,255,0.85)">') }}
                />
              )
            )}

            {/* Delta / Insight cards */}
            {!loading && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(155px, 1fr))", gap: 8 }}>
                {deltaCards.length > 0
                  ? deltaCards.map((d, i) => <DeltaCard key={i} {...d} />)
                  : result?.insights?.length > 0
                    ? result.insights.map((ins, i) => <InsightCard key={i} {...ins} />)
                    : result && <EmptyImpact />
                }
              </div>
            )}

            {/* Show working toggle */}
            {!loading && result?.working && (
              <div style={{ marginTop: 14, borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 12 }}>
                <button
                  onClick={() => setShowWorking(w => !w)}
                  style={{
                    background: "none",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "rgba(255,255,255,0.45)",
                    fontFamily: "DM Sans, sans-serif",
                    fontSize: 11, fontWeight: 500, padding: "4px 12px", borderRadius: 5, cursor: "pointer",
                    display: "inline-flex", alignItems: "center", gap: 6, transition: "all 0.15s",
                  }}
                >
                  <span style={{ display: "inline-block", transition: "transform 0.2s", transform: showWorking ? "rotate(90deg)" : "none" }}>▶</span>
                  {showWorking ? "Hide working" : "Show working — how was this calculated?"}
                </button>
                {showWorking && <WorkingPanel working={result.working} onRecompute={onQuery} />}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Scenario ribbon */}
      {isScenario && (
        <div style={{
          background: "var(--amber-light)",
          borderBottom: "1px solid var(--amber-border)",
          padding: "7px 28px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <span style={{ fontSize: 12, color: "var(--amber)", fontWeight: 600 }}>⚡ Scenario Active</span>
            <span style={{ fontSize: 12, color: "var(--ts)", marginLeft: 8 }}>· {scenarioLabel}</span>
          </div>
          <button
            onClick={onReset}
            style={{
              fontSize: 11, background: "none",
              border: "1px solid var(--amber-border)", color: "var(--amber)",
              borderRadius: 5, padding: "3px 10px", cursor: "pointer",
              fontFamily: "DM Sans, sans-serif",
            }}
          >
            ↩ Reset to Base Case
          </button>
        </div>
      )}
    </>
  );
}
