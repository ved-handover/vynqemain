// ─── IMPORTS ──────────────────────────────────────────────────────────────────
import { useState, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  ComposedChart, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, ReferenceLine, PieChart, Pie, Cell,
} from "recharts";
import {
  LayoutGrid, Users, List, FileText,
  Radio, ClipboardList, FileBarChart, Plug, Settings,
  Search, Bell, Download, RefreshCw, Eye, X, Check, Plus,
  ChevronRight, Menu, AlertTriangle, Info, Lock, Filter,
  Zap, ArrowUpRight, ArrowDownRight, Shield, Activity,
  Building2, CreditCard, BadgeAlert, Cpu, BarChart2, Layers,
  ExternalLink, Mail, ChevronDown, Sparkles, AlertCircle,
} from "lucide-react";

import "./styles.css";
import {
  NAV, CLIENTS, TIMELINE, STABILITY_TREND, DRIFT_TREND,
  DECISIONS, SIGNALS, AUDIT, INTEGRATIONS, REPORTS, CONTEXTS,
  TOKEN_USAGE_WEEKLY, TOKEN_BY_CLIENT, TOKEN_BY_TYPE, TOKEN_RATE_TREND,
} from "./data.js";

// ─── ICON MAP ─────────────────────────────────────────────────────────────────
const ICON_MAP = {
  LayoutGrid, Users, List, FileText,
  Radio, ClipboardList, FileBarChart, Plug, Settings,
  Search, Bell, Download, RefreshCw, Eye, X, Check, Plus,
  ChevronRight, Menu, AlertTriangle, Info, Lock, Filter,
  Zap, ArrowUpRight, ArrowDownRight, Shield, Activity,
  Building2, CreditCard, BadgeAlert, Cpu, BarChart2, Layers,
  ExternalLink, Mail, ChevronDown, Sparkles, AlertCircle,
};
const Icon = ({ name, size = 14, className = "" }) => {
  const Comp = ICON_MAP[name];
  return Comp ? <Comp size={size} className={className} /> : null;
};

// ─── SHARED PRIMITIVES ────────────────────────────────────────────────────────
const Tag = ({ type = "muted", children }) => (
  <span className={`nc-tag nc-tag-${type}`}>{children}</span>
);

const StatusTag = ({ s }) => {
  const map = {
    Verified: ["green", "Verified"], stable: ["green", "Stable"], healthy: ["green", "Healthy"], complete: ["green", "Complete"],
    Incomplete: ["amber", "Incomplete"], drifting: ["amber", "Drifting"], degraded: ["amber", "Degraded"], partial: ["amber", "Partial"],
    Interrupted: ["red", "Interrupted"], alert: ["red", "Alert"], offline: ["red", "Offline"],
  };
  const [type, label] = map[s] || ["muted", s];
  return <Tag type={type}>{label}</Tag>;
};

const SevTag = ({ s }) => {
  if (s === "High")   return <Tag type="red">High</Tag>;
  if (s === "Medium") return <Tag type="amber">Medium</Tag>;
  return <Tag type="blue">Low</Tag>;
};

const Progress = ({ val, max = 100, colorClass = "bg-nc-accent" }) => (
  <div className="nc-progress-track">
    <div className={`nc-progress-fill ${colorClass}`} style={{ width: `${Math.min(100, (val / max) * 100)}%` }} />
  </div>
);

const progressColor = (v) =>
  v >= 90 ? "bg-emerald-400" : v >= 80 ? "bg-amber-400" : "bg-red-400";

const Empty = ({ msg = "No data" }) => (
  <div className="flex flex-col items-center justify-center gap-2 py-10 text-nc-muted">
    <Icon name="Info" size={20} className="text-nc-muted" />
    <span className="text-[12px]">{msg}</span>
  </div>
);

const Tt = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="nc-tooltip">
      <div className="text-[10px] font-semibold text-white/40 mb-1.5 uppercase tracking-widest">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-[11.5px] mb-0.5 last:mb-0">
          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-white/50">{p.name}</span>
          <span className="font-semibold ml-auto pl-3">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const SectionHeader = ({ title, sub, right }) => (
  <div className="flex items-start justify-between mb-5">
    <div>
      <h1 className="font-display text-[22px] font-bold text-nc-text tracking-tight">{title}</h1>
      {sub && <p className="text-[12.5px] text-nc-secondary mt-0.5">{sub}</p>}
    </div>
    {right}
  </div>
);

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ active, setActive, collapsed }) {
  const groups = ["Core", "System"];
  return (
    <div
      className="flex flex-col h-screen sticky top-0 shrink-0 overflow-hidden sidebar-transition"
      style={{ width: collapsed ? 56 : 224, background: 'var(--nc-sidebar)', borderRight: '1px solid rgba(255,255,255,0.04)' }}
    >
      {/* Logo */}
      <div
        className="flex items-center min-h-[56px]"
        style={{
          padding: collapsed ? "0" : "0 14px",
          justifyContent: collapsed ? "center" : "flex-start",
          borderBottom: '1px solid rgba(255,255,255,0.05)'
        }}
      >
        {!collapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                 style={{ background: 'var(--nc-accent)', boxShadow: '0 2px 8px rgba(59,79,168,0.4)' }}>
              <Icon name="Layers" size={13} className="text-white" />
            </div>
            <span className="font-display text-[15px] font-bold tracking-tight" style={{ color: 'rgba(255,255,255,0.85)' }}>neocred</span>
          </div>
        ) : (
          <div className="w-7 h-7 rounded-xl flex items-center justify-center"
               style={{ background: 'rgba(59,79,168,0.6)' }}>
            <Icon name="Layers" size={13} className="text-white" />
          </div>
        )}
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto py-2 px-1.5">
        {groups.map(g => {
          const items = NAV.filter(n => n.g === g);
          return (
            <div key={g}>
              {!collapsed && <div className="sidebar-section-label">{g}</div>}
              {collapsed && <div className="h-3" />}
              {items.map(item => (
                <div
                  key={item.l}
                  className={`nav-item mb-0.5 ${active === item.l ? "active" : ""}`}
                  onClick={() => setActive(item.l)}
                  title={collapsed ? item.l : undefined}
                  style={{ justifyContent: collapsed ? "center" : "flex-start", padding: collapsed ? "8px 0" : undefined }}
                >
                  <Icon
                    name={item.icon}
                    size={14}
                    className={active === item.l ? "text-indigo-300" : ""}
                    style={active !== item.l ? { color: 'rgba(255,255,255,0.35)' } : {}}
                  />
                  {!collapsed && <span className="flex-1">{item.l}</span>}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* User */}
      <div
        className="flex items-center gap-2"
        style={{
          padding: collapsed ? "10px 0" : "10px 12px",
          justifyContent: collapsed ? "center" : "flex-start",
          borderTop: '1px solid rgba(255,255,255,0.05)'
        }}
      >
        <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold"
             style={{ background: 'rgba(59,79,168,0.5)', color: '#C7D2FE' }}>NA</div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-[11.5px] font-medium text-white/80 truncate">Neocred Admin</div>
            <div className="text-[10px] text-white/28">Administrator</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TOP BAR ──────────────────────────────────────────────────────────────────
function TopBar({ active, setCol }) {
  const [notifs, setNotifs] = useState(4);
  const [showSearch, setShowSearch] = useState(false);
  const [search, setSearch] = useState("");

  return (
    <div className="flex items-center gap-2 sticky top-0 z-50 h-14 px-4"
         style={{ background: 'var(--nc-surface)', borderBottom: '1px solid var(--nc-border)', boxShadow: '0 1px 0 rgba(0,0,0,0.04)' }}>
      <button className="nc-btn-ghost !border-0 !p-1.5" onClick={() => setCol(c => !c)}>
        <Icon name="Menu" size={15} className="text-nc-secondary" />
      </button>

      <div className="flex items-center gap-1 text-[12px] text-nc-muted">
        <Icon name="ChevronRight" size={11} className="text-nc-muted" />
        <span className="text-nc-text font-semibold">{active}</span>
      </div>

      <div className="flex-1" />

      <div className="flex gap-2 items-center">
        <select className="nc-select text-[11.5px] h-8">
          <option>All Clients</option>
          {CLIENTS.map(c => <option key={c.id}>{c.name}</option>)}
        </select>
        <select className="nc-select text-[11.5px] h-8">
          <option>Production</option><option>Staging</option>
        </select>
      </div>

      <div className="w-px h-5 bg-nc-border mx-0.5" />

      {showSearch ? (
        <>
          <input
            className="nc-input !w-52 h-8 text-[12px]"
            autoFocus value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search decisions, signals…"
          />
          <button className="nc-btn-ghost !border-0 !p-1.5" onClick={() => { setShowSearch(false); setSearch(""); }}>
            <Icon name="X" size={13} className="text-nc-secondary" />
          </button>
        </>
      ) : (
        <button className="nc-btn-ghost !border-0 !p-1.5" onClick={() => setShowSearch(true)}>
          <Icon name="Search" size={14} className="text-nc-secondary" />
        </button>
      )}

      <button className="nc-btn-ghost !border-0 !p-1.5 relative" onClick={() => setNotifs(0)}>
        <Icon name="Bell" size={15} className="text-nc-secondary" />
        {notifs > 0 && (
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-500 border border-white" />
        )}
      </button>

      <button className="nc-btn-ghost text-[11.5px]">
        <Icon name="Download" size={13} className="text-nc-secondary" /> Export
      </button>
    </div>
  );
}

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────
function OverviewPage() {
  const [period, setPeriod] = useState("8W");
  const interrupted = TIMELINE.reduce((a, r) => a + r.interrupted, 0);
  const openSignals = SIGNALS.filter(s => s.status !== "resolved");
  const highOpen = SIGNALS.filter(s => s.sev === "High" && s.status !== "resolved");

  const kpis = [
    { l: "Total Decisions",   v: "10,560",           sub: "8 weeks · 6 clients",         delta: "+4.2%", up: true  },
    { l: "Completion Rate",   v: "92%",              sub: "vs 85% baseline",              delta: "+7pp",  up: true  },
    { l: "Verified Decisions",v: "94%",              sub: "6% incomplete",                delta: "+2pp",  up: true  },
    { l: "Failed Decisions",  v: interrupted,        sub: "Across 8 periods",             delta: "-12%",  up: true  },
    { l: "Active Alerts",     v: openSignals.length, sub: `${highOpen.length} critical`,  delta: null,    up: false },
  ];

  return (
    <div className="flex flex-col gap-4 appear">
      <SectionHeader
        title="Platform Overview"
        sub="Operational status across 6 client environments · Live"
        right={
          <div className="flex gap-1.5 items-center">
            <span className="flex items-center gap-1 text-[11px] text-nc-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot" /> Live
            </span>
            <div className="w-px h-4 bg-nc-border mx-1" />
            {["4W", "8W", "All"].map(p => (
              <button key={p} className={`filter-pill ${period === p ? "active" : ""}`} onClick={() => setPeriod(p)}>{p}</button>
            ))}
          </div>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-5 gap-3">
        {kpis.map(({ l, v, sub, delta, up }) => (
          <div key={l} className="nc-card p-4">
            <div className="stat-label">{l}</div>
            <div className="stat-num">{v}</div>
            <div className="flex items-center gap-1.5 mt-1.5">
              {delta && (
                <span className={`text-[11px] font-semibold flex items-center gap-0.5 ${up ? "text-emerald-600" : "text-red-500"}`}>
                  <Icon name={up ? "ArrowUpRight" : "ArrowDownRight"} size={11} />
                  {delta}
                </span>
              )}
              <span className="text-[11px] text-nc-muted">{sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main chart + alerts */}
      <div className="grid gap-3.5" style={{ gridTemplateColumns: "1fr 328px" }}>
        <div className="nc-card p-5">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="font-semibold text-[13px] text-nc-text">Decision Volume — 8 Week View</div>
              <div className="text-[11.5px] text-nc-secondary mt-0.5">Total decisions vs failed · completion rate overlay</div>
            </div>
            <div className="flex gap-3">
              {[["bg-nc-accent", "Decisions"], ["bg-red-400", "Failed"], ["bg-nc-accent-mid/40", "Completion %"]].map(([c, l]) => (
                <span key={l} className="flex items-center gap-1.5 text-[11px] text-nc-secondary">
                  <span className={`w-2 h-2 rounded-sm ${c}`} />{l}
                </span>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <ComposedChart data={TIMELINE} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="l" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} domain={[70, 100]} />
              <Tooltip content={<Tt />} cursor={{ fill: "rgba(0,0,0,0.02)" }} />
              <Bar yAxisId="l" dataKey="decisions" name="Decisions" fill="#EDF0FC" radius={[4, 4, 0, 0]} maxBarSize={26} />
              <Bar yAxisId="l" dataKey="interrupted" name="Failed" fill="#FCA5A5" radius={[4, 4, 0, 0]} maxBarSize={26} opacity={0.9} />
              <Line yAxisId="r" type="monotone" dataKey="stability" name="Completion %" stroke="#6B85E0" strokeWidth={2.5} dot={{ r: 3.5, fill: "#6B85E0", strokeWidth: 2, stroke: "#fff" }} />
              <ReferenceLine yAxisId="r" y={85} stroke="#A3A39B" strokeDasharray="3 3" />
            </ComposedChart>
          </ResponsiveContainer>
          <div className="flex gap-1 mt-2.5 items-center">
            <span className="text-[9.5px] text-nc-muted mr-2 uppercase tracking-widest">Health</span>
            {TIMELINE.map((d, i) => (
              <div key={i} className={`flex-1 h-0.5 rounded-full ${d.stability > 92 ? "bg-emerald-400" : d.stability > 87 ? "bg-amber-400" : "bg-red-400"}`} />
            ))}
          </div>
        </div>

        {/* Active alerts */}
        <div className="nc-card p-4">
          <div className="flex items-center justify-between mb-3.5">
            <div className="font-semibold text-[13px] text-nc-text">Active Alerts</div>
            <Tag type="red">{openSignals.length} open</Tag>
          </div>
          <div className="flex flex-col gap-2 overflow-y-auto max-h-[240px]">
            {openSignals.map(sig => (
              <div
                key={sig.id}
                className="signal-row"
                style={{ borderLeft: `2.5px solid ${sig.sev === "High" ? "#F87171" : sig.sev === "Medium" ? "#FBBF24" : "#6B85E0"}` }}
              >
                <div className="flex justify-between mb-1">
                  <span className="text-[12px] font-semibold text-nc-text">{sig.type}</span>
                  <SevTag s={sig.sev} />
                </div>
                <div className="text-[11px] text-nc-secondary leading-relaxed">{sig.desc}</div>
                <div className="text-[10.5px] text-nc-muted mt-1.5">{sig.client} · {sig.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-2 gap-3.5">
        {/* Clients */}
        <div className="nc-card overflow-hidden">
          <div className="flex justify-between items-center px-5 py-3 border-b border-nc-border">
            <span className="font-semibold text-[13px] text-nc-text">Clients</span>
            <Tag type="muted">{CLIENTS.length} connected</Tag>
          </div>
          {CLIENTS.map((cl, i) => (
            <div key={cl.id} className={`flex items-center gap-3 px-5 py-2.5 ${i < CLIENTS.length - 1 ? "border-b border-nc-border" : ""}`}>
              <span className={`w-2 h-2 rounded-full shrink-0 ${cl.status === "stable" ? "bg-emerald-400" : cl.status === "drifting" ? "bg-amber-400" : "bg-red-400"}`} />
              <div className="flex-1 min-w-0">
                <div className="text-[12.5px] font-medium text-nc-text truncate">{cl.name}</div>
                <div className="text-[10.5px] text-nc-muted">{cl.flows.toLocaleString()} decisions · {cl.lastSeen}</div>
              </div>
              <div className="w-20 shrink-0">
                <div className="text-[10px] text-nc-muted mb-1">Completion {cl.stability}%</div>
                <Progress val={cl.stability} colorClass={progressColor(cl.stability)} />
              </div>
              <StatusTag s={cl.status} />
            </div>
          ))}
        </div>

        {/* Audit trail */}
        <div className="nc-card overflow-hidden">
          <div className="flex justify-between items-center px-5 py-3 border-b border-nc-border">
            <span className="font-semibold text-[13px] text-nc-text">Decision Audit</span>
            <Tag type="muted">Last 24h</Tag>
          </div>
          <div className="px-5 py-4 relative">
            <div className="absolute left-[27px] top-5 bottom-4 w-px bg-nc-border" />
            {AUDIT.slice(0, 5).map((e, i) => (
              <div key={e.id} className={`flex gap-4 pl-8 relative ${i < 4 ? "pb-3.5" : ""}`}>
                <div
                  className="absolute left-[22px] top-[5px] w-2.5 h-2.5 rounded-full border-2 border-white z-10"
                  style={{ background: e.cat === "policy" ? "#FBBF24" : e.cat === "system" ? "#6B85E0" : e.cat === "rule" ? "#34D399" : "#A3A39B" }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[12px] font-semibold text-nc-text">{e.type}</span>
                    <Tag type="muted">{e.actor}</Tag>
                    <span className="text-[10.5px] text-nc-muted ml-auto">{e.time}</span>
                  </div>
                  <div className="text-[11.5px] text-nc-secondary leading-relaxed">{e.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CLIENTS ──────────────────────────────────────────────────────────────────
function ClientsPage() {
  const [sel, setSel] = useState(null);
  const [tab, setTab] = useState("Overview");

  const TIER_COLOR = { Enterprise: "blue", Growth: "purple", Starter: "muted" };
  const RISK_COLOR = { Low: "green", Medium: "amber", High: "red" };

  const tokenPct = (c) => Math.round((c.tokensUsed / c.tokenBudget) * 100);
  const tokenColor = (pct) => pct >= 90 ? "text-red-600" : pct >= 70 ? "text-amber-600" : "text-emerald-600";
  const tokenBg = (pct) => pct >= 90 ? "bg-red-400" : pct >= 70 ? "bg-amber-400" : "bg-emerald-400";

  const selClient = sel ? CLIENTS.find(c => c.id === sel) : null;

  return (
    <div className="flex flex-col gap-4 appear">
      <SectionHeader
        title="Clients"
        sub="Operational health, decision throughput, and AI usage for each connected institution"
        right={
          <div className="flex gap-2">
            <button className="nc-btn-ghost text-[11.5px]"><Icon name="Download" size={12} className="text-nc-secondary" /> Export</button>
            <button className="nc-btn-solid text-[11.5px]"><Icon name="Plus" size={12} className="text-white" /> Add Client</button>
          </div>
        }
      />

      {/* Summary pills */}
      <div className="grid grid-cols-4 gap-3">
        {[
          ["Total Clients", CLIENTS.length, "Building2", "bg-indigo-50 text-indigo-600"],
          ["Stable", CLIENTS.filter(c => c.status === "stable").length, "Shield", "bg-emerald-50 text-emerald-600"],
          ["Needs Attention", CLIENTS.filter(c => c.status !== "stable").length, "BadgeAlert", "bg-amber-50 text-amber-600"],
          ["Total AI Usage", "14.07M tokens", "Zap", "bg-purple-50 text-purple-600"],
        ].map(([l, v, icon, cls]) => (
          <div key={l} className="nc-card p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cls}`}>
              <Icon name={icon} size={16} />
            </div>
            <div>
              <div className="stat-label">{l}</div>
              <div className="text-[20px] font-bold text-nc-text tracking-tight">{v}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Grid cards */}
      <div className="grid grid-cols-3 gap-3">
        {CLIENTS.map(cl => {
          const tpct = tokenPct(cl);
          return (
            <div
              key={cl.id}
              onClick={() => setSel(sel === cl.id ? null : cl.id)}
              className={`nc-card p-4 cursor-pointer transition-all duration-150 hover:shadow-md
                          ${sel === cl.id ? "ring-2 ring-nc-accent-mid ring-offset-1" : ""}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-nc-accent-lt flex items-center justify-center
                                  text-[10.5px] font-bold text-nc-accent shrink-0 font-mono-nc">
                    {cl.id}
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-nc-text leading-tight">{cl.name}</div>
                    <div className="text-[11px] text-nc-muted">{cl.segment}</div>
                  </div>
                </div>
                <StatusTag s={cl.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3.5">
                {[
                  ["Decisions", cl.flows.toLocaleString()],
                  ["Alerts", cl.signals],
                  ["Confidence", `${Math.round(cl.avgConfidence * 100)}%`],
                ].map(([l, v]) => (
                  <div key={l} className="bg-nc-surface-alt rounded-lg p-2">
                    <div className="text-[9.5px] text-nc-muted uppercase tracking-wider mb-0.5">{l}</div>
                    <div className="text-[14px] font-bold text-nc-text">{v}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-1.5 mb-3.5">
                {[["Completion Rate", cl.stability], ["Verified Decisions", cl.verification]].map(([l, v]) => (
                  <div key={l}>
                    <div className="flex justify-between mb-0.5">
                      <span className="text-[10.5px] text-nc-secondary">{l}</span>
                      <span className="text-[10.5px] font-semibold text-nc-text">{v}%</span>
                    </div>
                    <Progress val={v} colorClass={progressColor(v)} />
                  </div>
                ))}
              </div>

              <div className="border-t border-nc-border pt-2.5">
                <div className="flex justify-between items-center mb-1">
                  <span className="flex items-center gap-1 text-[10.5px] text-nc-secondary">
                    <Icon name="Zap" size={10} className="text-nc-muted" /> AI Usage
                  </span>
                  <span className={`text-[11px] font-semibold font-mono-nc ${tokenColor(tpct)}`}>
                    {(cl.tokensUsed / 1_000_000).toFixed(2)}M / {(cl.tokenBudget / 1_000_000).toFixed(1)}M
                  </span>
                </div>
                <Progress val={tpct} colorClass={tokenBg(tpct)} />
              </div>

              <div className="flex flex-wrap gap-1 mt-2.5">
                <Tag type={TIER_COLOR[cl.tier]}>{cl.tier}</Tag>
                <Tag type={RISK_COLOR[cl.riskProfile]}>{cl.riskProfile} Risk</Tag>
                <Tag type="muted">{cl.lastSeen}</Tag>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail panel */}
      {selClient && (
        <div className="nc-card overflow-hidden">
          <div className="flex items-start justify-between px-6 py-4 border-b border-nc-border bg-nc-surface-alt/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-nc-accent-lt flex items-center justify-center text-[11px] font-bold text-nc-accent font-mono-nc">{selClient.id}</div>
              <div>
                <div className="font-display text-[17px] font-bold text-nc-text">{selClient.name}</div>
                <div className="text-[11.5px] text-nc-secondary">{selClient.segment} · {selClient.tier} Tier · Last active {selClient.lastSeen}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusTag s={selClient.status} />
              <button className="nc-btn-ghost !p-1.5 !border-0" onClick={() => setSel(null)}>
                <Icon name="X" size={14} className="text-nc-secondary" />
              </button>
            </div>
          </div>

          <div className="flex gap-0 border-b border-nc-border px-6 bg-nc-surface">
            {["Overview", "Decisions", "AI Usage", "Integrations"].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2.5 text-[12px] font-medium border-b-2 -mb-px transition-colors duration-100
                  ${tab === t ? "border-nc-accent text-nc-accent" : "border-transparent text-nc-secondary hover:text-nc-text"}`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="p-6">
            {tab === "Overview" && (
              <div className="grid grid-cols-3 gap-5">
                <div className="col-span-2 flex flex-col gap-4">
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      ["Completion Rate",   `${selClient.stability}%`,        progressColor(selClient.stability)],
                      ["Verified Decisions",`${selClient.verification}%`,     progressColor(selClient.verification)],
                      ["Compliance",        `${selClient.complianceScore}%`,   progressColor(selClient.complianceScore)],
                      ["Avg Confidence",    `${Math.round(selClient.avgConfidence * 100)}%`, "bg-nc-accent"],
                    ].map(([l, v, cls]) => (
                      <div key={l} className="bg-nc-surface-alt rounded-xl p-3">
                        <div className="text-[10px] text-nc-muted uppercase tracking-wider mb-2">{l}</div>
                        <div className="text-[20px] font-bold text-nc-text">{v}</div>
                        <Progress val={parseInt(v)} colorClass={cls} />
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="text-[12px] font-semibold text-nc-text mb-2.5">Decision Volume — 8 Weeks</div>
                    <ResponsiveContainer width="100%" height={110}>
                      <AreaChart data={selClient.monthlyDecisions.map((v, i) => ({ t: `W${i + 1}`, v }))} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                        <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
                        <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                        <Tooltip content={<Tt />} />
                        <Area type="monotone" dataKey="v" name="Decisions" stroke="#6B85E0" strokeWidth={2.5} fill="#EDF0FC" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div>
                    <div className="text-[12px] font-semibold text-nc-text mb-2.5">Decision Type Breakdown</div>
                    <div className="flex flex-col gap-2">
                      {selClient.topDecisionTypes.map(([type, pct]) => (
                        <div key={type} className="flex items-center gap-3">
                          <div className="w-32 text-[11.5px] text-nc-secondary shrink-0">{type}</div>
                          <div className="flex-1">
                            <Progress val={pct} colorClass="bg-nc-accent" />
                          </div>
                          <div className="text-[11.5px] font-semibold text-nc-text w-8 text-right">{pct}%</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="bg-nc-surface-alt rounded-xl p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-nc-muted mb-3">Primary Contact</div>
                    {selClient.contacts.map(ct => (
                      <div key={ct.email}>
                        <div className="text-[13px] font-semibold text-nc-text">{ct.name}</div>
                        <div className="text-[11.5px] text-nc-secondary mb-2">{ct.role}</div>
                        <a href={`mailto:${ct.email}`} className="flex items-center gap-1.5 text-[11.5px] text-nc-accent hover:underline">
                          <Icon name="Mail" size={11} /> {ct.email}
                        </a>
                      </div>
                    ))}
                  </div>

                  <div className="bg-nc-surface-alt rounded-xl p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-nc-muted mb-3">Account Info</div>
                    {[
                      ["Client ID",    selClient.id],
                      ["Risk Profile", selClient.riskProfile],
                      ["Tier",         selClient.tier],
                      ["Last Audit",   selClient.lastAudit],
                      ["Open Alerts",  selClient.signals],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-1.5 border-b border-nc-border last:border-b-0">
                        <span className="text-[11.5px] text-nc-secondary">{k}</span>
                        <span className="text-[11.5px] font-medium text-nc-text nc-mono">{v}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-nc-surface-alt rounded-xl p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-nc-muted mb-3">Connected Integrations</div>
                    <div className="flex flex-col gap-1.5">
                      {selClient.integrations.map(int => (
                        <div key={int} className="flex items-center gap-2 text-[11.5px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                          <span className="text-nc-text">{int}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "AI Usage" && (
              <ClientTokenTab client={selClient} />
            )}

            {tab === "Decisions" && (
              <div className="overflow-x-auto">
                <table>
                  <thead><tr>
                    <th>Decision ID</th><th>Type</th><th>Timestamp</th><th>Outcome</th><th>Confidence</th><th>Status</th>
                  </tr></thead>
                  <tbody>
                    {DECISIONS.filter(d => d.client === selClient.id).map(row => (
                      <tr key={row.id}>
                        <td className="nc-mono">{row.id}</td>
                        <td className="text-nc-secondary">{row.type}</td>
                        <td className="nc-mono">{row.ts}</td>
                        <td>
                          <span className={`text-[12px] font-semibold ${row.outcome === "Approved" ? "text-emerald-600" : row.outcome === "Rejected" ? "text-red-500" : "text-amber-600"}`}>
                            {row.outcome}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-12"><Progress val={row.confidence * 100} colorClass={row.confidence > 0.85 ? "bg-emerald-400" : row.confidence > 0.7 ? "bg-amber-400" : "bg-red-400"} /></div>
                            <span className="text-[11px] text-nc-secondary">{Math.round(row.confidence * 100)}%</span>
                          </div>
                        </td>
                        <td><StatusTag s={row.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {DECISIONS.filter(d => d.client === selClient.id).length === 0 && <Empty msg="No decisions for this client in current view" />}
              </div>
            )}

            {tab === "Integrations" && (
              <div className="grid grid-cols-3 gap-3">
                {INTEGRATIONS.filter(int =>
                  selClient.integrations.some(name => int.name.includes(name.split(" ")[0]))
                ).map(int => (
                  <div key={int.id} className="bg-nc-surface-alt rounded-xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-[13px] font-semibold text-nc-text">{int.name}</div>
                      <StatusTag s={int.health} />
                    </div>
                    <div className="text-[11px] text-nc-muted mb-2">{int.type}</div>
                    <div className="text-[11px] text-nc-secondary">Last sync: {int.lastSync}</div>
                    <div className="text-[11px] text-nc-secondary">Freq: {int.freq}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ClientTokenTab({ client }) {
  const tpct = Math.round((client.tokensUsed / client.tokenBudget) * 100);
  const weeks = client.monthlyDecisions.map((v, i) => ({
    t: `W${i + 1}`,
    tokens: ((client.tokensUsed / 1_000_000) * (v / client.flows) * 8).toFixed(2),
  }));

  return (
    <div className="grid grid-cols-2 gap-5">
      <div className="flex flex-col gap-4">
        <div className="bg-nc-surface-alt rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-nc-muted mb-3">Budget Status</div>
          <div className="flex items-end gap-2 mb-2">
            <span className="text-[28px] font-bold text-nc-text tracking-tight">{(client.tokensUsed / 1_000_000).toFixed(2)}M</span>
            <span className="text-nc-secondary text-[13px] pb-0.5">/ {(client.tokenBudget / 1_000_000).toFixed(1)}M</span>
          </div>
          <Progress val={tpct} colorClass={tpct >= 90 ? "bg-red-400" : tpct >= 70 ? "bg-amber-400" : "bg-emerald-400"} />
          <div className="flex justify-between mt-1.5">
            <span className="text-[11px] text-nc-muted">Used</span>
            <span className={`text-[11.5px] font-semibold ${tpct >= 90 ? "text-red-600" : tpct >= 70 ? "text-amber-600" : "text-emerald-600"}`}>{tpct}%</span>
          </div>
        </div>
        <div className="bg-nc-surface-alt rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-nc-muted mb-3">Model</div>
          <div className="nc-mono text-[12px] text-nc-text">{TOKEN_BY_CLIENT.find(t => t.client === client.id)?.model || "—"}</div>
        </div>
        <div className="bg-nc-surface-alt rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-nc-muted mb-3">Estimated Cost (8W)</div>
          <div className="text-[24px] font-bold text-nc-text">
            ${TOKEN_BY_CLIENT.find(t => t.client === client.id)?.usd.toFixed(2) || "—"}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <div>
          <div className="text-[12px] font-semibold text-nc-text mb-2.5">Weekly Usage Trend (M)</div>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={weeks} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tt />} />
              <Area type="monotone" dataKey="tokens" name="Tokens (M)" stroke="#A855F7" strokeWidth={2.5} fill="#F5F3FF" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ─── DECISIONS WORKSPACE (unified) ────────────────────────────────────────────
function DecisionsPage() {
  const [activeLayer, setActiveLayer] = useState("explorer");
  const [search, setSearch] = useState("");
  const [statusF, setStatusF] = useState("All");
  const [sel, setSel] = useState(null);
  const [sortCol, setSortCol] = useState("id");
  const [sortDir, setSortDir] = useState("desc");
  const [pg, setPg] = useState(1);
  const pageSize = 8;

  const totDec = TIMELINE.reduce((a, r) => a + r.decisions, 0);
  const totInterrupted = TIMELINE.reduce((a, r) => a + r.interrupted, 0);
  const approvalRate = Math.round((DECISIONS.filter(d => d.outcome === "Approved").length / DECISIONS.length) * 100);
  const avgConf = Math.round((DECISIONS.reduce((a, d) => a + d.confidence, 0) / DECISIONS.length) * 100);
  const avgStability = Math.round(TIMELINE.reduce((a, r) => a + r.stability, 0) / TIMELINE.length);

  const driftSignals = SIGNALS.filter(s => s.type === "Drift Detected" || s.type === "Stability Decrease" || s.type === "Interrupted Flow");
  const incompleteCtx = CONTEXTS.filter(c => c.status !== "complete");
  const totalMissing = CONTEXTS.reduce((a, c) => a + c.missing, 0);

  const filtered = useMemo(() => {
    let d = [...DECISIONS];
    if (search) d = d.filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(search.toLowerCase())));
    if (statusF !== "All") d = d.filter(r => r.status === statusF);
    d.sort((a, b) => {
      let av = a[sortCol], bv = b[sortCol];
      if (typeof av === "string") { av = av.toLowerCase(); bv = bv.toLowerCase(); }
      return sortDir === "asc" ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
    return d;
  }, [search, statusF, sortCol, sortDir]);

  const paged = filtered.slice((pg - 1) * pageSize, pg * pageSize);
  const totalPages = Math.ceil(filtered.length / pageSize);
  const sort = col => {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("asc"); }
  };
  const SortI = ({ col }) => (
    <span className={`ml-1 text-[10px] ${sortCol === col ? "text-nc-accent" : "text-nc-muted"}`}>
      {sortCol === col ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
    </span>
  );

  const FLOW_STEPS = ["Created", "Context Loaded", "Validated", "Reviewed", "Finalized"];

  const layers = [
    { id: "timeline",  label: "Timeline" },
    { id: "signals",   label: "Operational Signals" },
    { id: "context",   label: "Decision Context" },
    { id: "explorer",  label: "Decision Explorer" },
  ];

  return (
    <div className="flex flex-col gap-4 appear">
      <SectionHeader
        title="Decision Operations"
        sub="Unified operational workspace — volume, health, context quality, and audit trail"
        right={
          <div className="flex gap-1.5 items-center">
            <span className="flex items-center gap-1 text-[11px] text-nc-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot" /> Live
            </span>
          </div>
        }
      />

      {/* Layer 1 — KPIs */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { l: "Total Decisions",  v: totDec.toLocaleString(), sub: "8 weeks",           delta: "+4.2%", up: true  },
          { l: "Approval Rate",    v: `${approvalRate}%`,      sub: "of all decisions",   delta: "+2pp",  up: true  },
          { l: "Failed Decisions", v: totInterrupted,          sub: "across 8 periods",   delta: "-12%",  up: true  },
          { l: "Avg Confidence",   v: `${avgConf}%`,           sub: "decision confidence",delta: "+1pp",  up: true  },
          { l: "Completion Rate",  v: `${avgStability}%`,      sub: "vs 85% baseline",    delta: "+7pp",  up: true  },
        ].map(({ l, v, sub, delta, up }) => (
          <div key={l} className="nc-card p-4">
            <div className="stat-label">{l}</div>
            <div className="stat-num">{v}</div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className={`text-[11px] font-semibold flex items-center gap-0.5 ${up ? "text-emerald-600" : "text-red-500"}`}>
                <Icon name={up ? "ArrowUpRight" : "ArrowDownRight"} size={11} />
                {delta}
              </span>
              <span className="text-[11px] text-nc-muted">{sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Layer nav */}
      <div className="flex gap-1.5">
        {layers.map(layer => (
          <button
            key={layer.id}
            className={`filter-pill ${activeLayer === layer.id ? "active" : ""}`}
            onClick={() => setActiveLayer(layer.id)}
          >
            {layer.label}
          </button>
        ))}
      </div>

      {/* Layer 2 — Timeline */}
      {activeLayer === "timeline" && (
        <div className="flex flex-col gap-3.5">
          <div className="nc-card p-5">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="font-semibold text-[13px] text-nc-text">Weekly Decision Volume</div>
                <div className="text-[11.5px] text-nc-secondary mt-0.5">Verified vs failed · completion rate trend</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <ComposedChart data={TIMELINE} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                <Tooltip content={<Tt />} />
                <Bar dataKey="verified" name="Verified" fill="#6EE7B7" radius={[4, 4, 0, 0]} maxBarSize={26} stackId="a" />
                <Bar dataKey="interrupted" name="Failed" fill="#FCA5A5" radius={[4, 4, 0, 0]} maxBarSize={26} stackId="a" />
                <Line type="monotone" dataKey="stability" name="Completion %" stroke="#6B85E0" strokeWidth={2.5} dot={{ r: 3.5, fill: "#6B85E0", strokeWidth: 2, stroke: "#fff" }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="nc-card p-5">
              <div className="text-[13px] font-semibold text-nc-text mb-4">Completion Rate vs Baseline (85%)</div>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={STABILITY_TREND} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
                  <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} domain={[75, 100]} />
                  <Tooltip content={<Tt />} />
                  <ReferenceLine y={85} stroke="#A3A39B" strokeDasharray="3 3" />
                  <Area type="monotone" dataKey="score" name="Completion %" stroke="#6B85E0" strokeWidth={2.5} fill="#EDF0FC" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="nc-card p-5">
              <div className="text-[13px] font-semibold text-nc-text mb-4">Failed Decisions per Week</div>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={TIMELINE} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
                  <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<Tt />} />
                  <Bar dataKey="interrupted" name="Failed" fill="#FCA5A5" radius={[4, 4, 0, 0]} maxBarSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Approval/rejection trends */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="nc-card p-5">
              <div className="text-[13px] font-semibold text-nc-text mb-4">Approval vs Rejection Rate</div>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={DRIFT_TREND} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
                  <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<Tt />} />
                  <Line type="monotone" dataKey="approval" name="Approval %" stroke="#34D399" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="rejection" name="Rejection %" stroke="#F87171" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="nc-card p-5">
              <div className="text-[13px] font-semibold text-nc-text mb-4">Unusual Activity Score</div>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={DRIFT_TREND} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
                  <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<Tt />} />
                  <ReferenceLine y={15} stroke="#FBBF24" strokeDasharray="3 3" />
                  <Area type="monotone" dataKey="score" name="Activity Score" stroke="#F87171" strokeWidth={2} fill="#FEF2F2" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Client stability matrix */}
          <div className="nc-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-nc-border">
              <span className="font-semibold text-[13px] text-nc-text">Client Decision Health</span>
            </div>
            <table>
              <thead><tr>
                <th>Client</th><th>Completion Rate</th><th>Verified Decisions</th><th>Open Alerts</th><th>Risk Profile</th><th>Status</th>
              </tr></thead>
              <tbody>
                {CLIENTS.map(cl => (
                  <tr key={cl.id}>
                    <td className="font-medium">{cl.name}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-20"><Progress val={cl.stability} colorClass={progressColor(cl.stability)} /></div>
                        <span className="text-[11px] text-nc-secondary">{cl.stability}%</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-20"><Progress val={cl.verification} colorClass={progressColor(cl.verification)} /></div>
                        <span className="text-[11px] text-nc-secondary">{cl.verification}%</span>
                      </div>
                    </td>
                    <td>
                      <Tag type={cl.signals <= 2 ? "green" : cl.signals <= 5 ? "amber" : "red"}>{cl.signals} alerts</Tag>
                    </td>
                    <td>
                      <Tag type={cl.riskProfile === "Low" ? "green" : cl.riskProfile === "Medium" ? "amber" : "red"}>{cl.riskProfile}</Tag>
                    </td>
                    <td><StatusTag s={cl.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Layer 3 — Operational Signals */}
      {activeLayer === "signals" && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-3">
            {[
              ["Approval Spikes",       driftSignals.filter(s => s.type === "Drift Detected").length,    "Unusual approval pattern changes",      "amber"],
              ["Completion Rate Drops", driftSignals.filter(s => s.type === "Stability Decrease").length,"Completion rate below threshold",        "red"],
              ["Workflow Failures",     driftSignals.filter(s => s.type === "Interrupted Flow").length,  "Interrupted or broken decision chains",  "red"],
            ].map(([l, v, sub, color]) => (
              <div key={l} className={`nc-card p-4 border-l-4 ${color === "red" ? "border-l-red-400" : "border-l-amber-400"}`}>
                <div className="stat-label">{l}</div>
                <div className="text-[26px] font-bold text-nc-text tracking-tight">{v}</div>
                <div className="text-[11px] text-nc-muted mt-1">{sub}</div>
              </div>
            ))}
          </div>

          <div className="nc-card p-5">
            <div className="text-[13px] font-semibold text-nc-text mb-4">Confidence Anomalies — 8 Week Trend</div>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={DRIFT_TREND} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
                <Tooltip content={<Tt />} />
                <ReferenceLine y={15} stroke="#FBBF24" strokeDasharray="3 3" label={{ value: "threshold", fontSize: 10, fill: "#A3A39B" }} />
                <Area type="monotone" dataKey="score" name="Anomaly Score" stroke="#F87171" strokeWidth={2} fill="#FEF2F2" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col gap-2">
            {driftSignals.map(sig => (
              <div
                key={sig.id}
                className="signal-row"
                style={{ borderLeft: `3px solid ${sig.sev === "High" ? "#F87171" : sig.sev === "Medium" ? "#FBBF24" : "#6B85E0"}` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[12.5px] font-semibold text-nc-text">{sig.type}</span>
                      <SevTag s={sig.sev} />
                      <StatusTag s={sig.status === "open" ? "alert" : sig.status === "reviewing" ? "drifting" : "stable"} />
                    </div>
                    <div className="text-[12px] text-nc-secondary leading-relaxed">{sig.desc}</div>
                    <div className="text-[10.5px] text-nc-muted mt-1.5">{sig.id} · {sig.client} · {sig.time}</div>
                  </div>
                </div>
              </div>
            ))}
            {driftSignals.length === 0 && <Empty msg="No operational signals at this time" />}
          </div>
        </div>
      )}

      {/* Layer 4 — Decision Context Health */}
      {activeLayer === "context" && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-4 gap-3">
            {[
              ["Total Contexts",    CONTEXTS.length,          "All tracked",            "blue"],
              ["Complete",          CONTEXTS.filter(c => c.status === "complete").length, "All fields present", "green"],
              ["Incomplete",        incompleteCtx.length,     "Missing or partial",     "amber"],
              ["Missing Fields",    totalMissing,             "Across all contexts",    "red"],
            ].map(([l, v, sub, color]) => (
              <div key={l} className={`nc-card p-4 border-l-4 ${color === "red" ? "border-l-red-400" : color === "amber" ? "border-l-amber-400" : color === "green" ? "border-l-emerald-400" : "border-l-indigo-400"}`}>
                <div className="stat-label">{l}</div>
                <div className="text-[26px] font-bold text-nc-text tracking-tight">{v}</div>
                <div className="text-[11px] text-nc-muted mt-1">{sub}</div>
              </div>
            ))}
          </div>

          {incompleteCtx.length > 0 && (
            <div className="nc-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <Icon name="AlertCircle" size={14} className="text-amber-500" />
                <span className="font-semibold text-[13px] text-nc-text">Contexts Requiring Attention</span>
                <Tag type="amber">{incompleteCtx.length} issues</Tag>
              </div>
              <div className="flex flex-col gap-2">
                {incompleteCtx.map(c => (
                  <div key={c.id} className="flex items-center gap-4 p-3 bg-nc-surface-alt rounded-xl border border-nc-border">
                    <div className="w-20 shrink-0">
                      <div className="nc-mono text-[11px] text-nc-secondary">{c.id}</div>
                      <div className="text-[12px] font-semibold text-nc-text">{c.client}</div>
                    </div>
                    <div className="flex-1">
                      <div className="text-[12.5px] font-medium text-nc-text">{c.type}</div>
                      <div className="text-[11px] text-nc-muted">{c.ts}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[11px] text-nc-muted mb-0.5">Decisions affected</div>
                      <div className="text-[16px] font-bold text-nc-text">{c.decisions}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[11px] text-nc-muted mb-0.5">Missing fields</div>
                      <div className="text-[16px] font-bold text-red-500">{c.missing}</div>
                    </div>
                    <StatusTag s={c.status} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="nc-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-nc-border">
              <span className="font-semibold text-[13px] text-nc-text">Decision Context — Full View</span>
            </div>
            <table>
              <thead><tr>
                <th>Context ID</th><th>Client</th><th>Type</th><th>Timestamp</th>
                <th>Status</th><th>Fields</th><th>Missing</th><th>Decisions Affected</th>
              </tr></thead>
              <tbody>
                {CONTEXTS.map(c => (
                  <tr key={c.id}>
                    <td className="nc-mono">{c.id}</td>
                    <td className="font-medium">{c.client}</td>
                    <td className="text-nc-secondary">{c.type}</td>
                    <td className="nc-mono">{c.ts}</td>
                    <td><StatusTag s={c.status} /></td>
                    <td className="text-nc-text">{c.fields}</td>
                    <td>
                      {c.missing > 0
                        ? <span className="text-[12px] font-semibold text-red-500">{c.missing}</span>
                        : <Icon name="Check" size={13} className="text-emerald-500" />}
                    </td>
                    <td className="font-medium">{c.decisions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Layer 5 — Decision Explorer */}
      {activeLayer === "explorer" && (
        <>
          <div className="flex gap-2 items-center flex-wrap">
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-nc-muted"><Icon name="Search" size={13} /></span>
              <input className="nc-input !pl-8 !w-56" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search decisions…" />
            </div>
            <select className="nc-select" onChange={e => setStatusF(e.target.value)}>
              {["All", "Verified", "Incomplete", "Interrupted"].map(o => <option key={o}>{o}</option>)}
            </select>
            <select className="nc-select">
              {["All Types", "Credit Approval", "Loan Approval", "Risk Rejection", "Loan Escalation"].map(o => <option key={o}>{o}</option>)}
            </select>
            <div className="flex-1" />
            <button className="nc-btn-ghost text-[11.5px]"><Icon name="Download" size={12} className="text-nc-secondary" /> Export CSV</button>
          </div>

          <div className="nc-card overflow-hidden">
            <div className="overflow-x-auto">
              <table>
                <thead><tr>
                  <th onClick={() => sort("id")}>Decision ID<SortI col="id" /></th>
                  <th onClick={() => sort("client")}>Client<SortI col="client" /></th>
                  <th onClick={() => sort("type")}>Type<SortI col="type" /></th>
                  <th onClick={() => sort("ts")}>Timestamp<SortI col="ts" /></th>
                  <th onClick={() => sort("outcome")}>Outcome<SortI col="outcome" /></th>
                  <th onClick={() => sort("confidence")}>Confidence<SortI col="confidence" /></th>
                  <th onClick={() => sort("status")}>Status<SortI col="status" /></th>
                  <th className="w-10" />
                </tr></thead>
                <tbody>
                  {paged.map(row => (
                    <tr key={row.id} onClick={() => setSel(row)} className="cursor-pointer">
                      <td className="nc-mono">{row.id}</td>
                      <td className="font-medium">{row.client}</td>
                      <td className="text-nc-secondary">{row.type}</td>
                      <td className="nc-mono">{row.ts}</td>
                      <td>
                        <span className={`text-[12px] font-semibold ${row.outcome === "Approved" ? "text-emerald-600" : row.outcome === "Rejected" ? "text-red-500" : "text-amber-600"}`}>
                          {row.outcome}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-12">
                            <Progress val={row.confidence * 100} colorClass={row.confidence > 0.85 ? "bg-emerald-400" : row.confidence > 0.7 ? "bg-amber-400" : "bg-red-400"} />
                          </div>
                          <span className="text-[11px] text-nc-secondary">{Math.round(row.confidence * 100)}%</span>
                        </div>
                      </td>
                      <td><StatusTag s={row.status} /></td>
                      <td>
                        <button className="nc-btn-ghost !border-0 !p-1.5">
                          <Icon name="Eye" size={13} className="text-nc-secondary" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-nc-border">
              <span className="text-[11.5px] text-nc-secondary">
                {(pg - 1) * pageSize + 1}–{Math.min(pg * pageSize, filtered.length)} of {filtered.length}
              </span>
              <div className="flex gap-1">
                <button className="nc-btn-ghost !text-[11.5px] !py-1 !px-2.5" onClick={() => setPg(p => Math.max(1, p - 1))} disabled={pg === 1}>Prev</button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} className={`${pg === i + 1 ? "nc-btn-solid" : "nc-btn-ghost"} !text-[11.5px] !py-1 !px-2.5`} onClick={() => setPg(i + 1)}>{i + 1}</button>
                ))}
                <button className="nc-btn-ghost !text-[11.5px] !py-1 !px-2.5" onClick={() => setPg(p => Math.min(totalPages, p + 1))} disabled={pg === totalPages}>Next</button>
              </div>
            </div>
          </div>

          {sel && (
            <>
              <div className="nc-drawer-bg" onClick={() => setSel(null)} />
              <div className="nc-drawer">
                <div className="flex justify-between items-center px-6 py-4 border-b border-nc-border">
                  <div>
                    <div className="font-display text-[15px] font-bold text-nc-text">{sel.id}</div>
                    <div className="text-[11.5px] text-nc-secondary mt-0.5">{sel.type} · {sel.client}</div>
                  </div>
                  <button className="nc-btn-ghost !border-0 !p-1.5" onClick={() => setSel(null)}>
                    <Icon name="X" size={14} className="text-nc-secondary" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  <div className="flex gap-2 mb-5">
                    <StatusTag s={sel.status} />
                    <span className={`text-[12.5px] font-semibold ${sel.outcome === "Approved" ? "text-emerald-600" : sel.outcome === "Rejected" ? "text-red-500" : "text-amber-600"}`}>
                      {sel.outcome}
                    </span>
                  </div>
                  {[["Decision ID", sel.id, true], ["Client", sel.client], ["Type", sel.type], ["Timestamp", sel.ts, true], ["Segment", sel.segment], ["Confidence", `${Math.round(sel.confidence * 100)}%`], ["Marker", sel.marker, true]].map(([k, v, mono]) => (
                    <div key={k} className="flex justify-between py-2 border-b border-nc-border">
                      <span className="text-[12px] text-nc-secondary">{k}</span>
                      <span className={`text-[12px] font-medium text-nc-text ${mono ? "nc-mono" : ""}`}>{v}</span>
                    </div>
                  ))}
                  <div className="mt-5">
                    <div className="text-[12px] font-semibold text-nc-text mb-3">Workflow Lifecycle</div>
                    {FLOW_STEPS.map((step, i) => {
                      const done = i < (sel.status === "Verified" ? 5 : sel.status === "Incomplete" ? 3 : 2);
                      return (
                        <div key={step} className="flex items-center gap-2.5 mb-2">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border
                            ${done ? "bg-emerald-400 border-emerald-400" : "bg-nc-surface-alt border-nc-border"}`}>
                            {done && <Icon name="Check" size={10} className="text-white" />}
                          </div>
                          <span className={`text-[12px] ${done ? "text-nc-text font-medium" : "text-nc-muted"}`}>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

// ─── SIGNALS PAGE ─────────────────────────────────────────────────────────────
function SignalsPage() {
  const [filter, setFilter] = useState("all");
  const filtered = SIGNALS.filter(s => filter === "all" || s.status === filter);

  // Rename signal types to operational language
  const signalLabel = (type) => {
    const map = {
      "Drift Detected":     "Unusual Decision Activity",
      "Invalid Transition": "Workflow Error",
      "Stability Decrease": "Completion Rate Drop",
      "Missing Context":    "Missing Decision Data",
      "Interrupted Flow":   "Decision Chain Failure",
    };
    return map[type] || type;
  };

  return (
    <div className="flex flex-col gap-4 appear">
      <SectionHeader
        title="Operational Alerts"
        sub="Active incidents, workflow errors, and anomalies across all client environments"
        right={
          <div className="flex gap-1.5">
            {["all", "open", "reviewing", "resolved"].map(f => (
              <button key={f} className={`filter-pill capitalize ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-3">
        {[["Open", SIGNALS.filter(s => s.status === "open").length, "text-red-600 bg-red-50"],
          ["Reviewing", SIGNALS.filter(s => s.status === "reviewing").length, "text-amber-600 bg-amber-50"],
          ["Resolved", SIGNALS.filter(s => s.status === "resolved").length, "text-emerald-600 bg-emerald-50"]
        ].map(([l, v, cls]) => (
          <div key={l} className={`rounded-2xl px-5 py-4 ${cls}`}>
            <div className="stat-label !text-current !opacity-70">{l}</div>
            <div className="text-[28px] font-bold tracking-tight">{v}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {filtered.map(sig => (
          <div
            key={sig.id}
            className="signal-row"
            style={{ borderLeft: `3px solid ${sig.sev === "High" ? "#F87171" : sig.sev === "Medium" ? "#FBBF24" : "#6B85E0"}` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[12.5px] font-semibold text-nc-text">{signalLabel(sig.type)}</span>
                  <SevTag s={sig.sev} />
                  <StatusTag s={sig.status === "open" ? "alert" : sig.status === "reviewing" ? "drifting" : "stable"} />
                </div>
                <div className="text-[12px] text-nc-secondary leading-relaxed">{sig.desc}</div>
                <div className="text-[10.5px] text-nc-muted mt-1.5">{sig.id} · {sig.client} · {sig.time}</div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <Empty msg="No alerts matching current filter" />}
      </div>
    </div>
  );
}

// ─── REPORTS ──────────────────────────────────────────────────────────────────
function ReportsPage() {
  const TYPE_COLOR = { operational: "green", analytical: "blue", compliance: "amber", technical: "purple" };

  // Rename reports to simpler operational language
  const reportName = (name) => {
    const map = {
      "Weekly Continuity Review":   "Operations Summary",
      "Drift Analysis Report":      "Decision Health Report",
      "Full Audit Trail Export":    "Decision Audit Export",
      "Decision Flow Traceability": "Decision Audit Trail",
    };
    return map[name] || name;
  };

  return (
    <div className="flex flex-col gap-4 appear">
      <SectionHeader
        title="Reports"
        sub="Operational summaries, audit packages, and compliance exports"
        right={<button className="nc-btn-solid text-[11.5px]"><Icon name="Plus" size={12} className="text-white" /> Generate Report</button>}
      />
      <div className="grid grid-cols-2 gap-3">
        {REPORTS.map(r => (
          <div key={r.id} className="nc-card p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[13.5px] font-semibold text-nc-text mb-1">{reportName(r.name)}</div>
                <div className="text-[12px] text-nc-secondary leading-relaxed">{r.desc}</div>
              </div>
              <Tag type={TYPE_COLOR[r.type]}>{r.type}</Tag>
            </div>
            <div className="flex items-center justify-between border-t border-nc-border pt-3">
              <div className="flex items-center gap-3">
                <Tag type="muted">{r.format}</Tag>
                <span className="text-[11.5px] text-nc-muted">{r.size}</span>
                <span className="text-[11.5px] text-nc-muted">·</span>
                <span className="text-[11.5px] text-nc-muted">{r.generated}</span>
              </div>
              <button className="nc-btn-ghost text-[11.5px]">
                <Icon name="Download" size={12} className="text-nc-secondary" /> Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── INTEGRATIONS ─────────────────────────────────────────────────────────────
function IntegrationsPage() {
  return (
    <div className="flex flex-col gap-4 appear">
      <SectionHeader
        title="Integrations"
        sub="Connected data sources, rule engines, and financial infrastructure"
        right={<button className="nc-btn-solid text-[11.5px]"><Icon name="Plus" size={12} className="text-white" /> Add Integration</button>}
      />
      <div className="grid grid-cols-3 gap-3">
        {INTEGRATIONS.map(int => (
          <div key={int.id} className="nc-card p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-[14px] font-semibold text-nc-text">{int.name}</div>
                <div className="text-[11.5px] text-nc-muted mt-0.5">{int.type}</div>
              </div>
              <StatusTag s={int.health} />
            </div>
            <div className="flex flex-col gap-1.5 text-[12px] text-nc-secondary mb-3">
              <div className="flex justify-between">
                <span>Last Sync</span><span className="font-medium text-nc-text">{int.lastSync}</span>
              </div>
              <div className="flex justify-between">
                <span>Frequency</span><span className="font-medium text-nc-text">{int.freq}</span>
              </div>
              <div className="flex justify-between">
                <span>Records</span><span className="font-medium text-nc-text">{int.records.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex gap-1.5">
              {int.status === "connected"
                ? <button className="nc-btn-ghost text-[11.5px]"><Icon name="RefreshCw" size={11} className="text-nc-secondary" /> Sync</button>
                : <button className="nc-btn-solid text-[11.5px]">Reconnect</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── AI USAGE PAGE ────────────────────────────────────────────────────────────
function AIUsagePage() {
  const [view, setView] = useState("week");
  const totalTokens = TOKEN_BY_CLIENT.reduce((a, c) => a + c.tokens, 0);
  const totalUSD = TOKEN_BY_CLIENT.reduce((a, c) => a + c.usd, 0);
  const totalBudget = TOKEN_BY_CLIENT.reduce((a, c) => a + c.budget, 0);
  const overallPct = Math.round((totalTokens / totalBudget) * 100);

  const PIE_COLORS = ["#6B85E0", "#34D399", "#FBBF24", "#F87171", "#A78BFA", "#F97316"];

  return (
    <div className="flex flex-col gap-4 appear">
      <SectionHeader
        title="AI Usage"
        sub="Model costs, token consumption, and budget allocation across all clients"
        right={
          <div className="flex gap-1.5">
            {["week", "client", "type"].map(v => (
              <button key={v} className={`filter-pill capitalize ${view === v ? "active" : ""}`} onClick={() => setView(v)}>{v}</button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-4 gap-3">
        {[
          { l: "Total Tokens Used",   v: `${totalTokens.toFixed(2)}M`,    sub: "8 weeks · all clients",   icon: "Zap",        cls: "bg-purple-50 text-purple-600" },
          { l: "Total Cost",          v: `$${totalUSD.toFixed(2)}`,        sub: "USD · 8 weeks",           icon: "CreditCard", cls: "bg-indigo-50 text-indigo-600" },
          { l: "Budget Used",         v: `${overallPct}%`,                sub: `of ${totalBudget.toFixed(0)}M allocated`, icon: "BarChart2", cls: "bg-emerald-50 text-emerald-600" },
          { l: "Cache Hit Rate",      v: "48%",                           sub: "W8 · up from 12% W1",     icon: "Cpu",        cls: "bg-amber-50 text-amber-600" },
        ].map(({ l, v, sub, icon, cls }) => (
          <div key={l} className="nc-card p-4 flex items-start gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cls}`}>
              <Icon name={icon} size={16} />
            </div>
            <div>
              <div className="stat-label">{l}</div>
              <div className="text-[22px] font-bold text-nc-text tracking-tight">{v}</div>
              <div className="text-[11px] text-nc-muted mt-0.5">{sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3.5" style={{ gridTemplateColumns: "1fr 320px" }}>
        <div className="nc-card p-5">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="font-semibold text-[13px] text-nc-text">Weekly Token Consumption</div>
              <div className="text-[11.5px] text-nc-secondary mt-0.5">Prompt vs completion tokens (millions)</div>
            </div>
            <div className="flex gap-3">
              {[["bg-purple-400", "Prompt"], ["bg-indigo-300", "Completion"]].map(([c, l]) => (
                <span key={l} className="flex items-center gap-1.5 text-[11px] text-nc-secondary">
                  <span className={`w-2 h-2 rounded-sm ${c}`} />{l}
                </span>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={TOKEN_USAGE_WEEKLY} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tt />} />
              <Bar dataKey="promptT" name="Prompt (M)" stackId="a" fill="#A78BFA" radius={[0, 0, 0, 0]} maxBarSize={30} />
              <Bar dataKey="completionT" name="Completion (M)" stackId="a" fill="#818CF8" radius={[4, 4, 0, 0]} maxBarSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="nc-card p-5">
          <div className="font-semibold text-[13px] text-nc-text mb-4">Usage by Decision Type</div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={TOKEN_BY_TYPE} cx="50%" cy="50%" outerRadius={60} innerRadius={34} dataKey="tokens" paddingAngle={3}>
                {TOKEN_BY_TYPE.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip content={<Tt />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-1.5 mt-2">
            {TOKEN_BY_TYPE.map((t, i) => (
              <div key={t.type} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-sm shrink-0" style={{ background: PIE_COLORS[i] }} />
                <span className="flex-1 text-[11px] text-nc-secondary truncate">{t.type}</span>
                <span className="text-[11px] font-semibold text-nc-text">{t.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="nc-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-nc-border">
          <span className="font-semibold text-[13px] text-nc-text">Usage by Client</span>
          <button className="nc-btn-ghost text-[11.5px]"><Icon name="Download" size={12} className="text-nc-secondary" /> Export</button>
        </div>
        <table>
          <thead><tr>
            <th>Client</th><th>Model</th><th>Tokens Used</th><th>Budget</th><th>Utilization</th><th>Est. Cost</th>
          </tr></thead>
          <tbody>
            {TOKEN_BY_CLIENT.map((c) => {
              const pct = Math.round((c.tokens / c.budget) * 100);
              return (
                <tr key={c.client}>
                  <td className="font-semibold text-nc-text">{CLIENTS.find(cl => cl.id === c.client)?.name || c.client}</td>
                  <td className="nc-mono">{c.model}</td>
                  <td className="font-medium">{c.tokens.toFixed(2)}M</td>
                  <td className="text-nc-secondary">{c.budget.toFixed(1)}M</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-24"><Progress val={pct} colorClass={pct >= 90 ? "bg-red-400" : pct >= 70 ? "bg-amber-400" : "bg-emerald-400"} /></div>
                      <span className={`text-[11px] font-semibold ${pct >= 90 ? "text-red-600" : pct >= 70 ? "text-amber-600" : "text-emerald-600"}`}>{pct}%</span>
                    </div>
                  </td>
                  <td className="font-semibold text-nc-text">${c.usd.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="nc-card p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="font-semibold text-[13px] text-nc-text">Tokens per Decision & Cache Efficiency</div>
            <div className="text-[11.5px] text-nc-secondary mt-0.5">Lower per-decision cost + higher cache rate = better efficiency</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <ComposedChart data={TOKEN_RATE_TREND} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.05)" vertical={false} />
            <XAxis dataKey="t" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="l" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 11, fill: "#A3A39B" }} axisLine={false} tickLine={false} domain={[0, 60]} />
            <Tooltip content={<Tt />} />
            <Bar yAxisId="l" dataKey="perDecision" name="Tokens/Decision" fill="#EDE9FE" radius={[4, 4, 0, 0]} maxBarSize={26} />
            <Line yAxisId="r" type="monotone" dataKey="cached" name="Cache Hit %" stroke="#34D399" strokeWidth={2.5} dot={{ r: 3.5, fill: "#34D399", stroke: "#fff", strokeWidth: 2 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
function SettingsPage() {
  const [sec, setSec] = useState("Access Control");
  const [saved, setSaved] = useState(false);
  const secs = ["Access Control", "Preferences", "Notification Rules", "AI Usage"];
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

  return (
    <div className="flex flex-col gap-4 appear">
      <SectionHeader title="Settings" sub="Platform configuration, access control, and notification preferences" />
      <div className="flex gap-5">
        <div className="w-44 shrink-0">
          <div className="nc-card p-1.5">
            {secs.map(s => (
              <div
                key={s}
                onClick={() => setSec(s)}
                className={`px-3 py-2 rounded-lg cursor-pointer text-[12.5px] transition-colors duration-100
                  ${sec === s ? "bg-nc-accent-lt text-nc-accent font-medium" : "text-nc-text hover:bg-nc-surface-alt"}`}
              >{s}</div>
            ))}
          </div>
        </div>

        <div className="flex-1">
          {sec === "Access Control" && (
            <div className="nc-card p-5">
              <div className="font-display text-[15px] font-bold text-nc-text mb-5">Access Control</div>
              <div className="text-[10.5px] font-semibold text-nc-muted uppercase tracking-widest mb-3">Team Members</div>
              <table className="mb-5">
                <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Last Active</th><th /></tr></thead>
                <tbody>
                  {[["Neocred Admin","admin@neocred.in","Administrator","Now"],["Ayesha K.","ayesha@neocred.in","Analyst","2h ago"],["Rohit M.","rohit@neocred.in","Viewer","1d ago"]].map(([n, e, r, a]) => (
                    <tr key={e}>
                      <td className="font-medium">{n}</td>
                      <td className="text-nc-secondary text-[12px]">{e}</td>
                      <td><Tag type={r === "Administrator" ? "blue" : r === "Analyst" ? "amber" : "muted"}>{r}</Tag></td>
                      <td className="text-nc-muted text-[12px]">{a}</td>
                      <td><button className="nc-btn-ghost !text-[11.5px] !border-0">Edit</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-[10.5px] font-semibold text-nc-muted uppercase tracking-widest mb-3">Permissions</div>
              {[["Export Decision Data","Allow analysts to export raw decision records",true],["Modify Policy Rules","Allow analysts to adjust policy thresholds",false],["Access Decision Audit","Allow viewers to access the audit log",true]].map(([p, d, en]) => (
                <div key={p} className="flex justify-between items-center p-3 mb-2 border border-nc-border rounded-lg">
                  <div>
                    <div className="text-[12.5px] font-medium text-nc-text">{p}</div>
                    <div className="text-[11.5px] text-nc-secondary mt-0.5">{d}</div>
                  </div>
                  <div className={`w-9 h-5 rounded-full relative cursor-pointer shrink-0 transition-colors ${en ? "bg-nc-accent" : "bg-nc-border"}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${en ? "left-[18px]" : "left-0.5"}`} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {sec === "Preferences" && (
            <div className="nc-card p-5">
              <div className="font-display text-[15px] font-bold text-nc-text mb-5">Preferences</div>
              <div className="flex flex-col gap-4">
                {[{ l: "Organisation Name", type: "text", val: "Neocred Operations" },
                  { l: "Default Date Range", type: "select", opts: ["Last 7 days","Last 30 days","Last 8 weeks"] },
                  { l: "Baseline Window",    type: "select", opts: ["7 days","14 days","28 days","90 days"] },
                  { l: "Timezone",           type: "select", opts: ["UTC","Asia/Kolkata","America/New_York"] }
                ].map(({ l, type, val, opts }) => (
                  <div key={l}>
                    <label className="block text-[12px] font-medium text-nc-text mb-1.5">{l}</label>
                    {type === "text"
                      ? <input className="nc-input max-w-xs" defaultValue={val} />
                      : <select className="nc-select max-w-xs">{opts.map(o => <option key={o}>{o}</option>)}</select>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {sec === "Notification Rules" && (
            <div className="nc-card p-5">
              <div className="font-display text-[15px] font-bold text-nc-text mb-5">Notification Rules</div>
              <div className="flex flex-col gap-2">
                {[["Completion Rate Below Threshold","Notify when completion rate drops below 85%",true,"Email, Slack"],
                  ["High Severity Alert","Notify immediately on High severity alerts",true,"Email, Slack, SMS"],
                  ["Policy Change","Notify all admins on policy changes",true,"Email"],
                  ["Integration Degraded","Notify when integration health degrades",false,"Email"],
                  ["Daily Summary","Send daily summary of decisions and alerts",true,"Email"],
                ].map(([n, d, en, ch]) => (
                  <div key={n} className="flex justify-between items-center p-3 border border-nc-border rounded-lg">
                    <div className="flex-1">
                      <div className="text-[12.5px] font-medium text-nc-text">{n}</div>
                      <div className="text-[11.5px] text-nc-secondary mt-0.5">{d}</div>
                      <div className="text-[11px] text-nc-muted mt-0.5">via {ch}</div>
                    </div>
                    <div className={`w-9 h-5 rounded-full relative cursor-pointer shrink-0 ml-4 ${en ? "bg-nc-accent" : "bg-nc-border"}`}>
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${en ? "left-[18px]" : "left-0.5"}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sec === "AI Usage" && <AIUsagePage />}

          {sec !== "AI Usage" && (
            <div className="flex gap-1.5 mt-3.5">
              <button className="nc-btn-solid min-w-[96px] justify-center" onClick={save}>
                {saved ? <><Icon name="Check" size={12} className="text-white" /> Saved</> : "Save Changes"}
              </button>
              <button className="nc-btn-ghost">Cancel</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── ROUTER ───────────────────────────────────────────────────────────────────
const PAGE_MAP = {
  "Overview":     OverviewPage,
  "Clients":      ClientsPage,
  "Decisions":    DecisionsPage,
  "Signals":      SignalsPage,
  "Integrations": IntegrationsPage,
  "Reports":      ReportsPage,
  "AI Usage":     AIUsagePage,
  "Settings":     SettingsPage,
};

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function NeocredDashboard() {
  const [page, setPage] = useState("Overview");
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex overflow-hidden h-screen bg-nc-bg">
      <Sidebar active={page} setActive={setPage} collapsed={collapsed} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar active={page} setCol={setCollapsed} />
        <main className="flex-1 overflow-y-auto p-6">
          {Object.entries(PAGE_MAP).map(([name, Comp]) =>
            page === name ? <Comp key={name} /> : null
          )}
        </main>
      </div>
    </div>
  );
}