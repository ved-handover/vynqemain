import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  ComposedChart, ReferenceLine, PieChart, Pie, Cell
} from "recharts";

// ─── DESIGN TOKENS ──────────────────────────────────────────────────────────
const T = {
  // Calm, warm-neutral palette — muted sage / slate
  bg:        "#F2F2EF",        // warm off-white
  bgDeep:    "#EAEAE6",        // slightly deeper for inset
  card:      "#FAFAF8",        // near-white cards
  cardAlt:   "#FFFFFF",
  border:    "rgba(0,0,0,0.07)",
  borderMed: "rgba(0,0,0,0.10)",

  // Accent — deep slate-blue (calm, professional)
  accent:    "#2B3A52",        // primary action
  accentMid: "#3D5275",
  accentSoft:"rgba(43,58,82,0.08)",

  // Semantic
  green:     "#2D6A4F",
  greenSoft: "rgba(45,106,79,0.10)",
  red:       "#9B2226",
  redSoft:   "rgba(155,34,38,0.09)",
  amber:     "#AA6320",
  amberSoft: "rgba(170,99,32,0.09)",
  blue:      "#1D4E89",
  blueSoft:  "rgba(29,78,137,0.09)",

  // Text
  text:      "#1A1A1A",
  textSec:   "#666660",
  textMut:   "#AAAAAA",
  textInv:   "#FAFAF8",

  // Sidebar
  sidebar:   "#1A1F2B",
  sidebarBorder: "rgba(255,255,255,0.05)",
};

// ─── TYPOGRAPHY — Syne (display) + DM Sans (body) ────────────────────────────
const GLOBAL_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { font-size: 14px; }
  body {
    font-family: 'DM Sans', system-ui, sans-serif;
    background: ${T.bg};
    color: ${T.text};
    -webkit-font-smoothing: antialiased;
  }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); border-radius: 2px; }
  button { font-family: inherit; cursor: pointer; border: none; background: none; }
  input, select, textarea { font-family: inherit; }
  a { text-decoration: none; color: inherit; }

  /* Cards */
  .card {
    background: ${T.card};
    border: 1px solid ${T.border};
    border-radius: 12px;
  }
  .card-hover {
    transition: box-shadow 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
  }
  .card-hover:hover {
    box-shadow: 0 4px 20px rgba(0,0,0,0.06);
    border-color: ${T.borderMed};
    transform: translateY(-1px);
  }

  /* Nav items */
  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 12.5px;
    font-weight: 400;
    letter-spacing: 0.01em;
    color: rgba(255,255,255,0.38);
    transition: background 0.14s ease, color 0.14s ease;
    white-space: nowrap;
    overflow: hidden;
  }
  .nav-item:hover { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.75); }
  .nav-item.active {
    background: rgba(255,255,255,0.10);
    color: #FFFFFF;
    font-weight: 500;
  }
  .nav-item .nav-icon { flex-shrink: 0; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; }

  /* Badges */
  .badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 100px;
    font-size: 10.5px;
    font-weight: 500;
    letter-spacing: 0.03em;
  }
  .badge-green  { background: ${T.greenSoft}; color: ${T.green}; }
  .badge-red    { background: ${T.redSoft}; color: ${T.red}; }
  .badge-amber  { background: ${T.amberSoft}; color: ${T.amber}; }
  .badge-blue   { background: ${T.blueSoft}; color: ${T.blue}; }
  .badge-gray   { background: rgba(0,0,0,0.05); color: ${T.textSec}; }
  .badge-accent { background: ${T.accentSoft}; color: ${T.accent}; }

  /* Buttons */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
    transition: all 0.14s ease;
    cursor: pointer;
    border: none;
    letter-spacing: 0.01em;
  }
  .btn-primary { background: ${T.accent}; color: #fff; }
  .btn-primary:hover { background: ${T.accentMid}; }
  .btn-secondary { background: ${T.cardAlt}; color: ${T.text}; border: 1px solid ${T.border}; }
  .btn-secondary:hover { background: ${T.bgDeep}; border-color: ${T.borderMed}; }
  .btn-ghost { background: transparent; color: ${T.textSec}; }
  .btn-ghost:hover { background: rgba(0,0,0,0.04); color: ${T.text}; }

  /* Inputs */
  .input {
    display: block;
    width: 100%;
    padding: 7px 11px;
    border: 1px solid ${T.border};
    border-radius: 8px;
    font-size: 12.5px;
    color: ${T.text};
    background: ${T.cardAlt};
    outline: none;
    transition: border-color 0.14s ease, box-shadow 0.14s ease;
    letter-spacing: 0.01em;
  }
  .input:focus { border-color: ${T.accent}; box-shadow: 0 0 0 3px ${T.accentSoft}; }
  .input::placeholder { color: ${T.textMut}; }

  .select {
    display: block;
    padding: 7px 26px 7px 11px;
    border: 1px solid ${T.border};
    border-radius: 8px;
    font-size: 12.5px;
    color: ${T.text};
    background: ${T.cardAlt} url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath fill='%23999' d='M5 7L1 3h8z'/%3E%3C/svg%3E") no-repeat right 9px center;
    outline: none;
    appearance: none;
    cursor: pointer;
    transition: border-color 0.14s;
    letter-spacing: 0.01em;
  }
  .select:focus { border-color: ${T.accent}; }

  /* Tables */
  .table-wrapper { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  thead th {
    padding: 10px 14px;
    text-align: left;
    font-size: 10px;
    font-weight: 600;
    font-family: 'Syne', sans-serif;
    color: ${T.textMut};
    text-transform: uppercase;
    letter-spacing: 0.1em;
    background: ${T.bg};
    border-bottom: 1px solid ${T.border};
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
  }
  thead th:hover { background: ${T.bgDeep}; color: ${T.textSec}; }
  tbody tr { border-bottom: 1px solid rgba(0,0,0,0.04); transition: background 0.1s; }
  tbody tr:last-child { border-bottom: none; }
  tbody tr:hover { background: rgba(0,0,0,0.02); }
  tbody td { padding: 11px 14px; font-size: 12.5px; color: ${T.text}; }
  td.muted { color: ${T.textSec}; }
  td.mono { font-family: 'DM Mono', monospace; font-size: 11.5px; color: ${T.textSec}; }

  /* Tag filters */
  .tag-filter {
    padding: 5px 13px;
    border-radius: 100px;
    font-size: 11.5px;
    font-weight: 500;
    cursor: pointer;
    border: 1px solid ${T.border};
    background: ${T.cardAlt};
    color: ${T.textSec};
    transition: all 0.14s;
    white-space: nowrap;
    letter-spacing: 0.01em;
  }
  .tag-filter:hover { border-color: ${T.accent}; color: ${T.accent}; background: ${T.accentSoft}; }
  .tag-filter.active { background: ${T.accent}; color: #fff; border-color: ${T.accent}; }

  /* Progress */
  .progress-track {
    height: 3px; border-radius: 100px;
    background: rgba(0,0,0,0.07); overflow: hidden;
  }
  .progress-fill { height: 100%; border-radius: 100px; transition: width 0.8s cubic-bezier(0.4,0,0.2,1); }

  /* Drawer */
  .drawer-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.25); z-index: 100;
    animation: fadeIn 0.15s ease; backdrop-filter: blur(2px);
  }
  .drawer {
    position: fixed; right: 0; top: 0; bottom: 0;
    width: 440px; background: ${T.cardAlt}; z-index: 101;
    box-shadow: -8px 0 40px rgba(0,0,0,0.10);
    display: flex; flex-direction: column;
    animation: slideInRight 0.22s cubic-bezier(0.22,1,0.36,1);
    overflow: hidden;
  }

  /* Modal */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.3); z-index: 200;
    display: flex; align-items: center; justify-content: center;
    animation: fadeIn 0.15s ease; backdrop-filter: blur(3px);
  }
  .modal {
    background: ${T.cardAlt}; border-radius: 14px; padding: 28px;
    width: 480px; max-width: 90vw;
    box-shadow: 0 24px 80px rgba(0,0,0,0.14);
    animation: scaleIn 0.18s cubic-bezier(0.22,1,0.36,1);
  }

  /* Tooltip */
  .tooltip-box {
    background: ${T.accent}; border-radius: 8px; padding: 9px 13px;
    font-size: 11.5px; color: #fff;
    box-shadow: 0 4px 16px rgba(0,0,0,0.18); pointer-events: none;
    font-family: 'DM Sans', sans-serif;
  }

  /* Section headers */
  .section-header {
    font-family: 'Syne', sans-serif;
    font-size: 9.5px;
    font-weight: 600;
    color: rgba(255,255,255,0.25);
    text-transform: uppercase;
    letter-spacing: 0.12em;
    padding: 0 12px;
    margin: 18px 0 5px;
  }

  .divider { height: 1px; background: ${T.border}; }

  /* Signal card */
  .signal-card {
    padding: 12px 14px;
    border-radius: 8px;
    background: ${T.cardAlt};
    border: 1px solid ${T.border};
    transition: box-shadow 0.14s, transform 0.14s;
  }
  .signal-card:hover { box-shadow: 0 3px 12px rgba(0,0,0,0.07); transform: translateY(-1px); }

  .timeline-line {
    position: absolute; left: 15px; top: 24px; bottom: 0; width: 1px;
    background: ${T.border};
  }

  /* KPI stat */
  .stat-value {
    font-family: 'Syne', sans-serif;
    font-size: 30px;
    font-weight: 700;
    color: ${T.text};
    letter-spacing: -0.03em;
    line-height: 1;
  }

  /* Notif dot */
  .notif-dot {
    position: absolute; top: 6px; right: 6px;
    width: 6px; height: 6px; border-radius: 50%;
    background: ${T.red}; border: 1.5px solid ${T.card};
  }

  /* Keyframes */
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
  @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulseRing {
    0%, 100% { opacity: 0.3; transform: scale(1); }
    50% { opacity: 0.6; transform: scale(1.15); }
  }
  .animate-up { animation: slideUp 0.24s cubic-bezier(0.22,1,0.36,1) both; }

  /* Grain texture overlay on bg */
  .grain::after {
    content: '';
    position: fixed; inset: 0; pointer-events: none; z-index: 9999;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.025'/%3E%3C/svg%3E");
    background-size: 200px 200px;
    opacity: 0.4;
  }

  /* Pulse dot for live status */
  .live-dot {
    width: 7px; height: 7px; border-radius: 50%;
    background: ${T.green};
    position: relative;
  }
  .live-dot::after {
    content: '';
    position: absolute; inset: -3px;
    border-radius: 50%;
    background: ${T.green};
    opacity: 0.25;
    animation: pulseRing 2s ease-in-out infinite;
  }
`;

// ─── DATA ────────────────────────────────────────────────────────────────────
const DATA = {
  timeline: [
    { t: "W1", approved: 312, rejected: 48, escalated: 22, stability: 88 },
    { t: "W2", approved: 298, rejected: 61, escalated: 18, stability: 84 },
    { t: "W3", approved: 344, rejected: 39, escalated: 25, stability: 91 },
    { t: "W4", approved: 388, rejected: 52, escalated: 30, stability: 89 },
    { t: "W5", approved: 362, rejected: 44, escalated: 19, stability: 93 },
    { t: "W6", approved: 401, rejected: 37, escalated: 14, stability: 96 },
    { t: "W7", approved: 419, rejected: 55, escalated: 21, stability: 92 },
    { t: "W8", approved: 433, rejected: 42, escalated: 16, stability: 94 },
  ],
  stabilityTrend: [
    { t: "May 12", score: 88, baseline: 85 },
    { t: "May 13", score: 84, baseline: 85 },
    { t: "May 14", score: 91, baseline: 85 },
    { t: "May 15", score: 89, baseline: 85 },
    { t: "May 16", score: 93, baseline: 85 },
    { t: "May 17", score: 96, baseline: 85 },
    { t: "May 18", score: 94, baseline: 85 },
  ],
  driftTrend: [
    { t: "W1", approval: 72, rejection: 12, variance: 14 },
    { t: "W2", approval: 68, rejection: 15, variance: 18 },
    { t: "W3", approval: 75, rejection: 10, variance: 12 },
    { t: "W4", approval: 79, rejection: 13, variance: 15 },
    { t: "W5", approval: 77, rejection: 11, variance: 11 },
    { t: "W6", approval: 83, rejection: 9, variance: 9 },
    { t: "W7", approval: 80, rejection: 14, variance: 13 },
    { t: "W8", approval: 82, rejection: 10, variance: 10 },
  ],
  clients: [
    { id: "N", name: "Neocred",   decisions: "8,562,341", stability: 82, context: 89, reasoning: 92, signals: 26, token: 97.8, tokenTrend: [88,86,90,82,85,83,82], status: "drifting" },
    { id: "F", name: "FinAxis",   decisions: "4,982,771", stability: 88, context: 92, reasoning: 95, signals: 14, token: 98.6, tokenTrend: [90,91,89,92,94,90,88], status: "stable" },
    { id: "C", name: "CredMiles", decisions: "3,145,920", stability: 90, context: 93, reasoning: 94, signals: 9,  token: 99.1, tokenTrend: [88,90,91,92,90,91,90], status: "stable" },
    { id: "L", name: "LendSure",  decisions: "1,766,860", stability: 78, context: 87, reasoning: 90, signals: 31, token: 96.2, tokenTrend: [82,80,79,78,77,80,78], status: "alert" },
  ],
  signals: [
    { id: "SIG-001", type: "High Drift Detected", desc: "Neocred — New to Credit segment showing significant deviation from historical pattern.", sev: "High", time: "2m ago", product: "Neocred", status: "open" },
    { id: "SIG-002", type: "Context Variance", desc: "Increase in missing income data across Tier 2 & Tier 3 cities.", sev: "Medium", time: "15m ago", product: "Multi-client", status: "open" },
    { id: "SIG-003", type: "Reasoning Quality Degraded", desc: "Lower reasoning strength in personal loan product decisions.", sev: "Medium", time: "32m ago", product: "FinAxis", status: "reviewing" },
    { id: "SIG-004", type: "Continuity Break Detected", desc: "State transition gap identified in FinAxis application workflow.", sev: "Low", time: "1h ago", product: "FinAxis", status: "reviewing" },
    { id: "SIG-005", type: "Interrupted Flow", desc: "Decision chain broken at validation stage — ms-4 → ec-1", sev: "High", time: "4m ago", product: "Neocred", status: "open" },
    { id: "SIG-006", type: "Missing Information", desc: "ec-3 context payload incomplete — 2 required fields absent", sev: "Medium", time: "37m ago", product: "CredMiles", status: "open" },
    { id: "SIG-007", type: "Drift Detected", desc: "Approval pattern shifted +14% from 28-day baseline", sev: "Medium", time: "1h ago", product: "LendSure", status: "reviewing" },
    { id: "SIG-008", type: "Stability Decrease", desc: "Session continuity score dropped below threshold (82%)", sev: "Low", time: "3h ago", product: "LendSure", status: "resolved" },
  ],
  decisions: [
    { id: "DEC-20041", type: "Approval", ts: "2024-11-14 09:22", segment: "Retail / SMB", outcome: "Approved", status: "Verified", product: "ms-4", confidence: 0.94 },
    { id: "DEC-20040", type: "Escalation", ts: "2024-11-14 09:18", segment: "Enterprise", outcome: "Escalated", status: "Incomplete", product: "ec-1", confidence: 0.71 },
    { id: "DEC-20039", type: "Rejection", ts: "2024-11-14 09:14", segment: "Government", outcome: "Rejected", status: "Verified", product: "ms-5", confidence: 0.88 },
    { id: "DEC-20038", type: "Approval", ts: "2024-11-14 09:09", segment: "Retail / SMB", outcome: "Approved", status: "Interrupted", product: "ec-3", confidence: 0.62 },
    { id: "DEC-20037", type: "Approval", ts: "2024-11-14 09:04", segment: "Enterprise", outcome: "Approved", status: "Verified", product: "ms-4", confidence: 0.91 },
    { id: "DEC-20036", type: "Rejection", ts: "2024-11-14 08:58", segment: "Healthcare", outcome: "Rejected", status: "Verified", product: "ec-1", confidence: 0.87 },
    { id: "DEC-20035", type: "Escalation", ts: "2024-11-14 08:51", segment: "Retail / SMB", outcome: "Escalated", status: "Incomplete", product: "ms-2", confidence: 0.68 },
    { id: "DEC-20034", type: "Approval", ts: "2024-11-14 08:44", segment: "Enterprise", outcome: "Approved", status: "Verified", product: "ec-5", confidence: 0.93 },
    { id: "DEC-20033", type: "Rejection", ts: "2024-11-14 08:37", segment: "Government", outcome: "Rejected", status: "Verified", product: "ms-4", confidence: 0.89 },
    { id: "DEC-20032", type: "Approval", ts: "2024-11-14 08:29", segment: "Healthcare", outcome: "Approved", status: "Interrupted", product: "ec-3", confidence: 0.55 },
    { id: "DEC-20031", type: "Approval", ts: "2024-11-14 08:22", segment: "Retail / SMB", outcome: "Approved", status: "Verified", product: "ms-5", confidence: 0.96 },
    { id: "DEC-20030", type: "Rejection", ts: "2024-11-14 08:14", segment: "Enterprise", outcome: "Rejected", status: "Verified", product: "ec-1", confidence: 0.82 },
  ],
  contexts: [
    { id: "CTX-001", product: "ms-4", type: "Attribution", ts: "2024-11-14 09:22", status: "complete", fields: 12, missing: 0, decisions: 88 },
    { id: "CTX-002", product: "ec-1", type: "Revenue", ts: "2024-11-14 09:18", status: "complete", fields: 10, missing: 0, decisions: 76 },
    { id: "CTX-003", product: "ms-2", type: "Engagement", ts: "2024-11-14 08:44", status: "partial", fields: 9, missing: 2, decisions: 63 },
    { id: "CTX-004", product: "ec-3", type: "Checkout", ts: "2024-11-14 08:37", status: "incomplete", fields: 8, missing: 3, decisions: 41 },
    { id: "CTX-005", product: "ms-5", type: "Transparency", ts: "2024-11-14 08:22", status: "complete", fields: 11, missing: 0, decisions: 49 },
    { id: "CTX-006", product: "ec-5", type: "Behavioral", ts: "2024-11-14 08:14", status: "partial", fields: 9, missing: 1, decisions: 55 },
  ],
  auditLog: [
    { id: "AUD-001", time: "10:15 AM", type: "System Change", desc: "Signal logic updated for drift detection (v1.4.2) by Vynqe Team", actor: "Vynqe Team", category: "System Change" },
    { id: "AUD-002", time: "09:40 AM", type: "Deployment", desc: "Reasoning engine v3.2 deployed by ML Platform", actor: "ML Platform", category: "Deployment" },
    { id: "AUD-003", time: "08:55 AM", type: "Client Onboarding", desc: "New client FinAxis onboarded by System", actor: "System", category: "System Change" },
    { id: "AUD-004", time: "07:30 AM", type: "Pipeline Update", desc: "Data pipeline latency resolved for Neocred by Data Ops", actor: "Data Ops", category: "Flow Validation" },
    { id: "AUD-005", time: "Yesterday 23:44", type: "Flow Validation", desc: "Nightly validation run completed — 0 critical failures", actor: "System", category: "Flow Validation" },
    { id: "AUD-006", time: "Yesterday 18:11", type: "Policy Change", desc: "Approval floor confidence raised from 0.60 → 0.65", actor: "Admin", category: "Policy Change" },
    { id: "AUD-007", time: "Yesterday 14:30", type: "Rule Update", desc: "Healthcare segment exclusion list updated with 4 new codes", actor: "Admin", category: "Rule Update" },
    { id: "AUD-008", time: "Yesterday 09:00", type: "System Change", desc: "Scheduled backup completed — all decision logs archived", actor: "System", category: "System Change" },
  ],
  reports: [
    { id: "RPT-001", name: "Weekly Operational Review", desc: "Decision volume, stability metrics, and flow completeness summary", generated: "2024-11-14 06:00", format: "PDF", size: "2.4 MB", type: "operational" },
    { id: "RPT-002", name: "Drift Analysis Report", desc: "Segment-level drift patterns and variance analysis for last 28 days", generated: "2024-11-13 18:00", format: "PDF", size: "1.8 MB", type: "analytical" },
    { id: "RPT-003", name: "Audit Trail Export", desc: "Complete audit log with all policy changes, rule updates, and system events", generated: "2024-11-13 12:00", format: "CSV", size: "4.1 MB", type: "compliance" },
    { id: "RPT-004", name: "Decision Flow Traceability", desc: "Full flow traceability report for decision continuity verification", generated: "2024-11-12 18:00", format: "PDF", size: "3.2 MB", type: "compliance" },
    { id: "RPT-005", name: "Signal Summary Report", desc: "All signals raised in the reporting period with resolution status", generated: "2024-11-12 12:00", format: "PDF", size: "1.2 MB", type: "operational" },
    { id: "RPT-006", name: "Integration Health Report", desc: "Connection status, sync latency, and error rates for all integrations", generated: "2024-11-11 18:00", format: "PDF", size: "0.9 MB", type: "technical" },
  ],
  integrations: [
    { id: "INT-001", name: "Salesforce CRM", type: "CRM", status: "connected", health: "healthy", lastSync: "2 min ago", syncFreq: "Every 5 min", records: 12440 },
    { id: "INT-002", name: "Segment CDP", type: "CDP", status: "connected", health: "healthy", lastSync: "4 min ago", syncFreq: "Real-time", records: 88230 },
    { id: "INT-003", name: "Snowflake DWH", type: "Data Warehouse", status: "connected", health: "degraded", lastSync: "18 min ago", syncFreq: "Every 15 min", records: 204100 },
    { id: "INT-004", name: "Looker BI", type: "BI Tool", status: "connected", health: "healthy", lastSync: "12 min ago", syncFreq: "Every 30 min", records: 3210 },
    { id: "INT-005", name: "Workday HR", type: "HR System", status: "disconnected", health: "offline", lastSync: "3 days ago", syncFreq: "Daily", records: 0 },
    { id: "INT-006", name: "Jira Projects", type: "Project Mgmt", status: "connected", health: "healthy", lastSync: "1 min ago", syncFreq: "Every 10 min", records: 1088 },
  ],
  products: [
    { id: "ms-4", name: "Campaign-to-Conversion Attribution", flows: 88, stability: 94, status: "stable" },
    { id: "ec-1", name: "Messaging-to-Revenue Attribution", flows: 76, stability: 91, status: "stable" },
    { id: "ms-2", name: "Microsite Engagement Intelligence", flows: 63, stability: 87, status: "drifting" },
    { id: "ec-5", name: "Behavioral Decision Context", flows: 55, stability: 82, status: "drifting" },
    { id: "ms-5", name: "Decision Transparency", flows: 49, stability: 96, status: "stable" },
    { id: "ec-3", name: "Checkout Experience Insight", flows: 41, stability: 79, status: "alert" },
  ],
  tokenData: [
    { name: "Active Tokens", value: 18224, color: T.green },
    { name: "Verified States", value: 3841, color: T.blue },
    { name: "Broken Chains", value: 312, color: T.red },
    { name: "Invalid Transitions", value: 189, color: T.amber },
  ],
  pipelineHealth: [
    { label: "Ingestion", status: "Healthy", icon: "↓" },
    { label: "Validation", status: "Healthy", icon: "✓" },
    { label: "Processing", status: "Healthy", icon: "⚙" },
    { label: "Storage", status: "Healthy", icon: "□" },
    { label: "Serving", status: "Healthy", icon: "→" },
  ],
};

// ─── ICON COMPONENTS ─────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    overview: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1.5" stroke={color} strokeWidth="1.4"/><rect x="9" y="1" width="6" height="6" rx="1.5" stroke={color} strokeWidth="1.4"/><rect x="1" y="9" width="6" height="6" rx="1.5" stroke={color} strokeWidth="1.4"/><rect x="9" y="9" width="6" height="6" rx="1.5" stroke={color} strokeWidth="1.4"/></svg>,
    clients: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><circle cx="6" cy="5" r="2.5" stroke={color} strokeWidth="1.4"/><path d="M1 13c0-2.761 2.239-5 5-5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/><circle cx="11" cy="5" r="2" stroke={color} strokeWidth="1.4"/><path d="M11 10c1.933 0 3.5 1.567 3.5 3.5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    continuity: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><circle cx="4" cy="8" r="2" stroke={color} strokeWidth="1.4"/><circle cx="12" cy="8" r="2" stroke={color} strokeWidth="1.4"/><path d="M6 8h4" stroke={color} strokeWidth="1.4"/><path d="M1 8H2M14 8h1" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    context: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><rect x="1" y="2" width="14" height="12" rx="2" stroke={color} strokeWidth="1.4"/><path d="M5 6h6M5 9h4" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    signals: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M8 2v2M8 12v2M2 8h2M12 8h2" stroke={color} strokeWidth="1.4" strokeLinecap="round"/><circle cx="8" cy="8" r="3" stroke={color} strokeWidth="1.4"/></svg>,
    pipeline: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><rect x="1" y="4" width="4" height="8" rx="1" stroke={color} strokeWidth="1.4"/><rect x="6" y="2" width="4" height="12" rx="1" stroke={color} strokeWidth="1.4"/><rect x="11" y="5" width="4" height="7" rx="1" stroke={color} strokeWidth="1.4"/></svg>,
    changes: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M3 3h10v2L9 9v4l-2-1V9L3 5V3z" stroke={color} strokeWidth="1.4" strokeLinejoin="round"/></svg>,
    reports: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><rect x="2" y="1" width="10" height="14" rx="1.5" stroke={color} strokeWidth="1.4"/><path d="M5 5h6M5 8h6M5 11h4" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    settings: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="2.5" stroke={color} strokeWidth="1.4"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><circle cx="6.5" cy="6.5" r="4.5" stroke={color} strokeWidth="1.4"/><path d="M10 10l4 4" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M3 7a5 5 0 0110 0v3l1.5 1.5H1.5L3 10V7z" stroke={color} strokeWidth="1.4" strokeLinejoin="round"/><path d="M6 13a2 2 0 004 0" stroke={color} strokeWidth="1.4"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M8 2v8M5 7l3 3 3-3" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 12h12" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    chevronRight: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M6 4l4 4-4 4" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M3 8l3.5 3.5L13 5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    filter: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M2 4h12M4 8h8M6 12h4" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    menu: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 8h12M2 12h12" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    refresh: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M13 8A5 5 0 112 8" stroke={color} strokeWidth="1.4" strokeLinecap="round"/><path d="M13 4v4h-4" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    info: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke={color} strokeWidth="1.4"/><path d="M8 7v5M8 5v.5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    warning: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M8 2L1.5 13h13L8 2z" stroke={color} strokeWidth="1.4" strokeLinejoin="round"/><path d="M8 6v4M8 11.5v.5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    eye: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M1 8s3-5.5 7-5.5S15 8 15 8s-3 5.5-7 5.5S1 8 1 8z" stroke={color} strokeWidth="1.4"/><circle cx="8" cy="8" r="2" stroke={color} strokeWidth="1.4"/></svg>,
    externalLink: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><path d="M7 3H3a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1V9" stroke={color} strokeWidth="1.4" strokeLinecap="round"/><path d="M10 2h4v4M14 2L8 8" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    help: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke={color} strokeWidth="1.4"/><path d="M6 6.5a2 2 0 113 1.732L8 9.5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/><path d="M8 11.5v.5" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
    lock: <svg width={size} height={size} viewBox="0 0 16 16" fill="none"><rect x="2" y="7" width="12" height="8" rx="1.5" stroke={color} strokeWidth="1.4"/><path d="M5 7V5a3 3 0 016 0v2" stroke={color} strokeWidth="1.4" strokeLinecap="round"/></svg>,
  };
  return <span style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}>{icons[name] || <span style={{ width: size, height: size, display: "inline-block" }} />}</span>;
};

// ─── SHARED PRIMITIVES ────────────────────────────────────────────────────────
const Badge = ({ type = "gray", children }) => {
  const cls = { green: "badge-green", red: "badge-red", amber: "badge-amber", blue: "badge-blue", gray: "badge-gray", accent: "badge-accent" };
  return <span className={`badge ${cls[type] || cls.gray}`}>{children}</span>;
};

const SeverityBadge = ({ sev }) => {
  const map = { High: ["red", "High"], Medium: ["amber", "Medium"], Low: ["blue", "Low"], Info: ["gray", "Info"] };
  const [type, label] = map[sev] || map.Info;
  return <Badge type={type}>{label}</Badge>;
};

const StatusBadge = ({ status }) => {
  if (status === "Verified")    return <Badge type="green">Verified</Badge>;
  if (status === "Incomplete")  return <Badge type="amber">Incomplete</Badge>;
  if (status === "Interrupted") return <Badge type="red">Interrupted</Badge>;
  if (status === "complete")    return <Badge type="green">Complete</Badge>;
  if (status === "partial")     return <Badge type="amber">Partial</Badge>;
  if (status === "incomplete")  return <Badge type="red">Incomplete</Badge>;
  if (status === "stable")      return <Badge type="green">Stable</Badge>;
  if (status === "drifting")    return <Badge type="amber">Drifting</Badge>;
  if (status === "alert")       return <Badge type="red">Alert</Badge>;
  if (status === "healthy")     return <Badge type="green">Healthy</Badge>;
  if (status === "degraded")    return <Badge type="amber">Degraded</Badge>;
  if (status === "offline")     return <Badge type="red">Offline</Badge>;
  return <Badge type="gray">{status}</Badge>;
};

const ProgressBar = ({ value, max = 100, color = T.accent, height = 3 }) => (
  <div className="progress-track" style={{ height }}>
    <div className="progress-fill" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
  </div>
);

const Card = ({ children, style: s = {}, className = "", padding = "20px 22px" }) => (
  <div className={`card ${className}`} style={{ padding, ...s }}>{children}</div>
);

const CardHeader = ({ title, subtitle, right }) => (
  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
    <div>
      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: T.text, letterSpacing: "0.01em" }}>{title}</div>
      {subtitle && <div style={{ fontSize: 11.5, color: T.textSec, marginTop: 3 }}>{subtitle}</div>}
    </div>
    {right}
  </div>
);

const SectionTitle = ({ title, subtitle, actions }) => (
  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
    <div>
      <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, color: T.text, letterSpacing: "-0.02em", margin: 0 }}>{title}</h2>
      {subtitle && <p style={{ fontSize: 12.5, color: T.textSec, marginTop: 4 }}>{subtitle}</p>}
    </div>
    {actions && <div style={{ display: "flex", gap: 8 }}>{actions}</div>}
  </div>
);

const EmptyState = ({ message = "No data available" }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 24px", color: T.textMut }}>
    <Icon name="info" size={26} color={T.textMut} />
    <div style={{ marginTop: 10, fontSize: 12.5 }}>{message}</div>
  </div>
);

const SearchInput = ({ value, onChange, placeholder = "Search…", width = 220 }) => (
  <div style={{ position: "relative", width }}>
    <div style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}>
      <Icon name="search" size={12} color={T.textMut} />
    </div>
    <input className="input" value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder} style={{ paddingLeft: 30, width: "100%" }} />
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="tooltip-box">
      <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, marginBottom: 6, fontSize: 10, opacity: 0.7, letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, marginBottom: i < payload.length - 1 ? 3 : 0 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
          <span style={{ opacity: 0.8 }}>{p.name}</span>
          <span style={{ fontWeight: 600, marginLeft: "auto", paddingLeft: 12 }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// Tiny sparkline for table cells
const Sparkline = ({ data, color = T.green }) => (
  <ResponsiveContainer width={60} height={24}>
    <LineChart data={data.map((v, i) => ({ v, i }))} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
      <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} />
    </LineChart>
  </ResponsiveContainer>
);

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: "Overview",           icon: "overview",    section: "Workspace" },
  { label: "Clients Monitor",    icon: "clients",     section: "Workspace" },
  { label: "Continuity",         icon: "continuity",  section: "Workspace" },
  { label: "Context & Reasoning",icon: "context",     section: "Workspace" },
  { label: "Signals",            icon: "signals",     section: "Operations" },
  { label: "Pipeline Health",    icon: "pipeline",    section: "Operations" },
  { label: "Changes & Audit",    icon: "changes",     section: "Operations" },
  { label: "Reports",            icon: "reports",     section: "System" },
  { label: "Settings",           icon: "settings",    section: "System" },
];

function Sidebar({ active, setActive, collapsed }) {
  const sections = ["Workspace", "Operations", "System"];
  return (
    <div style={{
      width: collapsed ? 58 : 228,
      flexShrink: 0,
      background: T.sidebar,
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      position: "sticky",
      top: 0,
      transition: "width 0.22s cubic-bezier(0.4,0,0.2,1)",
      overflow: "hidden",
      borderRight: `1px solid ${T.sidebarBorder}`,
    }}>
      {/* Logo */}
      <div style={{
        padding: collapsed ? "18px 0" : "18px 16px",
        borderBottom: `1px solid ${T.sidebarBorder}`,
        display: "flex", alignItems: "center", gap: 10,
        justifyContent: collapsed ? "center" : "flex-start",
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: 7,
          background: "linear-gradient(135deg, #3D5275, #2B3A52)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
        }}>
          <span style={{ fontFamily: "'Syne', sans-serif", color: "#fff", fontSize: 12, fontWeight: 800, letterSpacing: "-0.02em" }}>V</span>
        </div>
        {!collapsed && (
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 700, color: "#F8F8F6", letterSpacing: "0.01em" }}>VYNQE</div>
            <div style={{ fontSize: 9.5, color: "rgba(255,255,255,0.28)", marginTop: 1, letterSpacing: "0.08em", textTransform: "uppercase" }}>Enterprise</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <div style={{ flex: 1, overflowY: "auto", padding: collapsed ? "8px 7px" : "8px 10px", overflowX: "hidden" }}>
        {sections.map(sec => {
          const items = NAV_ITEMS.filter(n => n.section === sec);
          return (
            <div key={sec}>
              {!collapsed && <div className="section-header">{sec}</div>}
              {collapsed && <div style={{ height: 8 }} />}
              {items.map(item => (
                <div key={item.label}
                  className={`nav-item ${active === item.label ? "active" : ""}`}
                  onClick={() => setActive(item.label)}
                  title={collapsed ? item.label : undefined}
                  style={{ justifyContent: collapsed ? "center" : "flex-start", padding: collapsed ? "9px" : "8px 11px", marginBottom: 1 }}
                >
                  <div className="nav-icon">
                    <Icon name={item.icon} size={14} color={active === item.label ? "#fff" : "rgba(255,255,255,0.38)"} />
                  </div>
                  {!collapsed && <span>{item.label}</span>}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      {!collapsed && (
        <div style={{ padding: "12px 14px", borderTop: `1px solid ${T.sidebarBorder}` }}>
          <div style={{ fontSize: 9.5, fontFamily: "'Syne', sans-serif", color: "rgba(255,255,255,0.25)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Quick Actions</div>
          {[["View System Logs"], ["Run Integrity Check"], ["Generate Report"]].map(([a]) => (
            <div key={a} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 0", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <span style={{ fontSize: 11.5, color: "rgba(255,255,255,0.4)" }}>{a}</span>
              <Icon name="chevronRight" size={11} color="rgba(255,255,255,0.2)" />
            </div>
          ))}
        </div>
      )}

      {/* User */}
      <div style={{ padding: collapsed ? "12px 0" : "12px 14px", borderTop: `1px solid ${T.sidebarBorder}`, display: "flex", alignItems: "center", gap: 10, justifyContent: collapsed ? "center" : "flex-start" }}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 10.5, fontWeight: 600, color: "#fff", fontFamily: "'Syne', sans-serif" }}>RS</div>
        {!collapsed && (
          <div>
            <div style={{ fontSize: 12, fontWeight: 500, color: "#F0F0EE" }}>Riya Sharma</div>
            <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.3)", marginTop: 1 }}>Vynqe Team</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TOPBAR ───────────────────────────────────────────────────────────────────
function TopBar({ active, collapsed, setCollapsed, notifications, clearNotifs }) {
  const [showSearch, setShowSearch] = useState(false);
  const [searchVal, setSearchVal] = useState("");

  return (
    <div style={{
      height: 54,
      background: T.card,
      borderBottom: `1px solid ${T.border}`,
      display: "flex",
      alignItems: "center",
      padding: "0 20px",
      gap: 10,
      position: "sticky",
      top: 0,
      zIndex: 50,
    }}>
      <button className="btn btn-ghost" onClick={() => setCollapsed(c => !c)} style={{ padding: "6px 7px" }}>
        <Icon name="menu" size={15} color={T.textSec} />
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 11, color: T.textMut, letterSpacing: "0.06em", textTransform: "uppercase" }}>Vynqe</span>
        <Icon name="chevronRight" size={11} color={T.textMut} />
        <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 12.5, fontWeight: 600, color: T.text }}>{active}</span>
      </div>

      <div style={{ flex: 1 }} />

      {/* Date range pill — like the screenshot */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 13px", background: T.cardAlt, border: `1px solid ${T.border}`, borderRadius: 8, fontSize: 12, color: T.textSec, cursor: "pointer" }}>
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><rect x="1" y="3" width="14" height="12" rx="1.5" stroke={T.textSec} strokeWidth="1.4"/><path d="M5 1v4M11 1v4M1 7h14" stroke={T.textSec} strokeWidth="1.4" strokeLinecap="round"/></svg>
        May 12 – May 18, 2024
        <Icon name="chevronRight" size={11} color={T.textMut} style={{ transform: "rotate(90deg)" }} />
      </div>

      {/* Filters */}
      <button className="btn btn-secondary" style={{ fontSize: 12, height: 34, padding: "0 12px" }}>
        <Icon name="filter" size={13} color={T.textSec} /> Filters
      </button>

      <div style={{ width: 1, height: 22, background: T.border, margin: "0 2px" }} />

      {/* Search */}
      {showSearch
        ? <SearchInput value={searchVal} onChange={setSearchVal} placeholder="Search…" width={200} />
        : <button className="btn btn-ghost" onClick={() => setShowSearch(true)} style={{ padding: "6px 7px" }}>
            <Icon name="search" size={14} color={T.textSec} />
          </button>
      }
      {showSearch && <button className="btn btn-ghost" onClick={() => { setShowSearch(false); setSearchVal(""); }} style={{ padding: "6px 7px" }}>
        <Icon name="x" size={13} color={T.textSec} />
      </button>}

      <button className="btn btn-ghost" style={{ padding: "6px 7px" }}>
        <Icon name="help" size={15} color={T.textSec} />
      </button>

      {/* Notifications */}
      <button className="btn btn-ghost" onClick={clearNotifs} style={{ padding: "6px 7px", position: "relative" }}>
        <Icon name="bell" size={15} color={T.textSec} />
        {notifications > 0 && <div className="notif-dot" />}
      </button>

      {/* Profile */}
      <div style={{ width: 30, height: 30, borderRadius: "50%", background: T.accent, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontFamily: "'Syne', sans-serif", fontSize: 11, fontWeight: 700, color: "#fff" }}>RS</div>

      {/* Last updated pill */}
      <div style={{ fontSize: 11, color: T.textMut, whiteSpace: "nowrap" }}>
        Last updated: 10:30 AM
        <button style={{ marginLeft: 4, cursor: "pointer", color: T.textMut, background: "none", border: "none", verticalAlign: "middle" }}>
          <Icon name="refresh" size={11} color={T.textMut} />
        </button>
      </div>
    </div>
  );
}

// ─── KPI METRIC CARD ─────────────────────────────────────────────────────────
function MetricCard({ label, value, sub, delta, accentColor, icon, children }) {
  const col = accentColor || T.accent;
  return (
    <div className="card card-hover" style={{ flex: 1, minWidth: 160, padding: "18px 20px" }}>
      {/* Icon row */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: `${col}12`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {icon}
        </div>
        {delta !== undefined && (
          <span style={{ fontSize: 11, fontWeight: 500, color: delta >= 0 ? T.green : T.red, background: delta >= 0 ? T.greenSoft : T.redSoft, padding: "2px 7px", borderRadius: 100 }}>
            {delta >= 0 ? "↑" : "↓"} {Math.abs(delta)}%
          </span>
        )}
      </div>
      {/* Value */}
      <div className="stat-value" style={{ color: col }}>{value}</div>
      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 11, fontWeight: 600, color: T.textSec, textTransform: "uppercase", letterSpacing: "0.07em", marginTop: 6 }}>{label}</div>
      {sub && <div style={{ fontSize: 11.5, color: T.textMut, marginTop: 3 }}>{sub}</div>}
      {children}
    </div>
  );
}

// ─── OVERVIEW PAGE ────────────────────────────────────────────────────────────
function OverviewPage() {
  const tokenTotal = DATA.tokenData.reduce((a, b) => a + b.value, 0);

  const metricIcons = [
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1l1.5 4.5H14l-3.7 2.7 1.4 4.3L8 10l-3.7 2.5 1.4-4.3L2 5.5h4.5L8 1z" stroke={T.green} strokeWidth="1.3" strokeLinejoin="round"/></svg>,
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="2" width="14" height="12" rx="2" stroke={T.blue} strokeWidth="1.3"/><path d="M5 7h6M5 10h4" stroke={T.blue} strokeWidth="1.3" strokeLinecap="round"/></svg>,
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v2M8 12v2M2 8h2M12 8h2" stroke={T.amber} strokeWidth="1.3" strokeLinecap="round"/><circle cx="8" cy="8" r="3" stroke={T.amber} strokeWidth="1.3"/></svg>,
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 12L5 8l3 2 3-5 3 3" stroke={T.red} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke={T.accent} strokeWidth="1.3"/><path d="M5 8l2 2 4-4" stroke={T.accent} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: T.text, letterSpacing: "-0.02em" }}>Vynqe Control & Integrity Dashboard</h2>
        <p style={{ fontSize: 12.5, color: T.textSec, marginTop: 3 }}>System health, decision continuity and integrity across all deployments</p>
      </div>

      {/* 5 KPI Cards */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <MetricCard label="Overall Stability Index" value="86%" sub="Stable" delta={4.2} accentColor={T.green} icon={metricIcons[0]}>
          <div style={{ marginTop: 10 }}>
            <ResponsiveContainer width="100%" height={28}>
              <AreaChart data={DATA.stabilityTrend} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <defs><linearGradient id="gG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.green} stopOpacity={0.2}/><stop offset="100%" stopColor={T.green} stopOpacity={0}/></linearGradient></defs>
                <Area type="monotone" dataKey="score" stroke={T.green} strokeWidth={1.8} fill="url(#gG)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </MetricCard>

        <MetricCard label="Context Coverage" value="91.2%" sub="vs May 05–11" delta={2.7} accentColor={T.blue} icon={metricIcons[1]}>
          <div style={{ marginTop: 10 }}>
            <ResponsiveContainer width="100%" height={28}>
              <AreaChart data={DATA.stabilityTrend.map(d => ({ ...d, score: d.score - 3 }))} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <defs><linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.blue} stopOpacity={0.18}/><stop offset="100%" stopColor={T.blue} stopOpacity={0}/></linearGradient></defs>
                <Area type="monotone" dataKey="score" stroke={T.blue} strokeWidth={1.8} fill="url(#gB)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </MetricCard>

        <MetricCard label="Reasoning Coverage" value="93.7%" sub="vs May 05–11" delta={3.2} accentColor={T.amber} icon={metricIcons[2]}>
          <div style={{ marginTop: 10 }}>
            <ResponsiveContainer width="100%" height={28}>
              <AreaChart data={DATA.stabilityTrend.map(d => ({ ...d, score: d.score + 2 }))} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.amber} stopOpacity={0.16}/><stop offset="100%" stopColor={T.amber} stopOpacity={0}/></linearGradient></defs>
                <Area type="monotone" dataKey="score" stroke={T.amber} strokeWidth={1.8} fill="url(#gA)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </MetricCard>

        <MetricCard label="Active Signals" value="128" sub="+18 vs May 05–11" accentColor={T.red} icon={metricIcons[3]}>
          <div style={{ marginTop: 10 }}>
            <ResponsiveContainer width="100%" height={28}>
              <AreaChart data={[{v:110},{v:115},{v:108},{v:120},{v:118},{v:125},{v:128}]} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <defs><linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.red} stopOpacity={0.14}/><stop offset="100%" stopColor={T.red} stopOpacity={0}/></linearGradient></defs>
                <Area type="monotone" dataKey="v" stroke={T.red} strokeWidth={1.8} fill="url(#gR)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </MetricCard>

        <MetricCard label="Continuity Tokens" value="98.4%" sub="Token Integrity" delta={1.9} accentColor={T.accent} icon={metricIcons[4]}>
          <div style={{ marginTop: 10 }}>
            <ResponsiveContainer width="100%" height={28}>
              <AreaChart data={[{v:97.2},{v:97.8},{v:98.0},{v:97.5},{v:98.1},{v:98.3},{v:98.4}]} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <defs><linearGradient id="gAcc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.accent} stopOpacity={0.16}/><stop offset="100%" stopColor={T.accent} stopOpacity={0}/></linearGradient></defs>
                <Area type="monotone" dataKey="v" stroke={T.accent} strokeWidth={1.8} fill="url(#gAcc)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </MetricCard>
      </div>

      {/* Main Chart + Active Signals */}
      <div style={{ display: "flex", gap: 14 }}>
        {/* Stability Chart */}
        <Card style={{ flex: "0 0 calc(63% - 7px)", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: T.text }}>Continuity Stability Across All Clients</div>
              <div style={{ fontSize: 11.5, color: T.textSec, marginTop: 2 }}>Daily stability index — threshold monitoring</div>
            </div>
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              {[["Stability Index", T.accent], ["Upper Threshold", T.green], ["Lower Threshold", T.red]].map(([l, c]) => (
                <span key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: T.textSec }}>
                  <span style={{ width: 14, height: 2, background: c, borderRadius: 1, display: "inline-block", ...(l !== "Stability Index" ? { backgroundImage: `repeating-linear-gradient(to right, ${c} 0, ${c} 3px, transparent 3px, transparent 6px)`, background: "none" } : {}) }} />
                  {l}
                </span>
              ))}
              <select className="select" style={{ fontSize: 11, height: 28, borderRadius: 6 }}>
                <option>Daily</option>
                <option>Weekly</option>
              </select>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <ComposedChart data={DATA.stabilityTrend} margin={{ top: 8, right: 8, bottom: 0, left: -22 }}>
              <defs>
                <linearGradient id="stabGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={T.accent} stopOpacity={0.12}/>
                  <stop offset="100%" stopColor={T.accent} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 6" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 11, fill: T.textMut, fontFamily: "'DM Sans'" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: T.textMut, fontFamily: "'DM Sans'" }} axisLine={false} tickLine={false} domain={[60, 100]} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(0,0,0,0.06)", strokeWidth: 1 }} />
              <ReferenceLine y={90} stroke={T.green} strokeDasharray="4 4" strokeWidth={1.2} />
              <ReferenceLine y={80} stroke={T.red} strokeDasharray="4 4" strokeWidth={1.2} />
              <Area type="monotone" dataKey="score" name="Stability Index" stroke={T.accent} strokeWidth={2.5} fill="url(#stabGrad)" dot={{ r: 4, fill: T.accent, stroke: T.card, strokeWidth: 2 }} activeDot={{ r: 5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </Card>

        {/* Active Signals Panel */}
        <Card style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: T.text }}>Active Signals Overview</div>
            </div>
            <span style={{ fontSize: 11, color: T.accent, fontWeight: 500, cursor: "pointer" }}>View all →</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9, overflowY: "auto", maxHeight: 270 }}>
            {DATA.signals.filter(s => s.status !== "resolved").slice(0, 5).map(s => (
              <div key={s.id} className="signal-card" style={{ borderLeft: `2.5px solid ${s.sev === "High" ? T.red : s.sev === "Medium" ? T.amber : T.blue}` }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 600, color: s.sev === "High" ? T.red : s.sev === "Medium" ? T.amber : T.blue }}>{s.type}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    <SeverityBadge sev={s.sev} />
                    <Icon name="chevronRight" size={12} color={T.textMut} />
                  </div>
                </div>
                <div style={{ fontSize: 11.5, color: T.textSec, lineHeight: 1.5, marginBottom: 5 }}>{s.desc}</div>
                <div style={{ fontSize: 11, color: T.textMut }}>{s.time}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Client Health + Token + System Activity */}
      <div style={{ display: "flex", gap: 14 }}>
        {/* Client Health Table */}
        <Card style={{ flex: "0 0 calc(55% - 7px)", minWidth: 0 }} padding="0">
          <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${T.border}` }}>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: T.text }}>Client Health Overview</div>
            </div>
            <span style={{ fontSize: 11, color: T.accent, fontWeight: 500, cursor: "pointer" }}>View All Clients →</span>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Decisions</th>
                  <th>Stability</th>
                  <th>Context</th>
                  <th>Reasoning</th>
                  <th>Signals</th>
                  <th>Token Integrity</th>
                </tr>
              </thead>
              <tbody>
                {DATA.clients.map(c => (
                  <tr key={c.id} style={{ cursor: "pointer" }}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <div style={{ width: 26, height: 26, borderRadius: "50%", background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne', sans-serif", fontSize: 11, fontWeight: 700, color: T.accent, flexShrink: 0 }}>{c.id}</div>
                        <span style={{ fontSize: 12.5, fontWeight: 500, color: T.text }}>{c.name}</span>
                      </div>
                    </td>
                    <td className="muted" style={{ fontSize: 12 }}>{c.decisions}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <Sparkline data={c.tokenTrend} color={c.stability >= 85 ? T.green : T.red} />
                        <span style={{ fontSize: 12, fontWeight: 500, color: c.stability >= 85 ? T.green : T.red }}>{c.stability}%</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 12 }}>{c.context}%</td>
                    <td style={{ fontSize: 12 }}>{c.reasoning}%</td>
                    <td>
                      <span style={{ fontSize: 12, fontWeight: 600, color: c.signals > 20 ? T.red : c.signals > 10 ? T.amber : T.green }}>{c.signals}</span>
                    </td>
                    <td style={{ fontSize: 12 }}>{c.token}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Token Donut + System Activity */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Token Donut */}
          <Card style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: T.text }}>Continuity Tokens Overview</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ position: "relative", width: 100, height: 100, flexShrink: 0 }}>
                <ResponsiveContainer width={100} height={100}>
                  <PieChart>
                    <Pie data={DATA.tokenData} cx={46} cy={46} innerRadius={32} outerRadius={46} paddingAngle={2} dataKey="value" startAngle={90} endAngle={-270}>
                      {DATA.tokenData.map((e, i) => <Cell key={i} fill={e.color} strokeWidth={0} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>98.4%</div>
                  <div style={{ fontSize: 9, color: T.textMut, textTransform: "uppercase", letterSpacing: "0.06em" }}>Integrity</div>
                </div>
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>
                {DATA.tokenData.map(td => (
                  <div key={td.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: td.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 11, color: T.textSec }}>{td.name}</span>
                    </div>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, fontWeight: 500, color: T.text }}>{td.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* System Activity + Pipeline Health */}
      <div style={{ display: "flex", gap: 14 }}>
        {/* System Activity */}
        <Card style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: T.text }}>System Activity</div>
            <span style={{ fontSize: 11, color: T.accent, fontWeight: 500, cursor: "pointer" }}>View all →</span>
          </div>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: 11, top: 6, bottom: 0, width: 1, background: T.border }} />
            {DATA.auditLog.slice(0, 4).map((e, i) => {
              const catColor = { "System Change": T.red, "Deployment": T.blue, "Flow Validation": T.green, "Policy Change": T.amber, "Rule Update": T.accent };
              const catBadge = { "System Change": "red", "Deployment": "blue", "Flow Validation": "green", "Policy Change": "amber", "Rule Update": "accent" };
              const col = catColor[e.category] || T.text;
              return (
                <div key={e.id} style={{ display: "flex", gap: 14, paddingLeft: 28, paddingBottom: i < 3 ? 16 : 0, position: "relative" }}>
                  <div style={{ position: "absolute", left: 7, top: 3, width: 9, height: 9, borderRadius: "50%", background: col, border: "2px solid " + T.card, zIndex: 1 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3, flexWrap: "wrap" }}>
                      <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 600, color: T.text }}>{e.time}</span>
                      <Badge type={catBadge[e.category] || "gray"}>{e.type}</Badge>
                    </div>
                    <div style={{ fontSize: 12, color: T.textSec, lineHeight: 1.5 }}>{e.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Pipeline Health */}
        <Card style={{ flex: 1 }}>
          <CardHeader title="Pipeline Health" subtitle="Ingestion to serving — all systems" />
          {/* Flow diagram */}
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 20, flexWrap: "wrap" }}>
            {DATA.pipelineHealth.map((p, i) => (
              <div key={p.label} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, padding: "8px 12px", background: T.bg, borderRadius: 8, border: `1px solid ${T.border}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div className="live-dot" />
                    <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 10, fontWeight: 600, color: T.text }}>{p.label}</span>
                  </div>
                  <span style={{ fontSize: 10, color: T.green, fontWeight: 500 }}>{p.status}</span>
                </div>
                {i < DATA.pipelineHealth.length - 1 && (
                  <div style={{ width: 16, height: 1, background: `linear-gradient(to right, ${T.green}, ${T.green})`, position: "relative" }}>
                    <div style={{ position: "absolute", right: -4, top: -3, width: 0, height: 0, borderTop: "3px solid transparent", borderBottom: "3px solid transparent", borderLeft: `4px solid ${T.green}` }} />
                  </div>
                )}
              </div>
            ))}
          </div>
          {/* Metrics */}
          <div style={{ display: "flex", gap: 16 }}>
            {[["Pipeline Latency", "1.2 min", "Normal", T.green], ["Error Rate", "0.03%", "Normal", T.green]].map(([l, v, s, c]) => (
              <div key={l} style={{ flex: 1, padding: "12px 14px", background: T.bg, borderRadius: 8, border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: 11, color: T.textSec, marginBottom: 4 }}>{l}</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: T.text }}>{v}</div>
                <div style={{ fontSize: 11, color: c, marginTop: 2, fontWeight: 500 }}>{s}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── CLIENTS MONITOR PAGE ─────────────────────────────────────────────────────
function ClientsMonitorPage() {
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionTitle title="Clients Monitor" subtitle="Real-time health comparison across all enterprise deployments" />

      {/* Summary KPIs */}
      <div style={{ display: "flex", gap: 12 }}>
        {[
          ["Total Clients", "4", "", T.accent],
          ["Stable", "2", "FinAxis, CredMiles", T.green],
          ["Drifting", "1", "Neocred", T.amber],
          ["Alert", "1", "LendSure", T.red],
        ].map(([l, v, s, c]) => (
          <div key={l} className="card card-hover" style={{ flex: 1, padding: "16px 20px" }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 11, fontWeight: 600, color: T.textSec, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{l}</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 700, color: c }}>{v}</div>
            {s && <div style={{ fontSize: 11.5, color: T.textSec, marginTop: 3 }}>{s}</div>}
          </div>
        ))}
      </div>

      {/* Search + filter */}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search clients…" width={240} />
        <div style={{ flex: 1 }} />
        <button className="btn btn-secondary" style={{ fontSize: 12 }}>
          <Icon name="download" size={13} color={T.textSec} /> Export
        </button>
      </div>

      {/* Client Cards Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 14 }}>
        {DATA.clients.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase())).map(client => (
          <div key={client.id} className="card card-hover" style={{ padding: "20px 22px", cursor: "pointer", borderColor: selectedClient?.id === client.id ? T.accent : T.border }}
            onClick={() => setSelectedClient(selectedClient?.id === client.id ? null : client)}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 800, color: T.accent }}>{client.id}</div>
                <div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>{client.name}</div>
                  <div style={{ fontSize: 11.5, color: T.textSec, marginTop: 1 }}>{client.decisions} decisions</div>
                </div>
              </div>
              <StatusBadge status={client.status} />
            </div>

            {[
              ["Stability Index", client.stability + "%", client.stability > 85 ? T.green : client.stability > 80 ? T.amber : T.red],
              ["Context Coverage", client.context + "%", T.blue],
              ["Reasoning Coverage", client.reasoning + "%", T.amber],
            ].map(([label, val, color]) => (
              <div key={label} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 11.5, color: T.textSec }}>{label}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color }}>{val}</span>
                </div>
                <ProgressBar value={parseInt(val)} color={color} />
              </div>
            ))}

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, paddingTop: 14, borderTop: `1px solid ${T.border}` }}>
              <div>
                <div style={{ fontSize: 11, color: T.textSec }}>Active Signals</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 700, color: client.signals > 20 ? T.red : client.signals > 10 ? T.amber : T.green, marginTop: 2 }}>{client.signals}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: T.textSec }}>Token Integrity</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 700, color: T.text, marginTop: 2 }}>{client.token}%</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: T.textSec }}>Trend</div>
                <Sparkline data={client.tokenTrend} color={client.stability >= 85 ? T.green : T.red} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── CONTINUITY PAGE ──────────────────────────────────────────────────────────
function ContinuityPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionTitle title="Lifecycle Continuity" subtitle="Stability trends, drift markers, and state transition monitoring across all deployments" />

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {[["Total Decisions", "2,957", "+4.2%", T.green], ["Avg Weekly", "369", "+1.8%", T.green], ["Peak Week", "W8 — 491", "", T.accent], ["Min Stability", "W2 — 84%", "", T.amber]].map(([l, v, d, c]) => (
          <div key={l} className="card" style={{ flex: 1, minWidth: 160, padding: "16px 20px" }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 10, fontWeight: 600, color: T.textSec, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>{l}</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700, color: c }}>{v}</div>
            {d && <div style={{ fontSize: 11.5, color: T.green, marginTop: 3 }}>{d} vs prior</div>}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader title="Weekly Decision Volume" subtitle="Approved, Rejected, Escalated · Stability overlay" />
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={DATA.timeline} margin={{ top: 4, right: 16, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="barA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.green} stopOpacity={0.9}/><stop offset="100%" stopColor={T.green} stopOpacity={0.7}/></linearGradient>
              <linearGradient id="barR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.red} stopOpacity={0.9}/><stop offset="100%" stopColor={T.red} stopOpacity={0.7}/></linearGradient>
              <linearGradient id="barE" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.amber} stopOpacity={0.9}/><stop offset="100%" stopColor={T.amber} stopOpacity={0.7}/></linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 6" stroke="rgba(0,0,0,0.05)" vertical={false} />
            <XAxis dataKey="t" tick={{ fontSize: 11, fill: T.textMut }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 11, fill: T.textMut }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: T.textMut }} axisLine={false} tickLine={false} domain={[70, 100]} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.02)" }} />
            <Bar yAxisId="left" dataKey="approved" name="Approved" fill="url(#barA)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar yAxisId="left" dataKey="rejected" name="Rejected" fill="url(#barR)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar yAxisId="left" dataKey="escalated" name="Escalated" fill="url(#barE)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Line yAxisId="right" type="monotone" dataKey="stability" name="Stability %" stroke={T.accent} strokeWidth={2.5} dot={{ r: 4, fill: T.accent, stroke: T.card, strokeWidth: 2 }} />
            <ReferenceLine yAxisId="right" y={85} stroke={T.textMut} strokeDasharray="4 4" label={{ value: "Baseline", position: "right", fontSize: 10, fill: T.textMut }} />
          </ComposedChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: "flex", gap: 14 }}>
        <Card style={{ flex: 1 }}>
          <CardHeader title="Approval Rate Trend" subtitle="Weekly approval %" />
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={DATA.driftTrend} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
              <defs><linearGradient id="approvalGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.green} stopOpacity={0.15}/><stop offset="100%" stopColor={T.green} stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="2 6" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 11, fill: T.textMut }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: T.textMut }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="approval" name="Approval Rate" stroke={T.green} strokeWidth={2} fill="url(#approvalGrad)" dot={{ r: 3, fill: T.green, stroke: T.card, strokeWidth: 1.5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{ flex: 1 }}>
          <CardHeader title="Rejection Rate Trend" subtitle="Weekly rejection %" />
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={DATA.driftTrend} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
              <defs><linearGradient id="rejGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.red} stopOpacity={0.12}/><stop offset="100%" stopColor={T.red} stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="2 6" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 11, fill: T.textMut }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: T.textMut }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="rejection" name="Rejection Rate" stroke={T.red} strokeWidth={2} fill="url(#rejGrad)" dot={{ r: 3, fill: T.red, stroke: T.card, strokeWidth: 1.5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{ flex: 1 }}>
          <CardHeader title="Segment Variance" subtitle="Weekly deviation" />
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={DATA.driftTrend} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="2 6" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 11, fill: T.textMut }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: T.textMut }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="variance" name="Variance" fill={T.accent} radius={[4, 4, 0, 0]} maxBarSize={22} fillOpacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

// ─── CONTEXT & REASONING PAGE ─────────────────────────────────────────────────
function ContextReasoningPage() {
  const [selected, setSelected] = useState(DATA.contexts[0]);
  const [search, setSearch] = useState("");
  const filtered = DATA.contexts.filter(c => !search || Object.values(c).some(v => String(v).toLowerCase().includes(search.toLowerCase())));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle title="Context & Reasoning" subtitle="Coverage inspector — completeness, reasoning traces, and missing field analysis" />
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ width: 310, flexShrink: 0, display: "flex", flexDirection: "column", gap: 9 }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search contexts…" width={310} />
          {filtered.map(ctx => (
            <div key={ctx.id} className="card card-hover"
              onClick={() => setSelected(ctx)}
              style={{ padding: "13px 15px", cursor: "pointer", borderColor: selected?.id === ctx.id ? T.accent : T.border, background: selected?.id === ctx.id ? T.accentSoft : T.card }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: T.textSec }}>{ctx.id}</span>
                <StatusBadge status={ctx.status} />
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 3 }}>{ctx.type}</div>
              <div style={{ fontSize: 11, color: T.textSec }}>{ctx.product} · {ctx.decisions} decisions</div>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: 11, color: T.textSec }}>{ctx.fields} fields</span>
                {ctx.missing > 0 && <span style={{ fontSize: 11, color: T.red, fontWeight: 500 }}>· {ctx.missing} missing</span>}
              </div>
              <div style={{ marginTop: 6 }}>
                <ProgressBar value={ctx.fields - ctx.missing} max={ctx.fields} color={ctx.missing === 0 ? T.green : ctx.missing === 1 ? T.amber : T.red} />
              </div>
            </div>
          ))}
        </div>

        {selected ? (
          <Card style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 700, color: T.text }}>{selected.id}</div>
                <div style={{ fontSize: 12.5, color: T.textSec, marginTop: 3 }}>{selected.type} · {selected.product}</div>
              </div>
              <StatusBadge status={selected.status} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
              {[["Product", selected.product], ["Type", selected.type], ["Timestamp", selected.ts], ["Decisions", selected.decisions], ["Total Fields", selected.fields], ["Missing Fields", selected.missing]].map(([k, v]) => (
                <div key={k} style={{ padding: "12px 14px", background: T.bg, borderRadius: 8, border: `1px solid ${T.border}` }}>
                  <div style={{ fontSize: 10.5, fontFamily: "'Syne', sans-serif", fontWeight: 600, color: T.textMut, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 5 }}>{k}</div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 700, color: k === "Missing Fields" && v > 0 ? T.red : T.text }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 600, color: T.text, marginBottom: 12 }}>Input Data Fields</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {["user_segment", "session_id", "product_id", "decision_type", "context_version", "timestamp", "geo_region", "channel", "model_version", "policy_version"].slice(0, selected.fields).map((field, i) => (
                  <div key={field} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 11px", background: T.bg, borderRadius: 6, border: `1px solid ${T.border}` }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11.5, color: T.text }}>{field}</span>
                    {i >= selected.fields - selected.missing
                      ? <div style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ fontSize: 10.5, color: T.red, fontWeight: 500 }}>missing</span><Icon name="warning" size={11} color={T.red} /></div>
                      : <div style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ fontSize: 10.5, color: T.green, fontWeight: 500 }}>present</span><Icon name="check" size={11} color={T.green} /></div>
                    }
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ) : (
          <Card style={{ flex: 1 }}><EmptyState message="Select a context to inspect" /></Card>
        )}
      </div>
    </div>
  );
}

// ─── SIGNALS PAGE ─────────────────────────────────────────────────────────────
function SignalsPage() {
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const tabs = ["All", "High", "Medium", "Low"];
  const filtered = useMemo(() => {
    let s = DATA.signals;
    if (search) s = s.filter(sig => Object.values(sig).some(v => String(v).toLowerCase().includes(search.toLowerCase())));
    if (tab !== "All") s = s.filter(sig => sig.sev === tab);
    return s;
  }, [tab, search]);

  const borderCol = { High: T.red, Medium: T.amber, Low: T.blue };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle title="Signals" subtitle="Active alerts, drift detections, and integrity notifications" actions={
        <button className="btn btn-secondary" style={{ fontSize: 12 }}><Icon name="filter" size={13} color={T.textSec} /> Configure</button>
      } />
      <div style={{ display: "flex", gap: 12 }}>
        {[["Open", DATA.signals.filter(s => s.status === "open").length, T.red], ["Reviewing", DATA.signals.filter(s => s.status === "reviewing").length, T.amber], ["Resolved", DATA.signals.filter(s => s.status === "resolved").length, T.green], ["High Sev", DATA.signals.filter(s => s.sev === "High").length, T.red]].map(([l, v, c]) => (
          <div key={l} className="card" style={{ flex: 1, padding: "14px 18px" }}>
            <div style={{ fontSize: 10.5, fontFamily: "'Syne', sans-serif", fontWeight: 600, color: T.textSec, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>{l}</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 700, color: c }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {tabs.map(t => <button key={t} className={`tag-filter ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>{t}</button>)}
        <div style={{ flex: 1 }} />
        <SearchInput value={search} onChange={setSearch} placeholder="Search signals…" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 12 }}>
        {filtered.map(sig => (
          <div key={sig.id} className="signal-card" style={{ borderLeft: `2.5px solid ${borderCol[sig.sev] || T.blue}` }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: T.text }}>{sig.type}</div>
              <SeverityBadge sev={sig.sev} />
            </div>
            <div style={{ fontSize: 12.5, color: T.textSec, lineHeight: 1.55, marginBottom: 10 }}>{sig.desc}</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: T.textSec }}>{sig.id}</span>
                <span style={{ fontSize: 11, color: T.textMut }}>{sig.product}</span>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 11, color: T.textMut }}>{sig.time}</span>
                <Badge type={sig.status === "open" ? "red" : sig.status === "reviewing" ? "amber" : "green"}>{sig.status}</Badge>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PIPELINE HEALTH PAGE ─────────────────────────────────────────────────────
function PipelineHealthPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionTitle title="Pipeline Health" subtitle="Ingestion, validation, processing, storage, and serving status" />
      <div style={{ display: "flex", gap: 12 }}>
        {DATA.pipelineHealth.map(p => (
          <div key={p.label} className="card card-hover" style={{ flex: 1, padding: "18px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <div className="live-dot" />
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 600, color: T.text }}>{p.label}</div>
            </div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 20, fontWeight: 700, color: T.green }}>{p.status}</div>
            <div style={{ marginTop: 12 }}>
              <ProgressBar value={98} color={T.green} height={4} />
            </div>
            <div style={{ fontSize: 11, color: T.textSec, marginTop: 6 }}>Uptime 99.9%</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 14 }}>
        <Card style={{ flex: 1 }}>
          <CardHeader title="Ingestion Throughput" subtitle="Records per hour" />
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={[88,92,90,94,91,96,93,97,94,99,96,98].map((v,i)=>({t:`${i}h`,v}))} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
              <defs><linearGradient id="ingGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={T.accent} stopOpacity={0.15}/><stop offset="100%" stopColor={T.accent} stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="2 6" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 10, fill: T.textMut }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: T.textMut }} axisLine={false} tickLine={false} domain={[80, 105]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="v" name="Throughput" stroke={T.accent} strokeWidth={2} fill="url(#ingGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{ flex: 1 }}>
          <CardHeader title="Error Rate" subtitle="Errors per 10k records" />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={[2,3,1,4,2,1,3,2,1,2,3,1].map((v,i)=>({t:`${i}h`,v}))} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="2 6" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 10, fill: T.textMut }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: T.textMut }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="v" name="Errors" fill={T.red} radius={[3, 3, 0, 0]} maxBarSize={18} fillOpacity={0.7} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{ flex: 1 }}>
          <CardHeader title="Latency" subtitle="Processing latency ms" />
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={[84,88,82,90,86,84,88,82,86,84,86,85].map((v,i)=>({t:`${i}h`,v}))} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="2 6" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 10, fill: T.textMut }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: T.textMut }} axisLine={false} tickLine={false} domain={[70, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="v" name="Latency (ms)" stroke={T.amber} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

// ─── CHANGES & AUDIT PAGE ─────────────────────────────────────────────────────
function ChangesAuditPage() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const cats = ["All", "System Change", "Deployment", "Flow Validation", "Policy Change", "Rule Update"];
  const catColors = { "System Change": T.red, "Deployment": T.blue, "Flow Validation": T.green, "Policy Change": T.amber, "Rule Update": T.accent };
  const catBadge = { "System Change": "red", "Deployment": "blue", "Flow Validation": "green", "Policy Change": "amber", "Rule Update": "accent" };
  const filtered = useMemo(() => {
    let d = DATA.auditLog;
    if (search) d = d.filter(e => Object.values(e).some(v => String(v).toLowerCase().includes(search.toLowerCase())));
    if (filter !== "All") d = d.filter(e => e.category === filter);
    return d;
  }, [filter, search]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle title="Changes & Audit" subtitle="Chronological activity log — policy changes, deployments, system events" actions={
        <button className="btn btn-secondary" style={{ fontSize: 12 }}><Icon name="download" size={13} color={T.textSec} /> Export Log</button>
      } />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {cats.map(c => <button key={c} className={`tag-filter ${filter === c ? "active" : ""}`} onClick={() => setFilter(c)}>{c}</button>)}
        <div style={{ flex: 1 }} />
        <SearchInput value={search} onChange={setSearch} placeholder="Search log…" />
      </div>
      <Card>
        <div style={{ position: "relative", paddingLeft: 28 }}>
          <div style={{ position: "absolute", left: 11, top: 6, bottom: 0, width: 1, background: T.border }} />
          {filtered.map((e, i) => (
            <div key={e.id} style={{ position: "relative", paddingBottom: i < filtered.length - 1 ? 20 : 0 }}>
              <div style={{ position: "absolute", left: -21, top: 3, width: 10, height: 10, borderRadius: "50%", background: catColors[e.category] || T.accent, border: `2px solid ${T.card}`, zIndex: 1 }} />
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 12.5, fontWeight: 600, color: T.text }}>{e.type}</span>
                  <Badge type={catBadge[e.category] || "gray"}>{e.actor}</Badge>
                </div>
                <span style={{ fontSize: 11, color: T.textMut, flexShrink: 0, marginLeft: 12, fontFamily: "'DM Mono', monospace" }}>{e.time}</span>
              </div>
              <div style={{ fontSize: 12.5, color: T.textSec, lineHeight: 1.6 }}>{e.desc}</div>
            </div>
          ))}
          {filtered.length === 0 && <EmptyState message="No events match the current filter" />}
        </div>
      </Card>
    </div>
  );
}

// ─── REPORTS PAGE ─────────────────────────────────────────────────────────────
function ReportsPage() {
  const [generating, setGenerating] = useState(null);
  const typeColors = { operational: T.accent, analytical: T.green, compliance: T.amber, technical: T.blue };
  const typeBadge  = { operational: "accent", analytical: "green", compliance: "amber", technical: "blue" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle title="Reports" subtitle="Operational summaries, compliance exports, and analytics" actions={
        <button className="btn btn-primary" style={{ fontSize: 12 }}><Icon name="plus" size={13} color="#fff" /> Schedule Report</button>
      } />
      <div style={{ display: "flex", gap: 8 }}>
        {["All", "Operational", "Analytical", "Compliance", "Technical"].map(t => (
          <button key={t} className="tag-filter">{t}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
        {DATA.reports.map(r => {
          const c = typeColors[r.type] || T.accent;
          return (
            <div key={r.id} className="card card-hover" style={{ padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: `${c}12`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name="reports" size={15} color={c} />
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <Badge type="gray">{r.format}</Badge>
                  <Badge type={typeBadge[r.type] || "gray"}>{r.type}</Badge>
                </div>
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 14, fontWeight: 700, color: T.text, marginBottom: 6 }}>{r.name}</div>
              <div style={{ fontSize: 12, color: T.textSec, lineHeight: 1.55, marginBottom: 14 }}>{r.desc}</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 12, borderTop: `1px solid ${T.border}` }}>
                <div>
                  <div style={{ fontSize: 10.5, color: T.textMut }}>Last generated</div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11.5, color: T.textSec, marginTop: 2 }}>{r.generated}</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => { setGenerating(r.id); setTimeout(() => setGenerating(null), 2000); }}>
                    <Icon name="refresh" size={12} color={T.textSec} />
                    {generating === r.id ? " Generating…" : " Regen"}
                  </button>
                  <button className="btn btn-primary" style={{ fontSize: 12 }}>
                    <Icon name="download" size={12} color="#fff" /> {r.size}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── SETTINGS PAGE ────────────────────────────────────────────────────────────
function SettingsPage() {
  const [section, setSection] = useState("Access Control");
  const [saved, setSaved] = useState(false);
  const sections = ["Access Control", "Preferences", "Notification Rules"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <SectionTitle title="Settings" subtitle="Platform configuration, access control, and notification preferences" />
      <div style={{ display: "flex", gap: 20 }}>
        <div style={{ width: 190, flexShrink: 0 }}>
          <Card padding="8px">
            {sections.map(s => (
              <div key={s} onClick={() => setSection(s)} style={{ padding: "10px 12px", borderRadius: 7, cursor: "pointer", fontFamily: "'Syne', sans-serif", fontSize: 12.5, fontWeight: section === s ? 600 : 400, color: section === s ? T.accent : T.textSec, background: section === s ? T.accentSoft : "transparent", marginBottom: 2, transition: "all 0.12s" }}>
                {s}
              </div>
            ))}
          </Card>
        </div>

        <div style={{ flex: 1 }}>
          {section === "Access Control" && (
            <Card>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 700, color: T.text, marginBottom: 20 }}>Access Control</div>
              <div className="table-wrapper" style={{ marginBottom: 24 }}>
                <table>
                  <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Last Active</th><th></th></tr></thead>
                  <tbody>
                    {[["Riya S.", "riya@vynqe.io", "Administrator", "Now"], ["Arjun M.", "arjun@vynqe.io", "Analyst", "2h ago"], ["Priya K.", "priya@vynqe.io", "Viewer", "1d ago"]].map(([name, email, role, active]) => (
                      <tr key={email}>
                        <td style={{ fontWeight: 500 }}>{name}</td>
                        <td className="muted">{email}</td>
                        <td><Badge type={role === "Administrator" ? "accent" : role === "Analyst" ? "amber" : "gray"}>{role}</Badge></td>
                        <td className="muted">{active}</td>
                        <td><button className="btn btn-ghost" style={{ fontSize: 11 }}>Edit</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 11, fontWeight: 600, color: T.textSec, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Permissions</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[["Export Decision Data", true], ["Modify Policy Rules", false], ["Access Audit Log", true], ["Configure Integrations", true]].map(([perm, enabled]) => (
                    <div key={perm} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", border: `1px solid ${T.border}`, borderRadius: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: T.text }}>{perm}</span>
                      <div style={{ width: 36, height: 20, borderRadius: 100, background: enabled ? T.accent : "#E5E7EB", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                        <div style={{ position: "absolute", top: 3, left: enabled ? 17 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {section === "Preferences" && (
            <Card>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 700, color: T.text, marginBottom: 20 }}>Preferences</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {[
                  { label: "Organization Name", type: "text", value: "Vynqe Enterprise" },
                  { label: "Default Date Range", type: "select", options: ["Last 7 days", "Last 30 days", "Last 8 weeks"] },
                  { label: "Stability Baseline Window", type: "select", options: ["7 days", "14 days", "28 days", "90 days"] },
                  { label: "Timezone", type: "select", options: ["UTC", "America/New_York", "Europe/London", "Asia/Kolkata"] },
                ].map(({ label, type, value, options }) => (
                  <div key={label}>
                    <label style={{ fontFamily: "'Syne', sans-serif", fontSize: 11.5, fontWeight: 600, color: T.text, display: "block", marginBottom: 7 }}>{label}</label>
                    {type === "text"
                      ? <input className="input" defaultValue={value} style={{ maxWidth: 320 }} />
                      : <select className="select" style={{ maxWidth: 320 }}>{options.map(o => <option key={o}>{o}</option>)}</select>
                    }
                  </div>
                ))}
              </div>
            </Card>
          )}

          {section === "Notification Rules" && (
            <Card>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 700, color: T.text, marginBottom: 20 }}>Notification Rules</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  ["Stability Score Below Threshold", "Notify when stability drops below 85%", true],
                  ["High Severity Signal", "Notify immediately on High severity signals", true],
                  ["Policy Change Applied", "Notify administrators on policy changes", true],
                  ["Integration Health Degraded", "Notify when integration health degrades", false],
                  ["Daily Operational Summary", "Daily summary of decisions and signals", true],
                ].map(([name, desc, enabled]) => (
                  <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 15px", border: `1px solid ${T.border}`, borderRadius: 8 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: T.text }}>{name}</div>
                      <div style={{ fontSize: 11.5, color: T.textSec, marginTop: 2 }}>{desc}</div>
                    </div>
                    <div style={{ width: 36, height: 20, borderRadius: 100, background: enabled ? T.accent : "#E5E7EB", cursor: "pointer", position: "relative", flexShrink: 0 }}>
                      <div style={{ position: "absolute", top: 3, left: enabled ? 17 : 3, width: 14, height: 14, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
            <button className="btn btn-primary" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}>
              {saved ? <><Icon name="check" size={13} color="#fff" /> Saved</> : "Save Changes"}
            </button>
            <button className="btn btn-secondary">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── PAGE ROUTER ──────────────────────────────────────────────────────────────
function PageContent({ page }) {
  const pages = {
    "Overview":            OverviewPage,
    "Clients Monitor":     ClientsMonitorPage,
    "Continuity":          ContinuityPage,
    "Context & Reasoning": ContextReasoningPage,
    "Signals":             SignalsPage,
    "Pipeline Health":     PipelineHealthPage,
    "Changes & Audit":     ChangesAuditPage,
    "Reports":             ReportsPage,
    "Settings":            SettingsPage,
  };
  const Component = pages[page];
  return Component ? <div className="animate-up"><Component /></div> : <div>Page not found</div>;
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function VynqeDashboard() {
  const [activePage, setActivePage] = useState("Overview");
  const [collapsed, setCollapsed] = useState(false);
  const [notifications, setNotifications] = useState(4);

  return (
    <>
      <style>{GLOBAL_STYLE}</style>
      <div className="grain" style={{ display: "flex", height: "100vh", background: T.bg, fontFamily: "'DM Sans', system-ui, sans-serif", overflow: "hidden" }}>
        <Sidebar active={activePage} setActive={setActivePage} collapsed={collapsed} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
          <TopBar
            active={activePage}
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            notifications={notifications}
            clearNotifs={() => setNotifications(0)}
          />
          <main style={{ flex: 1, overflowY: "auto", padding: "22px 26px" }}>
            <PageContent page={activePage} />
          </main>
        </div>
      </div>
    </>
  );
}