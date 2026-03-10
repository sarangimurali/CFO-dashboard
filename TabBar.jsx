// src/components/layout/TabBar.jsx
import { TABS } from "../../data/baseData";

export default function TabBar({ activeTab, onTabChange }) {
  return (
    <div style={{
      background: "var(--surface)",
      borderBottom: "1px solid var(--border)",
      padding: "0 28px",
      display: "flex",
      alignItems: "flex-end",
      gap: 2,
      position: "sticky",
      top: 56,
      zIndex: 290,
    }}>
      {TABS.map(tab => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            style={{
              padding: "12px 18px 11px",
              fontSize: 13,
              fontWeight: isActive ? 600 : 500,
              fontFamily: "DM Sans, sans-serif",
              color: isActive ? "var(--tp)" : "var(--tm)",
              border: "none",
              borderBottom: `2px solid ${isActive ? "var(--tp)" : "transparent"}`,
              background: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 7,
              whiteSpace: "nowrap",
              transition: "all 0.15s",
            }}
          >
            <span style={{ fontSize: 14 }}>{tab.icon}</span>
            {tab.label}
            {tab.badge && (
              <span style={{
                fontSize: 10,
                fontWeight: 600,
                padding: "2px 6px",
                borderRadius: 10,
                background: "var(--red-light)",
                color: "var(--red)",
              }}>
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
