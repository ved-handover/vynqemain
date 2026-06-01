// ─── NAV STRUCTURE ────────────────────────────────────────────────────────────
export const NAV = [
  { l: "Overview",     icon: "LayoutGrid",  g: "Core"   },
  { l: "Clients",      icon: "Users",       g: "Core"   },
  { l: "Decisions",    icon: "List",        g: "Core"   },
  { l: "Signals",      icon: "Radio",       g: "Core"   },
  { l: "Integrations", icon: "Plug",        g: "System" },
  { l: "Reports",      icon: "FileBarChart",g: "System" },
  { l: "AI Usage",     icon: "Zap",         g: "System" },
  { l: "Settings",     icon: "Settings",    g: "System" },
];

// ─── CLIENTS ──────────────────────────────────────────────────────────────────
export const CLIENTS = [
  {
    id: "SBI", name: "State Bank of India",
    stability: 94, verification: 96, flows: 3240, signals: 2, status: "stable", lastSeen: "2m ago",
    segment: "Public Sector Banking", tier: "Enterprise",
    tokensUsed: 4820000, tokenBudget: 6000000,
    creditScore: 96, riskProfile: "Low", avgConfidence: 0.93,
    monthlyDecisions: [310, 328, 344, 388, 362, 401, 419, 433],
    topDecisionTypes: [["Credit Approval", 48], ["Loan Approval", 31], ["Risk Rejection", 21]],
    contacts: [{ name: "Rajesh Nair", role: "Integration Lead", email: "rnair@sbi.co.in" }],
    integrations: ["Finacle CBS", "Snowflake DWH", "CIBIL Score API"],
    complianceScore: 98, lastAudit: "2024-11-10",
  },
  {
    id: "HDFC", name: "HDFC Bank",
    stability: 91, verification: 93, flows: 2880, signals: 3, status: "stable", lastSeen: "4m ago",
    segment: "Private Sector Banking", tier: "Enterprise",
    tokensUsed: 3910000, tokenBudget: 5000000,
    creditScore: 93, riskProfile: "Low", avgConfidence: 0.90,
    monthlyDecisions: [280, 298, 322, 357, 344, 387, 395, 422],
    topDecisionTypes: [["Credit Approval", 52], ["Policy Rejection", 27], ["Loan Escalation", 21]],
    contacts: [{ name: "Priya Mehta", role: "Data Ops Lead", email: "pmehta@hdfcbank.com" }],
    integrations: ["Salesforce CRM", "Temenos T24", "CIBIL Score API"],
    complianceScore: 95, lastAudit: "2024-11-08",
  },
  {
    id: "KMB", name: "Kotak Mahindra Bank",
    stability: 87, verification: 88, flows: 1940, signals: 5, status: "drifting", lastSeen: "8m ago",
    segment: "Private Sector Banking", tier: "Growth",
    tokensUsed: 2240000, tokenBudget: 3000000,
    creditScore: 88, riskProfile: "Medium", avgConfidence: 0.82,
    monthlyDecisions: [190, 200, 210, 220, 215, 235, 240, 250],
    topDecisionTypes: [["Loan Approval", 44], ["Risk Rejection", 33], ["Credit Approval", 23]],
    contacts: [{ name: "Amit Shah", role: "Platform Architect", email: "ashah@kotak.com" }],
    integrations: ["Salesforce CRM", "Snowflake DWH"],
    complianceScore: 87, lastAudit: "2024-11-05",
  },
  {
    id: "NB1", name: "Aditya Birla Finance",
    stability: 82, verification: 79, flows: 1100, signals: 7, status: "alert", lastSeen: "12m ago",
    segment: "NBFC", tier: "Growth",
    tokensUsed: 1480000, tokenBudget: 2000000,
    creditScore: 79, riskProfile: "High", avgConfidence: 0.70,
    monthlyDecisions: [120, 115, 130, 125, 140, 138, 145, 150],
    topDecisionTypes: [["Credit Approval", 55], ["Loan Escalation", 30], ["Risk Rejection", 15]],
    contacts: [{ name: "Sanjana Reddy", role: "Risk Analyst", email: "sreddy@abfinance.in" }],
    integrations: ["FIS Decision IQ", "CIBIL Score API"],
    complianceScore: 78, lastAudit: "2024-10-30",
  },
  {
    id: "INS1", name: "ICICI Prudential Life",
    stability: 90, verification: 91, flows: 880, signals: 1, status: "stable", lastSeen: "6m ago",
    segment: "Insurance", tier: "Growth",
    tokensUsed: 980000, tokenBudget: 1500000,
    creditScore: 91, riskProfile: "Low", avgConfidence: 0.89,
    monthlyDecisions: [88, 92, 95, 100, 98, 105, 108, 112],
    topDecisionTypes: [["Policy Rejection", 58], ["Credit Approval", 28], ["Loan Approval", 14]],
    contacts: [{ name: "Vikram Joshi", role: "Compliance Head", email: "vjoshi@icicipru.com" }],
    integrations: ["Salesforce CRM", "Temenos T24"],
    complianceScore: 94, lastAudit: "2024-11-12",
  },
  {
    id: "LP1", name: "Navi Technologies",
    stability: 78, verification: 75, flows: 520, signals: 9, status: "alert", lastSeen: "1h ago",
    segment: "Fintech Lending", tier: "Starter",
    tokensUsed: 640000, tokenBudget: 1000000,
    creditScore: 75, riskProfile: "High", avgConfidence: 0.65,
    monthlyDecisions: [55, 58, 60, 62, 64, 68, 70, 75],
    topDecisionTypes: [["Loan Escalation", 50], ["Credit Approval", 35], ["Risk Rejection", 15]],
    contacts: [{ name: "Kiran Nair", role: "Tech Lead", email: "knair@navi.com" }],
    integrations: ["CIBIL Score API"],
    complianceScore: 72, lastAudit: "2024-10-25",
  },
];

// ─── TIMELINE ─────────────────────────────────────────────────────────────────
export const TIMELINE = [
  { t: "W1", decisions: 360, interrupted: 28, stability: 88, verified: 332 },
  { t: "W2", decisions: 298, interrupted: 48, stability: 84, verified: 250 },
  { t: "W3", decisions: 344, interrupted: 22, stability: 91, verified: 322 },
  { t: "W4", decisions: 388, interrupted: 31, stability: 89, verified: 357 },
  { t: "W5", decisions: 362, interrupted: 18, stability: 93, verified: 344 },
  { t: "W6", decisions: 401, interrupted: 14, stability: 96, verified: 387 },
  { t: "W7", decisions: 419, interrupted: 24, stability: 92, verified: 395 },
  { t: "W8", decisions: 433, interrupted: 11, stability: 94, verified: 422 },
];

export const STABILITY_TREND = [
  { t: "W1", score: 88, base: 85 }, { t: "W2", score: 84, base: 85 },
  { t: "W3", score: 91, base: 85 }, { t: "W4", score: 89, base: 85 },
  { t: "W5", score: 93, base: 85 }, { t: "W6", score: 96, base: 85 },
  { t: "W7", score: 92, base: 85 }, { t: "W8", score: 94, base: 85 },
];

export const DRIFT_TREND = [
  { t: "W1", score: 12, approval: 72, rejection: 12 },
  { t: "W2", score: 18, approval: 68, rejection: 15 },
  { t: "W3", score: 12, approval: 75, rejection: 10 },
  { t: "W4", score: 15, approval: 79, rejection: 13 },
  { t: "W5", score: 11, approval: 77, rejection: 11 },
  { t: "W6", score:  9, approval: 83, rejection: 9  },
  { t: "W7", score: 13, approval: 80, rejection: 14 },
  { t: "W8", score: 10, approval: 82, rejection: 10 },
];

// ─── DECISIONS ────────────────────────────────────────────────────────────────
export const DECISIONS = [
  { id: "DEC-20041", client: "SBI",  type: "Credit Approval",  ts: "2024-11-14 09:22", segment: "Retail",     outcome: "Approved",  status: "Verified",    confidence: 0.94, marker: "VRF-441" },
  { id: "DEC-20040", client: "HDFC", type: "Loan Escalation",  ts: "2024-11-14 09:18", segment: "Enterprise", outcome: "Escalated", status: "Incomplete",  confidence: 0.71, marker: "VRF-440" },
  { id: "DEC-20039", client: "KMB",  type: "Risk Rejection",   ts: "2024-11-14 09:14", segment: "Government", outcome: "Rejected",  status: "Verified",    confidence: 0.88, marker: "VRF-439" },
  { id: "DEC-20038", client: "NB1",  type: "Credit Approval",  ts: "2024-11-14 09:09", segment: "Retail",     outcome: "Approved",  status: "Interrupted", confidence: 0.62, marker: "VRF-438" },
  { id: "DEC-20037", client: "SBI",  type: "Loan Approval",    ts: "2024-11-14 09:04", segment: "Enterprise", outcome: "Approved",  status: "Verified",    confidence: 0.91, marker: "VRF-437" },
  { id: "DEC-20036", client: "INS1", type: "Policy Rejection", ts: "2024-11-14 08:58", segment: "Healthcare", outcome: "Rejected",  status: "Verified",    confidence: 0.87, marker: "VRF-436" },
  { id: "DEC-20035", client: "LP1",  type: "Loan Escalation",  ts: "2024-11-14 08:51", segment: "Retail",     outcome: "Escalated", status: "Incomplete",  confidence: 0.68, marker: "VRF-435" },
  { id: "DEC-20034", client: "HDFC", type: "Credit Approval",  ts: "2024-11-14 08:44", segment: "Enterprise", outcome: "Approved",  status: "Verified",    confidence: 0.93, marker: "VRF-434" },
  { id: "DEC-20033", client: "SBI",  type: "Risk Rejection",   ts: "2024-11-14 08:37", segment: "Government", outcome: "Rejected",  status: "Verified",    confidence: 0.89, marker: "VRF-433" },
  { id: "DEC-20032", client: "NB1",  type: "Credit Approval",  ts: "2024-11-14 08:29", segment: "Healthcare", outcome: "Approved",  status: "Interrupted", confidence: 0.55, marker: "VRF-432" },
  { id: "DEC-20031", client: "KMB",  type: "Loan Approval",    ts: "2024-11-14 08:22", segment: "Retail",     outcome: "Approved",  status: "Verified",    confidence: 0.96, marker: "VRF-431" },
  { id: "DEC-20030", client: "HDFC", type: "Policy Rejection", ts: "2024-11-14 08:14", segment: "Enterprise", outcome: "Rejected",  status: "Verified",    confidence: 0.82, marker: "VRF-430" },
];

// ─── SIGNALS ──────────────────────────────────────────────────────────────────
export const SIGNALS = [
  { id: "SIG-001", type: "Interrupted Flow",  desc: "Decision chain broken at validation stage — NB1 batch run",                  sev: "High",   client: "NB1",  status: "open",      time: "4m ago"  },
  { id: "SIG-002", type: "Invalid Transition", desc: "State jump from Created → Finalized without Reviewed checkpoint",             sev: "High",   client: "LP1",  status: "open",      time: "19m ago" },
  { id: "SIG-003", type: "Missing Context",    desc: "SBI context payload incomplete — income and risk profile fields absent",      sev: "Medium", client: "SBI",  status: "open",      time: "37m ago" },
  { id: "SIG-004", type: "Drift Detected",     desc: "Approval pattern shifted +14% from 28-day baseline in KMB retail segment",   sev: "Medium", client: "KMB",  status: "reviewing", time: "1h ago"  },
  { id: "SIG-005", type: "Stability Decrease", desc: "Session continuity score dropped below threshold (82%) in LP1 environment",  sev: "Low",    client: "LP1",  status: "reviewing", time: "3h ago"  },
  { id: "SIG-006", type: "Missing Context",    desc: "Segment context fields missing in HDFC batch processing run overnight",      sev: "Medium", client: "HDFC", status: "resolved",  time: "4h ago"  },
  { id: "SIG-007", type: "Drift Detected",     desc: "Rejection rate variance exceeds 2σ across Q3 cohort in NB1",                sev: "Low",    client: "NB1",  status: "resolved",  time: "6h ago"  },
  { id: "SIG-008", type: "Interrupted Flow",   desc: "Validation timeout on INS1 for 12 consecutive requests — resolved",          sev: "High",   client: "INS1", status: "resolved",  time: "8h ago"  },
];

// ─── AUDIT ────────────────────────────────────────────────────────────────────
export const AUDIT = [
  { id: "AUD-001", time: "Today 09:22",  type: "Flow Validation", desc: "412 decision flows re-validated after policy refresh across SBI prod environment", actor: "System", cat: "flow"   },
  { id: "AUD-002", time: "Today 09:14",  type: "Policy Change",   desc: "Escalation threshold updated 0.72 → 0.78 confidence floor for HDFC",             actor: "Admin",  cat: "policy" },
  { id: "AUD-003", time: "Today 08:52",  type: "Rule Update",     desc: "Segment filter for Government adjusted — 3 rules modified in KMB environment",    actor: "System", cat: "rule"   },
  { id: "AUD-004", time: "Today 07:30",  type: "System Change",   desc: "Vynqe layer artifact reloaded — v2.1.4 → v2.2.0 across all client environments", actor: "Deploy", cat: "system" },
  { id: "AUD-005", time: "Yesterday",    type: "Flow Validation", desc: "Nightly validation run completed — 0 critical failures across all 6 clients",     actor: "System", cat: "flow"   },
  { id: "AUD-006", time: "Yesterday",    type: "Policy Change",   desc: "Approval confidence floor raised 0.60 → 0.65 for NB1 NBFC environment",          actor: "Admin",  cat: "policy" },
  { id: "AUD-007", time: "2 days ago",   type: "Rule Update",     desc: "Healthcare segment exclusion list updated with 4 new codes in INS1",              actor: "Admin",  cat: "rule"   },
  { id: "AUD-008", time: "2 days ago",   type: "System Change",   desc: "Scheduled backup completed — all decision logs archived for LP1",                actor: "System", cat: "system" },
];

// ─── INTEGRATIONS ─────────────────────────────────────────────────────────────
export const INTEGRATIONS = [
  { id: "INT-001", name: "Salesforce CRM",   type: "CRM",           status: "connected",    health: "healthy",  lastSync: "2 min ago",  freq: "Every 5 min",  records: 12440  },
  { id: "INT-002", name: "Finacle CBS",      type: "Core Banking",  status: "connected",    health: "healthy",  lastSync: "1 min ago",  freq: "Real-time",    records: 88230  },
  { id: "INT-003", name: "Snowflake DWH",    type: "Data Warehouse",status: "connected",    health: "degraded", lastSync: "18 min ago", freq: "Every 15 min", records: 204100 },
  { id: "INT-004", name: "Temenos T24",      type: "Lending",       status: "connected",    health: "healthy",  lastSync: "3 min ago",  freq: "Every 10 min", records: 34210  },
  { id: "INT-005", name: "FIS Decision IQ",  type: "Rule Engine",   status: "disconnected", health: "offline",  lastSync: "3 days ago", freq: "Daily",        records: 0      },
  { id: "INT-006", name: "CIBIL Score API",  type: "Credit Bureau", status: "connected",    health: "healthy",  lastSync: "5 min ago",  freq: "On-demand",    records: 1088   },
];

// ─── REPORTS ──────────────────────────────────────────────────────────────────
export const REPORTS = [
  { id: "RPT-001", name: "Weekly Continuity Review",   desc: "Decision volume, stability metrics, and flow completeness across all clients", generated: "2024-11-14 06:00", format: "PDF", size: "2.4 MB", type: "operational" },
  { id: "RPT-002", name: "Drift Analysis Report",      desc: "Segment-level drift patterns and variance analysis for last 28 days",          generated: "2024-11-13 18:00", format: "PDF", size: "1.8 MB", type: "analytical"  },
  { id: "RPT-003", name: "Full Audit Trail Export",    desc: "Complete audit log with all policy changes, rule updates, and system events",  generated: "2024-11-13 12:00", format: "CSV", size: "4.1 MB", type: "compliance"  },
  { id: "RPT-004", name: "Decision Flow Traceability", desc: "Full flow traceability report for decision continuity verification",           generated: "2024-11-12 18:00", format: "PDF", size: "3.2 MB", type: "compliance"  },
  { id: "RPT-005", name: "Signal Summary",             desc: "All signals raised in the reporting period with resolution status",            generated: "2024-11-12 12:00", format: "PDF", size: "1.2 MB", type: "operational" },
  { id: "RPT-006", name: "Integration Health Report",  desc: "Connection status, sync latency, and error rates for all integrations",        generated: "2024-11-11 18:00", format: "PDF", size: "0.9 MB", type: "technical"   },
];

// ─── CONTEXTS ─────────────────────────────────────────────────────────────────
export const CONTEXTS = [
  { id: "CTX-001", client: "SBI",  type: "Credit Attribution",   ts: "2024-11-14 09:22", status: "complete",   fields: 12, missing: 0, decisions: 88 },
  { id: "CTX-002", client: "HDFC", type: "Revenue Attribution",  ts: "2024-11-14 09:18", status: "complete",   fields: 10, missing: 0, decisions: 76 },
  { id: "CTX-003", client: "KMB",  type: "Engagement Context",   ts: "2024-11-14 08:44", status: "partial",    fields: 9,  missing: 2, decisions: 63 },
  { id: "CTX-004", client: "NB1",  type: "Risk Assessment",      ts: "2024-11-14 08:37", status: "incomplete", fields: 8,  missing: 3, decisions: 41 },
  { id: "CTX-005", client: "INS1", type: "Policy Transparency",  ts: "2024-11-14 08:22", status: "complete",   fields: 11, missing: 0, decisions: 49 },
  { id: "CTX-006", client: "LP1",  type: "Behavioural Decision", ts: "2024-11-14 08:14", status: "partial",    fields: 9,  missing: 1, decisions: 55 },
];

// ─── TOKEN USAGE ──────────────────────────────────────────────────────────────
export const TOKEN_USAGE_WEEKLY = [
  { t: "W1", tokens: 1.2, usd: 0.9,  promptT: 0.7, completionT: 0.5 },
  { t: "W2", tokens: 1.4, usd: 1.1,  promptT: 0.8, completionT: 0.6 },
  { t: "W3", tokens: 1.8, usd: 1.4,  promptT: 1.1, completionT: 0.7 },
  { t: "W4", tokens: 2.1, usd: 1.8,  promptT: 1.3, completionT: 0.8 },
  { t: "W5", tokens: 1.9, usd: 1.6,  promptT: 1.1, completionT: 0.8 },
  { t: "W6", tokens: 2.4, usd: 2.0,  promptT: 1.4, completionT: 1.0 },
  { t: "W7", tokens: 2.6, usd: 2.2,  promptT: 1.5, completionT: 1.1 },
  { t: "W8", tokens: 2.9, usd: 2.5,  promptT: 1.7, completionT: 1.2 },
];

export const TOKEN_BY_CLIENT = [
  { client: "SBI",  tokens: 4.82, usd: 4.10, budget: 6.0,  model: "claude-sonnet-4-20250514" },
  { client: "HDFC", tokens: 3.91, usd: 3.32, budget: 5.0,  model: "claude-sonnet-4-20250514" },
  { client: "KMB",  tokens: 2.24, usd: 1.90, budget: 3.0,  model: "claude-haiku-4-5-20251001" },
  { client: "NB1",  tokens: 1.48, usd: 1.25, budget: 2.0,  model: "claude-haiku-4-5-20251001" },
  { client: "INS1", tokens: 0.98, usd: 0.83, budget: 1.5,  model: "claude-haiku-4-5-20251001" },
  { client: "LP1",  tokens: 0.64, usd: 0.54, budget: 1.0,  model: "claude-haiku-4-5-20251001" },
];

export const TOKEN_BY_TYPE = [
  { type: "Credit Approval",  tokens: 5.20, pct: 37.8 },
  { type: "Loan Approval",    tokens: 3.80, pct: 27.6 },
  { type: "Risk Rejection",   tokens: 2.60, pct: 18.9 },
  { type: "Loan Escalation",  tokens: 1.50, pct: 10.9 },
  { type: "Policy Rejection", tokens: 0.65, pct: 4.7  },
];

export const TOKEN_RATE_TREND = [
  { t: "W1", perDecision: 3340, cached: 12 },
  { t: "W2", perDecision: 4700, cached: 18 },
  { t: "W3", perDecision: 5230, cached: 22 },
  { t: "W4", perDecision: 5410, cached: 31 },
  { t: "W5", perDecision: 5250, cached: 35 },
  { t: "W6", perDecision: 5990, cached: 41 },
  { t: "W7", perDecision: 6200, cached: 44 },
  { t: "W8", perDecision: 6700, cached: 48 },
];

// ─── USAGE_DATA (backward compat) ─────────────────────────────────────────────
export const USAGE_DATA = TOKEN_USAGE_WEEKLY;