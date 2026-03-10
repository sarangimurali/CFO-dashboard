// src/utils/format.js

export const fmtM = (n) => {
  const abs = Math.abs(n);
  const sign = n < 0 ? "−" : "";
  return `${sign}$${abs.toFixed(1)}M`;
};

export const fmtDelta = (base, cur, unit, hib) => {
  const d = cur - base;
  const pct = base !== 0 ? (d / Math.abs(base)) * 100 : 0;
  const better = hib ? d > 0 : d < 0;
  const worse  = hib ? d < 0 : d > 0;

  let baseStr, curStr, changeStr;

  if (unit === "$M") {
    baseStr   = fmtM(base);
    curStr    = fmtM(cur);
    changeStr = `${d >= 0 ? "↑ +" : "↓ "}${fmtM(d)} (${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%)`;
  } else if (unit === "%") {
    baseStr   = `${base.toFixed(1)}%`;
    curStr    = `${cur.toFixed(1)}%`;
    changeStr = `${d >= 0 ? "↑ +" : "↓ "}${d.toFixed(1)}pts`;
  } else if (unit === "ppl") {
    baseStr   = `${base} people`;
    curStr    = `${cur} people`;
    changeStr = `${d >= 0 ? "↑ +" : "↓ "}${d}`;
  } else {
    baseStr   = `${base.toFixed(2)}×`;
    curStr    = `${cur.toFixed(2)}×`;
    changeStr = `${d >= 0 ? "+" : ""}${d.toFixed(2)}×`;
  }

  return { baseStr, curStr, changeStr, better, worse, diff: d };
};

export const confColor = (c) =>
  c >= 75 ? "#6fcf97" : c >= 50 ? "#f6ad55" : "#f08080";

export const confLabel = (c) =>
  c >= 75 ? "High confidence" : c >= 50 ? "Medium — treat as directional" : "Low — indicative only";
