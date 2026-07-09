import React from "react";

export default function Stamp({ label, sub, tone = "brand" }) {
  return (
    <div className={`stamp stamp-${tone}`}>
      <span className="stamp-label">{label}</span>
      {sub && <span className="stamp-sub">{sub}</span>}
    </div>
  );
}
