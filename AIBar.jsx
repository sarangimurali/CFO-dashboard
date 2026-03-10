// src/components/layout/AIBar.jsx
import { useState, useRef } from "react";
import { TABS } from "../../data/baseData";

export default function AIBar({ activeTab, onQuery, loading }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const tabConfig = TABS.find(t => t.id === activeTab);

  const submit = () => {
    const q = query.trim();
    if (!q || loading) return;
    onQuery(q);
    setQuery("");
  };

  const setChip = (q) => {
    setQuery(q);
    inputRef.current?.focus();
  };

  return (
    <div style={{
      background: "var(--tp)",
      padding: "11px 28px",
      position: "sticky",
      top: 105,
      zIndex: 280,
      display: "flex",
      alignItems: "center",
      gap: 12,
    }}>
      {/* Icon */}
      <div style={{
        width: 26, height: 26,
        background: "rgba(255,255,255,0.10)",
        borderRadius: 7,
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0, fontSize: 12, color: "#fff",
      }}>
        ✦
      </div>

      {/* Input */}
      <div style={{ flex: 1, position: "relative" }}>
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === "Enter" && submit()}
          placeholder={tabConfig?.placeholder || "Ask anything…"}
          disabled={loading}
          style={{
            width: "100%",
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 8,
            color: "#fff",
            fontFamily: "DM Sans, sans-serif",
            fontSize: 13,
            padding: "7px 40px 7px 13px",
            outline: "none",
            opacity: loading ? 0.6 : 1,
          }}
        />
        <button
          onClick={submit}
          disabled={loading}
          style={{
            position: "absolute", right: 7, top: "50%", transform: "translateY(-50%)",
            background: "rgba(255,255,255,0.14)",
            border: "none", borderRadius: 5, color: "#fff",
            width: 24, height: 22,
            cursor: loading ? "default" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11,
          }}
        >
          ↵
        </button>
      </div>

      {/* Chips */}
      <div style={{ display: "flex", gap: 6, flexShrink: 0, overflow: "hidden" }}>
        {tabConfig?.chips?.map(chip => (
          <button
            key={chip.label}
            onClick={() => setChip(chip.query)}
            style={{
              padding: "4px 10px",
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 500,
              fontFamily: "DM Sans, sans-serif",
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.11)",
              color: "rgba(255,255,255,0.55)",
              cursor: "pointer",
              whiteSpace: "nowrap",
              transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.target.style.background = "rgba(255,255,255,0.15)"; e.target.style.color = "rgba(255,255,255,0.9)"; }}
            onMouseLeave={e => { e.target.style.background = "rgba(255,255,255,0.07)"; e.target.style.color = "rgba(255,255,255,0.55)"; }}
          >
            {chip.label}
          </button>
        ))}
        <button
          onClick={() => onQuery("reset")}
          style={{
            padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500,
            fontFamily: "DM Sans, sans-serif",
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.11)",
            color: "rgba(255,255,255,0.55)",
            cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.15s",
          }}
          onMouseEnter={e => { e.target.style.background = "rgba(255,255,255,0.15)"; e.target.style.color = "rgba(255,255,255,0.9)"; }}
          onMouseLeave={e => { e.target.style.background = "rgba(255,255,255,0.07)"; e.target.style.color = "rgba(255,255,255,0.55)"; }}
        >
          ↩ Reset
        </button>
      </div>
    </div>
  );
}
