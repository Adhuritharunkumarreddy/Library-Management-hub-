import React from "react";
import { SPINE_PALETTE } from "../lib/constants.js";

export default function TabNav({ tabs, activeTab, onChange }) {
  return (
    <nav className="drawer-tabs">
      {tabs.map((t, i) => {
        const c = SPINE_PALETTE[i % SPINE_PALETTE.length];
        const isActive = activeTab === t.id;
        return (
          <button
            key={t.id}
            className={`drawer-tab ${isActive ? "active" : ""}`}
            style={isActive ? { "--tab-from": c.from, "--tab-to": c.to } : undefined}
            onClick={() => onChange(t.id)}
          >
            <t.icon size={16} strokeWidth={1.9} />
            {t.label}
          </button>
        );
      })}
    </nav>
  );
}
