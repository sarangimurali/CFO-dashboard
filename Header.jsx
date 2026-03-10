// src/components/layout/Header.jsx
import { useState } from "react";

export default function Header() {
  const [period, setPeriod] = useState("quarterly");

  return (
    <header style={{
      background: "var(--surface)",
      borderBottom: "1px solid var(--border)",
      padding: "0 28px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: 56,
      position: "sticky",
      top: 0,
      zIndex: 300,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.3px" }}>
          Meridian <span style={{ color: "var(--tm)", fontWeight: 400 }}>Finance</span>
        </div>
        <div style={{ width: 1, height: 18, background: "var(--border)" }} />
        <span style={{ fontSize: 12, color: "var(--ts)" }}>CFO Intelligence Platform</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {/* Period selector */}
        <div style={{ display: "flex", background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 6, overflow: "hidden" }}>
          {["monthly", "quarterly", "annual"].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={{
                padding: "4px 11px",
                fontSize: 12,
                fontFamily: "DM Sans, sans-serif",
                fontWeight: 500,
                border: "none",
                background: period === p ? "var(--surface)" : "transparent",
                color: period === p ? "var(--tp)" : "var(--tm)",
                cursor: "pointer",
                boxShadow: period === p ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                transition: "all 0.15s",
                textTransform: "capitalize",
              }}
            >
              {p.charAt(0).toUpperCase() + p.slice(0, p === "monthly" ? 7 : p === "quarterly" ? 9 : 6)}
            </button>
          ))}
        </div>

        {/* FY selector */}
        <select style={{
          fontFamily: "DM Sans, sans-serif",
          fontSize: 12,
          fontWeight: 500,
          border: "1px solid var(--border)",
          background: "var(--surface)",
          color: "var(--tp)",
          padding: "4px 9px",
          borderRadius: 6,
          cursor: "pointer",
          outline: "none",
        }}>
          <option>FY 2025</option>
          <option>FY 2024</option>
        </select>

        {/* Live badge */}
        <div style={{
          display: "flex", alignItems: "center", gap: 5,
          fontSize: 11, fontWeight: 500, padding: "3px 9px",
          borderRadius: 20, background: "var(--green-light)", color: "var(--green)",
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)", animation: "pulse 2s infinite" }} />
          Live
        </div>
      </div>
    </header>
  );
}
