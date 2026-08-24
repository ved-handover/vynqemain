import React, { useState, useEffect, useCallback, useRef } from "react";
import { SEED } from "../data/data.js";

/* =========================================================================
   Vynqe EMS — React port
   Data layer: localStorage, seeded once from SEED (data.js)
   Same behavior as the original vanilla JS app: hash-based routing,
   9 CRUD collections, modal system, toast notifications.
   ========================================================================= */

const DB_KEY = "vynqe_ems_v1";

/* ---------- pure helpers (no DB access) ---------- */
function uid(prefix) {
  return prefix + Math.random().toString(36).slice(2, 7).toUpperCase();
}
function fmtDate(d) {
  if (!d) return "—";
  const dt = new Date(d + "T00:00:00");
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function timeToHours(t) {
  if (!t) return 0;
  const [h, m] = t.split(":").map(Number);
  return h + m / 60;
}
function hoursWorked(inT, outT) {
  if (!inT || !outT || outT === "00:00") return 0;
  let h = timeToHours(outT) - timeToHours(inT);
  if (h < 0) h += 24;
  return Math.round(h * 100) / 100;
}
function deficit(hrs, mark) {
  if (!["P", "L", "LH"].includes(mark)) return 0;
  const d = 8 - hrs;
  return d > 0 ? Math.round(d * 100) / 100 : 0;
}
function countBy(arr, key, order) {
  const c = {};
  order.forEach((o) => (c[o] = 0));
  arr.forEach((x) => {
    if (x[key] in c) c[x[key]]++;
    else c[x[key]] = (c[x[key]] || 0) + 1;
  });
  return c;
}

/* ---------- badge color map (mirrors CSS .badge-* classes) ---------- */
const BADGE_MAP = {
  Completed: "ok", Done: "ok", Active: "ok", Resolved: "ok", P: "ok",
  "In Progress": "warn", Open: "warn", L: "warn", LH: "warn",
  "Not Started": "muted", WO: "muted", Inactive: "bad",
  Critical: "bad", High: "warn", Medium: "gold", Low: "muted",
  WFH: "gold", CL: "gold", SL: "gold", PL: "gold",
};
const BADGE_CLASSES = {
  ok: "bg-[--ok-bg] text-[--ok]",
  warn: "bg-[--warn-bg] text-[--warn]",
  bad: "bg-[--bad-bg] text-[--bad]",
  muted: "bg-[--muted-bg] text-[--ink-500]",
  gold: "bg-[--gold-100] text-[--gold-600]",
};
function Badge({ status }) {
  const cls = BADGE_MAP[status] || "muted";
  return (
    <span className={`inline-flex items-center gap-1 px-[9px] py-[3px] rounded-full text-[11px] font-semibold ${BADGE_CLASSES[cls]}`}>
      {status}
    </span>
  );
}

const VIEW_META = {
  dashboard: { title: "Dashboard", sub: "Real-time snapshot across the team" },
  dyd: { title: "Design Your Day", sub: "Per-employee daily goals & time blocks" },
  attendance: { title: "Attendance", sub: "Daily clock-in / clock-out tracker" },
  leave: { title: "Leave Bank", sub: "Sick, privilege & casual leave balances" },
  holidays: { title: "Public Holidays", sub: "Company holiday calendar" },
  tasks: { title: "Task Management", sub: "Track work across the team" },
  tickets: { title: "Ticketing", sub: "Internal support & issue tickets" },
  projects: { title: "Projects", sub: "Budgets, timelines & delivery status" },
  documents: { title: "Documents", sub: "Company document repository" },
  employees: { title: "Employees", sub: "Team master list" },
};
const NAV_SECTIONS = [
  { label: "Overview", items: [["dashboard", "◆", "Dashboard"]] },
  {
    label: "Planning",
    items: [
      ["dyd", "◇", "Design Your Day"],
      ["attendance", "◇", "Attendance"],
      ["leave", "◇", "Leave Bank"],
      ["holidays", "◇", "Public Holidays"],
    ],
  },
  {
    label: "Work",
    items: [
      ["tasks", "◇", "Tasks"],
      ["tickets", "◇", "Ticketing"],
      ["projects", "◇", "Projects"],
      ["documents", "◇", "Documents"],
    ],
  },
  { label: "Org", items: [["employees", "◇", "Employees"]] },
];

/* =========================================================================
   ROOT COMPONENT
   ========================================================================= */
export default function App() {
  /* ---------- DB state (replaces the module-level `DB` + localStorage) ---------- */
  const [db, setDb] = useState(() => {
    let raw = null;
    try {
      raw = localStorage.getItem(DB_KEY);
    } catch (e) {
      /* localStorage unavailable */
    }
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {
        /* fall through to reseed */
      }
    }
    const fresh = JSON.parse(JSON.stringify(SEED));
    fresh.currentEmpId = fresh.employees[0]?.id || null;
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(fresh));
    } catch (e) {}
    return fresh;
  });

  // Persist on every change (mirrors saveDB())
  useEffect(() => {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {}
  }, [db]);

  /** Functional updater — components call update(draft => { draft.tasks.push(...) })
   *  which mutates a deep-cloned draft, mirroring the original's "mutate DB then saveDB()" pattern. */
  const update = useCallback((mutator) => {
    setDb((prev) => {
      const draft = JSON.parse(JSON.stringify(prev));
      mutator(draft);
      return draft;
    });
  }, []);

  const empName = useCallback(
    (id) => {
      const e = db.employees.find((x) => x.id === id);
      return e ? e.name.trim() : id;
    },
    [db.employees]
  );

  /* ---------- routing (hash-based, same as original) ---------- */
  const [view, setView] = useState(() => {
    const hash = window.location.hash.replace("#", "") || "dashboard";
    return VIEW_META[hash] ? hash : "dashboard";
  });
  useEffect(() => {
    function onHashChange() {
      const hash = window.location.hash.replace("#", "") || "dashboard";
      setView(VIEW_META[hash] ? hash : "dashboard");
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  /* ---------- clock ---------- */
  const [clock, setClock] = useState("");
  useEffect(() => {
    function tick() {
      setClock(new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }));
    }
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  /* ---------- toast ---------- */
  const [toastMsg, setToastMsg] = useState("");
  const [toastShow, setToastShow] = useState(false);
  const toastTimer = useRef(null);
  const toast = useCallback((msg) => {
    setToastMsg(msg);
    setToastShow(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastShow(false), 2200);
  }, []);

  /* ---------- modal ---------- */
  const [modal, setModal] = useState(null); // { title, body, foot } | null
  const closeModal = useCallback(() => setModal(null), []);
  const openModal = useCallback((title, body, foot) => setModal({ title, body, foot }), []);

  /* ---------- reset confirmation ---------- */
  const [resetOpen, setResetOpen] = useState(false);
  function doReset() {
    try {
      localStorage.removeItem(DB_KEY);
    } catch (e) {}
    window.location.reload();
  }

  const meta = VIEW_META[view];

  return (
    <div className="[--ink-950:#0e0d0b] [--ink-900:#161512] [--ink-800:#232019] [--ink-700:#332f26] [--ink-500:#6b6656] [--ink-300:#a39d8a] [--ink-100:#e7e3d8] [--paper:#faf8f3] [--paper-raised:#ffffff] [--line:#e3ddcd] [--gold-600:#a9812e] [--gold-500:#c9a227] [--gold-400:#dcb94a] [--gold-100:#f5ead0] [--ok:#2f6d4f] [--ok-bg:#e6f1ea] [--warn:#a15a12] [--warn-bg:#fbecd9] [--bad:#a13333] [--bad-bg:#f8e6e6] [--muted-bg:#eeeae0]  bg-[--paper] text-[--ink-900] antialiased selection:bg-[--gold-100]">
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] min-h-screen">
        <Sidebar
          view={view}
          db={db}
          onResetClick={() => setResetOpen(true)}
        />

        <main className="flex flex-col min-w-0">
          <header className="flex items-center justify-between px-6 md:px-9 pt-6 pb-[18px] border-b border-[--line] bg-[--paper] sticky top-0 z-[5]">
            <div>
              <h1 className=" text-[22px] font-semibold tracking-[-0.01em]">{meta.title}</h1>
              <p className="text-[13px] text-[--ink-500] mt-[3px]">{meta.sub}</p>
            </div>
            <span className=" text-xs text-[--ink-500] hidden sm:inline">{clock}</span>
          </header>

          <div className="px-6 md:px-9 pt-7 pb-[60px]">
            <ViewRouter
              view={view}
              db={db}
              update={update}
              toast={toast}
              openModal={openModal}
              closeModal={closeModal}
              empName={empName}
            />
          </div>
        </main>
      </div>

      {modal && <Modal title={modal.title} onClose={closeModal}>{modal.body}{modal.foot}</Modal>}

      {resetOpen && (
        <ConfirmModal
          title="Reset all data?"
          body="This clears every change you've made in this browser and restores the original seed data from PRO_BOOK.xlsx. This can't be undone."
          confirmLabel="Reset data"
          onCancel={() => setResetOpen(false)}
          onConfirm={doReset}
        />
      )}

      <Toast message={toastMsg} show={toastShow} />
    </div>
  );
}

/* =========================================================================
   SIDEBAR
   ========================================================================= */
function Sidebar({ view, db, onResetClick }) {
  const currentEmp = db.employees.find((x) => x.id === db.currentEmpId) || db.employees[0];
  return (
    <aside className="bg-[--ink-950] text-[--ink-100] flex flex-col px-4 py-[22px] md:sticky md:top-0 md:h-screen">
      <div className="flex items-center gap-3 px-[10px] pt-[6px] pb-[22px] border-b border-white/10 mb-[14px]">
        <span className="w-[38px] h-[38px] rounded-xl bg-gradient-to-[155deg] from-[--gold-400] to-[--gold-600] text-[--ink-950]  font-bold text-lg flex items-center justify-center flex-shrink-0">
          V
        </span>
        <div>
          <span className="block  font-semibold text-[15px] text-white">Vynqe</span>
          <span className="block text-[11px] text-[--ink-300] mt-[1px] tracking-[.03em]">EMS Portal</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto pr-[2px]">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <div className="text-[10.5px] uppercase tracking-[.09em] text-[--ink-500] mx-[10px] mt-[18px] mb-[6px] font-semibold first:mt-1">
              {section.label}
            </div>
            {section.items.map(([key, ic, label]) => (
              <a
                key={key}
                href={`#${key}`}
                className={`flex items-center gap-[10px] px-[10px] py-[9px] rounded-[10px] text-[13.5px] mb-[2px] transition-colors ${
                  view === key
                    ? "bg-[--gold-500]/[0.16] opacity-100 text-white font-medium"
                    : "opacity-[.72] hover:bg-white/[0.06] hover:opacity-100"
                }`}
              >
                <span className={`text-[8px] w-[10px] text-center ${view === key ? "text-[--gold-400]" : "text-[--gold-500]"}`}>{ic}</span>
                {label}
              </a>
            ))}
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 pt-[14px] mt-[10px]">
        <div className="flex items-center gap-[10px] px-[10px] py-2 rounded-[10px] bg-white/[0.04] mb-2">
          <span className="w-2 h-2 rounded-full bg-[--gold-500] flex-shrink-0" />
          <div>
            <div className="text-[12.5px] font-semibold text-white">{currentEmp ? currentEmp.name.trim() : "—"}</div>
            <div className="text-[11px] text-[--ink-300]">
              {currentEmp ? `${currentEmp.role || "—"} · ${currentEmp.department || "—"}` : "Select employee"}
            </div>
          </div>
        </div>
        <button
          onClick={onResetClick}
          title="Reset all data to seed"
          className="w-full bg-transparent border border-white/[0.16] text-[--ink-300] text-[11.5px] px-[10px] py-2 rounded-[10px] transition-colors hover:border-[--bad] hover:text-[#e28f8f]"
        >
          Reset data
        </button>
      </div>
    </aside>
  );
}

/* =========================================================================
   SHARED UI PRIMITIVES
   ========================================================================= */
function Card({ title, children, className = "" }) {
  return (
    <div className={`bg-[--paper-raised] border border-[--line] rounded-2xl p-5 shadow-[0_1px_2px_rgba(20,18,10,0.06),0_1px_1px_rgba(20,18,10,0.04)] ${className}`}>
      {title && <div className="text-[11.5px] uppercase tracking-[.07em] text-[--ink-500] font-semibold mb-[14px]">{title}</div>}
      {children}
    </div>
  );
}
function Kpi({ label, value }) {
  return (
    <Card className="p-5">
      <div className="text-xs text-[--ink-500] font-medium">{label}</div>
      <div className=" text-[30px] font-bold mt-[6px] text-[--ink-950]">{value}</div>
    </Card>
  );
}
function Btn({ variant = "ghost", size = "md", className = "", ...props }) {
  const variants = {
    primary: "bg-[--ink-950] text-white hover:bg-[--ink-800]",
    gold: "bg-[--gold-500] text-[--ink-950] hover:bg-[--gold-400]",
    ghost: "bg-transparent border border-[--line] text-[--ink-900] hover:bg-[--muted-bg]",
    dangerGhost: "bg-transparent border border-[--line] text-[--bad] hover:bg-[--bad-bg] hover:border-[--bad]",
  };
  const sizes = {
    md: "px-4 py-[9px] text-[13px] rounded-[10px]",
    sm: "px-[11px] py-[6px] text-xs rounded-lg",
  };
  return (
    <button
      className={`inline-flex items-center gap-[7px] font-semibold border border-transparent transition-all ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-[5px]">
      <label className="text-[11.5px] font-semibold text-[--ink-500]">{label}</label>
      {children}
    </div>
  );
}
const inputCls =
  "px-3 py-2 border border-[--line] rounded-[9px] text-[13px] font-[inherit] bg-[--paper-raised] text-[--ink-900] focus:outline focus:outline-2 focus:outline-[--gold-400] focus:outline-offset-1 w-full";
function Input(props) {
  return <input className={inputCls} {...props} />;
}
function Select(props) {
  return <select className={inputCls} {...props} />;
}
function EmptyState({ title, sub }) {
  return (
    <div className="text-center py-12 px-5 text-[--ink-500] border border-dashed border-[--line] rounded-2xl bg-[--paper-raised]">
      <div className=" text-[15px] text-[--ink-900] font-semibold mb-[5px]">{title}</div>
      <div className="text-[13px] mb-4">{sub}</div>
    </div>
  );
}
function Progress({ pct }) {
  return (
    <div className="h-[7px] bg-[--muted-bg] rounded-full overflow-hidden w-full">
      <div className="h-full bg-[--gold-500]" style={{ width: `${pct}%` }} />
    </div>
  );
}
function TableWrap({ children }) {
  return <div className="overflow-x-auto border border-[--line] rounded-2xl bg-[--paper-raised]">{children}</div>;
}
function Th({ children }) {
  return (
    <th className="text-left px-[14px] py-[11px] bg-[--ink-950] text-[--ink-100] text-[10.5px] uppercase tracking-[.06em] font-semibold whitespace-nowrap">
      {children}
    </th>
  );
}
function Td({ children, className = "" }) {
  return <td className={`px-[14px] py-[10px] border-b border-[--line] whitespace-nowrap ${className}`}>{children}</td>;
}
function ListClean({ children }) {
  return <ul className="list-none m-0 p-0 flex flex-col gap-[10px]">{children}</ul>;
}
function LI({ children }) {
  return (
    <li className="flex items-center justify-between pb-[10px] border-b border-[--line] last:border-b-0 last:pb-0">
      {children}
    </li>
  );
}
function Toolbar({ children }) {
  return <div className="flex gap-[10px] flex-wrap items-end mb-4">{children}</div>;
}
function TwoCol({ children }) {
  return <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-[18px]">{children}</div>;
}
function SectionHead({ title, muted }) {
  return (
    <div className="flex items-center justify-between mb-4 flex-wrap gap-[10px]">
      <h2 className="text-[17px] font-semibold ">{title}</h2>
      {muted && <span className="text-[12.5px] text-[--ink-500]">{muted}</span>}
    </div>
  );
}

/* =========================================================================
   MODAL + TOAST
   ========================================================================= */
function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 bg-[--ink-950]/50 flex items-center justify-center z-50 p-5"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[--paper-raised] rounded-[22px] w-[520px] max-w-full max-h-[88vh] overflow-y-auto p-6 shadow-[0_8px_24px_rgba(20,18,10,0.10),0_2px_6px_rgba(20,18,10,0.06)]">
        <div className="flex items-center justify-between mb-[18px]">
          <h3 className="text-[17px] font-semibold ">{title}</h3>
          <button onClick={onClose} className="bg-none border-none text-lg text-[--ink-500] p-1">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
function ModalFoot({ children }) {
  return <div className="flex justify-end gap-[10px] mt-5 pt-4 border-t border-[--line]">{children}</div>;
}
function ConfirmModal({ title, body, confirmLabel, onCancel, onConfirm }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-[13.5px] text-[--ink-500] leading-[1.6]">{body}</p>
      <ModalFoot>
        <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>
        <Btn variant="primary" className="!bg-[--bad]" onClick={onConfirm}>{confirmLabel}</Btn>
      </ModalFoot>
    </Modal>
  );
}
function Toast({ message, show }) {
  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-[--ink-950] text-white px-5 py-[11px] rounded-[10px] text-[13px] font-medium z-[100] shadow-[0_8px_24px_rgba(20,18,10,0.10),0_2px_6px_rgba(20,18,10,0.06)] transition-all duration-200 pointer-events-none ${
        show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      }`}
    >
      {message}
    </div>
  );
}

/* =========================================================================
   VIEW ROUTER
   ========================================================================= */
function ViewRouter(props) {
  switch (props.view) {
    case "dashboard": return <Dashboard {...props} />;
    case "dyd": return <DesignYourDay {...props} />;
    case "attendance": return <Attendance {...props} />;
    case "leave": return <LeaveBank {...props} />;
    case "holidays": return <Holidays {...props} />;
    case "tasks": return <Tasks {...props} />;
    case "tickets": return <Tickets {...props} />;
    case "projects": return <Projects {...props} />;
    case "documents": return <Documents {...props} />;
    case "employees": return <Employees {...props} />;
    default: return <Dashboard {...props} />;
  }
}

/* =========================================================================
   DASHBOARD
   ========================================================================= */
function Dashboard({ db }) {
  const totalEmp = db.employees.length;
  const activeTasks = db.tasks.filter((t) => t.status !== "Completed").length;
  const openTickets = db.tickets.filter((t) => t.status !== "Resolved").length;
  const activeProjects = db.projects.filter((p) => p.status === "In Progress").length;
  const overBudget = db.projects.filter((p) => Number(p.spent) > Number(p.budget)).length;
  const criticalTasks = db.tasks.filter((t) => t.priority === "Critical" && t.status !== "Completed").length;
  const criticalTickets = db.tickets.filter((t) => t.priority === "Critical" && t.status !== "Resolved").length;
  const overdueTasks = db.tasks.filter((t) => t.dueDate && t.dueDate < todayISO() && t.status !== "Completed").length;

  const taskStatus = countBy(db.tasks, "status", ["Not Started", "In Progress", "Completed"]);
  const ticketStatus = countBy(db.tickets, "status", ["Open", "In Progress", "Resolved"]);
  const projectStatus = countBy(db.projects, "status", ["Planning", "In Progress", "Completed", "Not Started"]);

  const alerts = [
    overdueTasks ? { label: "Overdue tasks", desc: "Tasks past their due date", count: overdueTasks, level: "bad" } : null,
    criticalTickets ? { label: "Critical tickets open", desc: "Critical priority unresolved", count: criticalTickets, level: "bad" } : null,
    overBudget ? { label: "Projects over budget", desc: "Spend exceeds budget", count: overBudget, level: "warn" } : null,
    criticalTasks ? { label: "Critical tasks pending", desc: "High-priority work in flight", count: criticalTasks, level: "warn" } : null,
  ].filter(Boolean);

  const navCards = [
    ["dyd", "◇", "Design Your Day", db.goals.length + " goals logged"],
    ["attendance", "◇", "Attendance", db.attendance.length + " records"],
    ["tasks", "◇", "Tasks", db.tasks.length + " total"],
    ["employees", "◇", "Employees", totalEmp + " active"],
    ["tickets", "◇", "Ticketing", db.tickets.length + " total"],
    ["projects", "◇", "Projects", db.projects.length + " total"],
    ["documents", "◇", "Documents", db.documents.length + " files"],
    ["leave", "◇", "Leave Bank", "Balances"],
  ];

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-[18px]">
        <Kpi label="Total Employees" value={totalEmp} />
        <Kpi label="Active Tasks" value={activeTasks} />
        <Kpi label="Open Tickets" value={openTickets} />
        <Kpi label="Active Projects" value={activeProjects} />
      </div>

      <div className="flex items-center justify-between mb-4 mt-[26px]">
        <h2 className="text-[17px] font-semibold ">Quick navigation</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-[14px] mb-7">
        {navCards.map(([viewKey, ic, name, ct]) => (
          <a
            key={viewKey}
            href={`#${viewKey}`}
            className="flex flex-col gap-[10px] p-[18px] rounded-2xl border border-[--line] bg-[--paper-raised] transition-all hover:border-[--gold-400] hover:shadow-[0_1px_2px_rgba(20,18,10,0.06),0_1px_1px_rgba(20,18,10,0.04)] hover:-translate-y-px"
          >
            <span className="text-xl">{ic}</span>
            <span className="font-semibold text-[13.5px]">{name}</span>
            <span className="text-[11.5px] text-[--ink-500]">{ct}</span>
          </a>
        ))}
      </div>

      <TwoCol>
        <Card title="Status breakdown">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatusMiniTable title="Tasks" counts={taskStatus} />
            <StatusMiniTable title="Tickets" counts={ticketStatus} />
            <StatusMiniTable title="Projects" counts={projectStatus} />
          </div>
        </Card>
        <Card title="Attention required">
          {alerts.length ? (
            alerts.map((a, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-[14px] py-3 rounded-[11px] bg-[--paper] border border-[--line] mb-2 last:mb-0"
              >
                <div className="flex items-center gap-[10px]">
                  <span className={`w-2 h-2 rounded-full ${a.level === "bad" ? "bg-[--bad]" : "bg-[--warn]"}`} />
                  <div>
                    <div className="text-[13px] font-semibold">{a.label}</div>
                    <div className="text-[11.5px] text-[--ink-500]">{a.desc}</div>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1 px-[9px] py-[3px] rounded-full text-[11px] font-semibold ${BADGE_CLASSES[a.level]}`}>
                  {a.count}
                </span>
              </div>
            ))
          ) : (
            <div className="text-[13px] text-[--ink-500] py-2">Nothing needs attention right now — you're all caught up.</div>
          )}
        </Card>
      </TwoCol>
    </>
  );
}
function StatusMiniTable({ title, counts }) {
  return (
    <div>
      <div className="text-[11.5px] font-semibold text-[--ink-500] mb-2">{title}</div>
      <ListClean>
        {Object.entries(counts).map(([k, v]) => (
          <LI key={k}>
            <span className="text-[12.5px]">{k}</span>
            <span className=" text-xs font-semibold">{v}</span>
          </LI>
        ))}
      </ListClean>
    </div>
  );
}

/* =========================================================================
   DESIGN YOUR DAY
   ========================================================================= */
function DesignYourDay({ db, update, toast, openModal, closeModal, empName }) {
  const empId = db.currentEmpId || db.employees[0]?.id;
  const [date, setDate] = useState(db._dydDate || todayISO());

  const goals = db.goals.filter((g) => g.empId === empId && g.date === date).sort((a, b) => a.priority - b.priority);
  const blocks = db.blocks.filter((b) => b.empId === empId && b.date === date).sort((a, b) => a.slot.localeCompare(b.slot));

  const completed = goals.filter((g) => g.status === "Completed").length;
  const inProgress = goals.filter((g) => g.status === "In Progress").length;
  const notStarted = goals.filter((g) => g.status === "Not Started").length;

  function cycleGoalStatus(id) {
    update((draft) => {
      const g = draft.goals.find((x) => x.id === id);
      const order = ["Not Started", "In Progress", "Completed"];
      g.status = order[(order.indexOf(g.status) + 1) % order.length];
    });
  }
  function deleteGoal(id) {
    update((draft) => { draft.goals = draft.goals.filter((r) => r.id !== id); });
    toast("Removed");
  }
  function deleteBlock(id) {
    update((draft) => { draft.blocks = draft.blocks.filter((r) => r.id !== id); });
    toast("Removed");
  }

  function openGoalModal() {
    const nextPriority = db.goals.filter((g) => g.empId === empId && g.date === date).length + 1;
    let mPriority = nextPriority, mTime = "12:00", mDesc = "";
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <Field label="Priority">
            <Input type="number" min="1" defaultValue={mPriority} onChange={(e) => (mPriority = Number(e.target.value) || 1)} />
          </Field>
          <Field label="Target time">
            <Input type="time" defaultValue={mTime} onChange={(e) => (mTime = e.target.value)} />
          </Field>
          <div className="col-span-2">
            <Field label="Goal description">
              <Input placeholder="e.g. Finalize risk model report" onChange={(e) => (mDesc = e.target.value)} autoFocus />
            </Field>
          </div>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              const desc = mDesc.trim();
              if (!desc) { toast("Enter a goal description"); return; }
              update((draft) => {
                draft.goals.push({ id: uid("GL"), date, empId, priority: mPriority, desc, targetTime: mTime, status: "Not Started" });
              });
              closeModal(); toast("Goal added");
            }}
          >
            Add goal
          </Btn>
        </ModalFoot>
      </>
    );
    openModal("Add goal", render());
  }

  function openBlockModal() {
    let mStart = "09:00", mEnd = "10:00", mActivity = "", mCategory = "Development", mPriority2 = "Medium", mLocation = "Desk";
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <Field label="Start"><Input type="time" defaultValue={mStart} onChange={(e) => (mStart = e.target.value)} /></Field>
          <Field label="End"><Input type="time" defaultValue={mEnd} onChange={(e) => (mEnd = e.target.value)} /></Field>
          <div className="col-span-2"><Field label="Activity"><Input placeholder="e.g. Client sync call" onChange={(e) => (mActivity = e.target.value)} autoFocus /></Field></div>
          <Field label="Category"><Input placeholder="Meeting / Development / Admin…" defaultValue={mCategory} onChange={(e) => (mCategory = e.target.value)} /></Field>
          <Field label="Priority">
            <Select defaultValue={mPriority2} onChange={(e) => (mPriority2 = e.target.value)}>
              <option>High</option><option>Medium</option><option>Low</option>
            </Select>
          </Field>
          <div className="col-span-2"><Field label="Location"><Input placeholder="Desk / Conference Room / Virtual" defaultValue={mLocation} onChange={(e) => (mLocation = e.target.value)} /></Field></div>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              const activity = mActivity.trim();
              if (!activity) { toast("Enter an activity"); return; }
              update((draft) => {
                draft.blocks.push({
                  id: uid("TB"), date, empId, slot: `${mStart}-${mEnd}`, activity,
                  category: mCategory.trim() || "General", priority: mPriority2, duration: 1,
                  location: mLocation.trim() || "—", notes: "",
                });
              });
              closeModal(); toast("Time block added");
            }}
          >
            Add block
          </Btn>
        </ModalFoot>
      </>
    );
    openModal("Add time block", render());
  }

  return (
    <>
      <Toolbar>
        <Field label="Employee">
          <Select
            value={empId}
            onChange={(e) => update((draft) => { draft.currentEmpId = e.target.value; })}
          >
            {db.employees.map((e) => (
              <option key={e.id} value={e.id}>{e.name.trim()} ({e.id})</option>
            ))}
          </Select>
        </Field>
        <Field label="Date">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <div className="flex-1" />
        <Btn variant="gold" onClick={openGoalModal}>+ Add goal</Btn>
        <Btn variant="ghost" onClick={openBlockModal}>+ Add time block</Btn>
      </Toolbar>

      <TwoCol>
        <div>
          <SectionHead title="🎯 Today's goals" muted={`${goals.length} goal${goals.length !== 1 ? "s" : ""}`} />
          {goals.length ? (
            <TableWrap>
              <table className="text-[13px] w-full border-collapse">
                <thead><tr><Th>#</Th><Th>Goal</Th><Th>Target</Th><Th>Status</Th><Th></Th></tr></thead>
                <tbody>
                  {goals.map((g) => (
                    <tr key={g.id} className="hover:bg-[#fbf9f4]">
                      <Td className=" text-xs">{g.priority}</Td>
                      <Td className="whitespace-normal">{g.desc}</Td>
                      <Td className=" text-xs">{g.targetTime}</Td>
                      <Td><Badge status={g.status} /></Td>
                      <Td>
                        <div className="flex gap-[6px]">
                          <Btn size="sm" variant="ghost" onClick={() => cycleGoalStatus(g.id)}>Advance</Btn>
                          <Btn size="sm" variant="dangerGhost" onClick={() => deleteGoal(g.id)}>Del</Btn>
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          ) : (
            <EmptyState title="No goals for this day" sub="Add a goal to plan the day." />
          )}

          <div className="mt-6">
            <SectionHead title="⏰ Time blocks" muted={`${blocks.length} block${blocks.length !== 1 ? "s" : ""}`} />
          </div>
          {blocks.length ? (
            <TableWrap>
              <table className="text-[13px] w-full border-collapse">
                <thead><tr><Th>Slot</Th><Th>Activity</Th><Th>Category</Th><Th>Priority</Th><Th>Location</Th><Th></Th></tr></thead>
                <tbody>
                  {blocks.map((b) => (
                    <tr key={b.id} className="hover:bg-[#fbf9f4]">
                      <Td className=" text-xs">{b.slot}</Td>
                      <Td>{b.activity}</Td>
                      <Td>{b.category}</Td>
                      <Td><Badge status={b.priority} /></Td>
                      <Td>{b.location}</Td>
                      <Td><Btn size="sm" variant="dangerGhost" onClick={() => deleteBlock(b.id)}>Del</Btn></Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          ) : (
            <EmptyState title="No time blocks logged" sub="Add a block to structure the day." />
          )}
        </div>

        <Card title="📊 Daily summary" className="self-start">
          <ListClean>
            <LI><span>Goals completed</span><span className=" text-xs font-bold text-[--ok]">{completed}</span></LI>
            <LI><span>Goals in progress</span><span className=" text-xs font-bold text-[--warn]">{inProgress}</span></LI>
            <LI><span>Goals not started</span><span className=" text-xs font-bold text-[--ink-500]">{notStarted}</span></LI>
            <LI><span>Time blocks logged</span><span className=" text-xs font-bold">{blocks.length}</span></LI>
          </ListClean>
        </Card>
      </TwoCol>
    </>
  );
}

/* =========================================================================
   ATTENDANCE
   ========================================================================= */
function Attendance({ db, update, toast, openModal, closeModal, empName }) {
  const [month, setMonth] = useState(db._attMonth || "2026-07");
  const rows = db.attendance.filter((a) => a.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date));

  const counts = {};
  rows.forEach((r) => (counts[r.mark] = (counts[r.mark] || 0) + 1));
  const markLabels = { P: "Present", L: "Late", LH: "Late Half-day", WFH: "Work From Home", CL: "Casual Leave", WO: "Weekend Off" };

  function deleteAtt(id) {
    update((draft) => { draft.attendance = draft.attendance.filter((r) => r.id !== id); });
    toast("Removed");
  }

  function openAttendanceModal() {
    let mEmp = db.currentEmpId, mDate = todayISO(), mMark = "P", mRemarks = "", mIn = "09:00", mOut = "17:00";
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <Field label="Employee">
            <Select defaultValue={mEmp} onChange={(e) => (mEmp = e.target.value)}>
              {db.employees.map((e) => <option key={e.id} value={e.id}>{e.name.trim()} ({e.id})</option>)}
            </Select>
          </Field>
          <Field label="Date"><Input type="date" defaultValue={mDate} onChange={(e) => (mDate = e.target.value)} /></Field>
          <Field label="Mark">
            <Select defaultValue={mMark} onChange={(e) => (mMark = e.target.value)}>
              <option value="P">Present</option><option value="L">Late</option><option value="LH">Late Half-day</option>
              <option value="WFH">Work From Home</option><option value="CL">Casual Leave</option><option value="WO">Weekend Off</option>
            </Select>
          </Field>
          <Field label="Remarks"><Input placeholder="Optional" onChange={(e) => (mRemarks = e.target.value)} /></Field>
          <Field label="In-time"><Input type="time" defaultValue={mIn} onChange={(e) => (mIn = e.target.value)} /></Field>
          <Field label="Out-time"><Input type="time" defaultValue={mOut} onChange={(e) => (mOut = e.target.value)} /></Field>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              const day = new Date(mDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" });
              const noTime = ["WFH", "WO", "CL"].includes(mMark);
              update((draft) => {
                draft.attendance.push({
                  id: uid("ATT"), date: mDate, empId: mEmp, day, mark: mMark,
                  inTime: noTime ? "00:00" : mIn, outTime: noTime ? "00:00" : mOut,
                  remarks: mRemarks.trim(),
                });
                draft._attMonth = mDate.slice(0, 7);
              });
              setMonth(mDate.slice(0, 7));
              closeModal(); toast("Attendance marked");
            }}
          >
            Save
          </Btn>
        </ModalFoot>
      </>
    );
    openModal("Mark attendance", render());
  }

  return (
    <>
      <Toolbar>
        <Field label="Month"><Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></Field>
        <div className="flex-1" />
        <Btn variant="gold" onClick={openAttendanceModal}>+ Mark attendance</Btn>
      </Toolbar>

      <TwoCol>
        <div>
          {rows.length ? (
            <TableWrap>
              <table className="text-[13px] w-full border-collapse">
                <thead>
                  <tr><Th>Date</Th><Th>Emp</Th><Th>Day</Th><Th>Mark</Th><Th>In</Th><Th>Out</Th><Th>Hrs</Th><Th>Deficit</Th><Th>Remarks</Th><Th></Th></tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const hw = hoursWorked(r.inTime, r.outTime);
                    const df = deficit(hw, r.mark);
                    return (
                      <tr key={r.id} className="hover:bg-[#fbf9f4]">
                        <Td className=" text-xs">{fmtDate(r.date)}</Td>
                        <Td>{empName(r.empId)}</Td>
                        <Td>{r.day || "—"}</Td>
                        <Td><Badge status={r.mark} /></Td>
                        <Td className=" text-xs">{r.inTime || "—"}</Td>
                        <Td className=" text-xs">{r.outTime || "—"}</Td>
                        <Td className=" text-xs">{hw || "—"}</Td>
                        <Td className={` text-xs ${df > 0 ? "text-[--bad]" : ""}`}>{df || "—"}</Td>
                        <Td className="whitespace-normal max-w-[160px]">{r.remarks || "—"}</Td>
                        <Td><Btn size="sm" variant="dangerGhost" onClick={() => deleteAtt(r.id)}>Del</Btn></Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableWrap>
          ) : (
            <EmptyState title="No attendance records" sub="Nothing logged for this month yet." />
          )}
        </div>
        <Card title={`📊 Summary — ${month}`} className="self-start">
          <ListClean>
            {Object.entries(markLabels).map(([k, label]) => (
              <LI key={k}><span>{label} ({k})</span><span className=" text-xs font-bold">{counts[k] || 0}</span></LI>
            ))}
            <LI><span>Total records</span><span className=" text-xs font-bold">{rows.length}</span></LI>
          </ListClean>
        </Card>
      </TwoCol>
    </>
  );
}

/* =========================================================================
   LEAVE BANK
   ========================================================================= */
function LeaveBank({ db, update, toast, openModal, closeModal, empName }) {
  function openEdit(empId) {
    const lb = db.leaveBank[empId] || { SL: 0, PL: 0, CL: 0, asOn: todayISO() };
    let lSL = lb.SL, lPL = lb.PL, lCL = lb.CL, lAsOn = lb.asOn;
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <Field label="Sick Leave"><Input type="number" step="0.5" defaultValue={lSL} onChange={(e) => (lSL = e.target.value)} /></Field>
          <Field label="Privilege Leave"><Input type="number" step="0.5" defaultValue={lPL} onChange={(e) => (lPL = e.target.value)} /></Field>
          <Field label="Casual Leave"><Input type="number" step="0.5" defaultValue={lCL} onChange={(e) => (lCL = e.target.value)} /></Field>
          <Field label="As on"><Input type="date" defaultValue={lAsOn} onChange={(e) => (lAsOn = e.target.value)} /></Field>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              update((draft) => {
                draft.leaveBank[empId] = { SL: Number(lSL), PL: Number(lPL), CL: Number(lCL), asOn: lAsOn };
              });
              closeModal(); toast("Leave balance updated");
            }}
          >
            Save
          </Btn>
        </ModalFoot>
      </>
    );
    openModal(`Edit leave balance — ${empName(empId)}`, render());
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {db.employees.map((e) => {
        const lb = db.leaveBank[e.id] || { SL: 0, PL: 0, CL: 0, asOn: "—" };
        return (
          <Card key={e.id} title={<>{e.name.trim()} <span className=" font-normal text-[--ink-500]">· {e.id}</span></>}>
            <ListClean>
              <LI><span>Sick Leave (SL)</span><span className=" text-xs font-bold">{lb.SL}</span></LI>
              <LI><span>Privilege Leave (PL)</span><span className=" text-xs font-bold">{lb.PL}</span></LI>
              <LI><span>Casual Leave (CL)</span><span className=" text-xs font-bold">{lb.CL}</span></LI>
            </ListClean>
            <div className="mt-3 flex justify-between items-center">
              <span className="text-[11px] text-[--ink-500]">As on {fmtDate(lb.asOn)}</span>
              <Btn size="sm" variant="ghost" onClick={() => openEdit(e.id)}>Edit</Btn>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* =========================================================================
   PUBLIC HOLIDAYS
   ========================================================================= */
function Holidays({ db, update, toast, openModal, closeModal }) {
  const rows = [...db.holidays].sort((a, b) => a.date.localeCompare(b.date));

  function deleteHoliday(date, name) {
    update((draft) => {
      const idx = draft.holidays.findIndex((h) => h.date === date && h.name === name);
      if (idx > -1) draft.holidays.splice(idx, 1);
    });
    toast("Removed");
  }

  function openHolidayModal() {
    let hDate = "", hName = "";
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <Field label="Date"><Input type="date" onChange={(e) => (hDate = e.target.value)} /></Field>
          <Field label="Holiday name"><Input placeholder="e.g. Christmas" onChange={(e) => (hName = e.target.value)} /></Field>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              if (!hDate || !hName.trim()) { toast("Fill in date and name"); return; }
              const day = new Date(hDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" });
              update((draft) => { draft.holidays.push({ date: hDate, day, name: hName.trim() }); });
              closeModal(); toast("Holiday added");
            }}
          >
            Add
          </Btn>
        </ModalFoot>
      </>
    );
    openModal("Add public holiday", render());
  }

  return (
    <>
      <Toolbar><div className="flex-1" /><Btn variant="gold" onClick={openHolidayModal}>+ Add holiday</Btn></Toolbar>
      {rows.length ? (
        <TableWrap>
          <table className="text-[13px] w-full border-collapse">
            <thead><tr><Th>Date</Th><Th>Day</Th><Th>Holiday</Th><Th></Th></tr></thead>
            <tbody>
              {rows.map((h) => (
                <tr key={h.date + h.name} className="hover:bg-[#fbf9f4]">
                  <Td className=" text-xs">{fmtDate(h.date)}</Td>
                  <Td>{h.day}</Td>
                  <Td>{h.name}</Td>
                  <Td><Btn size="sm" variant="dangerGhost" onClick={() => deleteHoliday(h.date, h.name)}>Del</Btn></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ) : (
        <EmptyState title="No holidays listed" sub="Add the next public holiday." />
      )}
    </>
  );
}

/* =========================================================================
   TASKS
   ========================================================================= */
function Tasks({ db, update, toast, openModal, closeModal, empName }) {
  const rows = db.tasks;
  const counts = countBy(rows, "status", ["Not Started", "In Progress", "Completed"]);
  const critical = rows.filter((t) => t.priority === "Critical").length;

  function cycleStatus(id) {
    update((draft) => {
      const t = draft.tasks.find((x) => x.id === id);
      const order = ["Not Started", "In Progress", "Completed"];
      t.status = order[(order.indexOf(t.status) + 1) % order.length];
      t.progress = t.status === "Completed" ? 100 : t.status === "In Progress" ? Math.max(t.progress || 0, 40) : 0;
      if (t.status === "Completed") t.completedDate = todayISO();
    });
  }
  function deleteTask(id) {
    update((draft) => { draft.tasks = draft.tasks.filter((r) => r.id !== id); });
    toast("Removed");
  }

  function openTaskModal() {
    let fTitle = "", fDesc = "", fAssigned = db.currentEmpId, fCategory = "General", fPriority = "High", fDue = todayISO();
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <div className="col-span-2"><Field label="Title"><Input placeholder="e.g. Prepare Q3 investor update" onChange={(e) => (fTitle = e.target.value)} autoFocus /></Field></div>
          <div className="col-span-2"><Field label="Description"><Input placeholder="Optional detail" onChange={(e) => (fDesc = e.target.value)} /></Field></div>
          <Field label="Assigned to">
            <Select defaultValue={fAssigned} onChange={(e) => (fAssigned = e.target.value)}>
              {db.employees.map((e) => <option key={e.id} value={e.id}>{e.name.trim()} ({e.id})</option>)}
            </Select>
          </Field>
          <Field label="Category"><Input defaultValue={fCategory} onChange={(e) => (fCategory = e.target.value)} /></Field>
          <Field label="Priority">
            <Select defaultValue={fPriority} onChange={(e) => (fPriority = e.target.value)}>
              <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
            </Select>
          </Field>
          <Field label="Due date"><Input type="date" defaultValue={fDue} onChange={(e) => (fDue = e.target.value)} /></Field>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              const title = fTitle.trim();
              if (!title) { toast("Enter a title"); return; }
              update((draft) => {
                draft.tasks.push({
                  id: uid("TSK"), title, description: fDesc.trim(), assignedTo: fAssigned, priority: fPriority,
                  status: "Not Started", dueDate: fDue, createdDate: todayISO(), completedDate: "",
                  category: fCategory.trim() || "General", progress: 0,
                });
              });
              closeModal(); toast("Task created");
            }}
          >
            Create task
          </Btn>
        </ModalFoot>
      </>
    );
    openModal("New task", render());
  }

  return (
    <>
      <Toolbar><div className="flex-1" /><Btn variant="gold" onClick={openTaskModal}>+ New task</Btn></Toolbar>
      <TwoCol>
        <div>
          {rows.length ? (
            <TableWrap>
              <table className="text-[13px] w-full border-collapse">
                <thead><tr><Th>ID</Th><Th>Title</Th><Th>Assigned</Th><Th>Priority</Th><Th>Status</Th><Th>Due</Th><Th>Progress</Th><Th></Th></tr></thead>
                <tbody>
                  {rows.map((t) => (
                    <tr key={t.id} className="hover:bg-[#fbf9f4]">
                      <Td className=" text-xs">{t.id}</Td>
                      <Td>{t.title}</Td>
                      <Td>{empName(t.assignedTo)}</Td>
                      <Td><Badge status={t.priority} /></Td>
                      <Td><Badge status={t.status} /></Td>
                      <Td className=" text-xs">{t.dueDate ? fmtDate(t.dueDate) : "—"}</Td>
                      <Td className="w-[100px]"><Progress pct={t.progress || 0} /></Td>
                      <Td>
                        <div className="flex gap-[6px]">
                          <Btn size="sm" variant="ghost" onClick={() => cycleStatus(t.id)}>Advance</Btn>
                          <Btn size="sm" variant="dangerGhost" onClick={() => deleteTask(t.id)}>Del</Btn>
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          ) : (
            <EmptyState title="No tasks yet" sub="Create the first task for the team." />
          )}
        </div>
        <Card title="📊 Task summary" className="self-start">
          <ListClean>
            <LI><span>Not started</span><span className=" text-xs font-bold">{counts["Not Started"]}</span></LI>
            <LI><span>In progress</span><span className=" text-xs font-bold">{counts["In Progress"]}</span></LI>
            <LI><span>Completed</span><span className=" text-xs font-bold">{counts["Completed"]}</span></LI>
            <LI><span>Critical</span><span className=" text-xs font-bold text-[--bad]">{critical}</span></LI>
            <LI><span>Total</span><span className=" text-xs font-bold">{rows.length}</span></LI>
          </ListClean>
        </Card>
      </TwoCol>
    </>
  );
}

/* =========================================================================
   TICKETS
   ========================================================================= */
function Tickets({ db, update, toast, openModal, closeModal, empName }) {
  const rows = db.tickets;
  const counts = countBy(rows, "status", ["Open", "In Progress", "Resolved"]);

  function cycleStatus(id) {
    update((draft) => {
      const t = draft.tickets.find((x) => x.id === id);
      const order = ["Open", "In Progress", "Resolved"];
      t.status = order[(order.indexOf(t.status) + 1) % order.length];
      if (t.status === "Resolved") t.resolvedDate = todayISO();
    });
  }
  function deleteTicket(id) {
    update((draft) => { draft.tickets = draft.tickets.filter((r) => r.id !== id); });
    toast("Removed");
  }

  function openTicketModal() {
    let gSubject = "", gDesc = "", gCategory = "IT Support", gPriority = "Medium", gRaised = db.currentEmpId, gAssigned = db.employees[0]?.id || "";
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <div className="col-span-2"><Field label="Subject"><Input placeholder="e.g. VPN access not working" onChange={(e) => (gSubject = e.target.value)} autoFocus /></Field></div>
          <div className="col-span-2"><Field label="Description"><Input placeholder="Optional detail" onChange={(e) => (gDesc = e.target.value)} /></Field></div>
          <Field label="Category"><Input defaultValue={gCategory} onChange={(e) => (gCategory = e.target.value)} /></Field>
          <Field label="Priority">
            <Select defaultValue={gPriority} onChange={(e) => (gPriority = e.target.value)}>
              <option>Critical</option><option>Medium</option><option>Low</option>
            </Select>
          </Field>
          <Field label="Raised by">
            <Select defaultValue={gRaised} onChange={(e) => (gRaised = e.target.value)}>
              {db.employees.map((e) => <option key={e.id} value={e.id}>{e.name.trim()} ({e.id})</option>)}
            </Select>
          </Field>
          <Field label="Assigned to">
            <Select defaultValue={gAssigned} onChange={(e) => (gAssigned = e.target.value)}>
              {db.employees.map((e) => <option key={e.id} value={e.id}>{e.name.trim()} ({e.id})</option>)}
            </Select>
          </Field>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              const subject = gSubject.trim();
              if (!subject) { toast("Enter a subject"); return; }
              update((draft) => {
                draft.tickets.push({
                  id: uid("TCK"), subject, description: gDesc.trim(), category: gCategory.trim() || "General",
                  priority: gPriority, status: "Open", raisedBy: gRaised, assignedTo: gAssigned,
                  createdDate: todayISO(), dueDate: "", resolvedDate: "", resolutionNotes: "",
                });
              });
              closeModal(); toast("Ticket created");
            }}
          >
            Create ticket
          </Btn>
        </ModalFoot>
      </>
    );
    openModal("New ticket", render());
  }

  return (
    <>
      <Toolbar><div className="flex-1" /><Btn variant="gold" onClick={openTicketModal}>+ New ticket</Btn></Toolbar>
      <TwoCol>
        <div>
          {rows.length ? (
            <TableWrap>
              <table className="text-[13px] w-full border-collapse">
                <thead><tr><Th>ID</Th><Th>Subject</Th><Th>Category</Th><Th>Priority</Th><Th>Status</Th><Th>Raised by</Th><Th>Assigned</Th><Th></Th></tr></thead>
                <tbody>
                  {rows.map((t) => (
                    <tr key={t.id} className="hover:bg-[#fbf9f4]">
                      <Td className=" text-xs">{t.id}</Td>
                      <Td>{t.subject}</Td>
                      <Td>{t.category}</Td>
                      <Td><Badge status={t.priority} /></Td>
                      <Td><Badge status={t.status} /></Td>
                      <Td>{empName(t.raisedBy)}</Td>
                      <Td>{empName(t.assignedTo)}</Td>
                      <Td>
                        <div className="flex gap-[6px]">
                          <Btn size="sm" variant="ghost" onClick={() => cycleStatus(t.id)}>Advance</Btn>
                          <Btn size="sm" variant="dangerGhost" onClick={() => deleteTicket(t.id)}>Del</Btn>
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          ) : (
            <EmptyState title="No tickets raised" sub="Log a support or issue ticket." />
          )}
        </div>
        <Card title="📊 Ticket summary" className="self-start">
          <ListClean>
            <LI><span>Open</span><span className=" text-xs font-bold">{counts["Open"]}</span></LI>
            <LI><span>In progress</span><span className=" text-xs font-bold">{counts["In Progress"]}</span></LI>
            <LI><span>Resolved</span><span className=" text-xs font-bold">{counts["Resolved"]}</span></LI>
            <LI><span>Total</span><span className=" text-xs font-bold">{rows.length}</span></LI>
          </ListClean>
        </Card>
      </TwoCol>
    </>
  );
}

/* =========================================================================
   PROJECTS
   ========================================================================= */
function Projects({ db, update, toast, openModal, closeModal, empName }) {
  const rows = db.projects;
  const totalBudget = rows.reduce((s, p) => s + Number(p.budget || 0), 0);
  const totalSpent = rows.reduce((s, p) => s + Number(p.spent || 0), 0);
  const remaining = totalBudget - totalSpent;
  const util = totalBudget ? Math.round((totalSpent / totalBudget) * 100) : 0;

  function deleteProject(id) {
    update((draft) => { draft.projects = draft.projects.filter((r) => r.id !== id); });
    toast("Removed");
  }

  function openProjectModal() {
    let pName = "", pDesc = "", pManager = db.currentEmpId, pPriority = "Medium", pStart = todayISO(), pEnd = "", pBudget = "0", pSpent = "0";
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <div className="col-span-2"><Field label="Project name"><Input placeholder="e.g. HDFC pilot integration" onChange={(e) => (pName = e.target.value)} autoFocus /></Field></div>
          <div className="col-span-2"><Field label="Description"><Input placeholder="Optional detail" onChange={(e) => (pDesc = e.target.value)} /></Field></div>
          <Field label="Manager">
            <Select defaultValue={pManager} onChange={(e) => (pManager = e.target.value)}>
              {db.employees.map((e) => <option key={e.id} value={e.id}>{e.name.trim()} ({e.id})</option>)}
            </Select>
          </Field>
          <Field label="Priority">
            <Select defaultValue={pPriority} onChange={(e) => (pPriority = e.target.value)}>
              <option>High</option><option>Medium</option><option>Low</option>
            </Select>
          </Field>
          <Field label="Start date"><Input type="date" defaultValue={pStart} onChange={(e) => (pStart = e.target.value)} /></Field>
          <Field label="End date"><Input type="date" onChange={(e) => (pEnd = e.target.value)} /></Field>
          <Field label="Budget (₹)"><Input type="number" defaultValue={pBudget} onChange={(e) => (pBudget = e.target.value)} /></Field>
          <Field label="Spent so far (₹)"><Input type="number" defaultValue={pSpent} onChange={(e) => (pSpent = e.target.value)} /></Field>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              const name = pName.trim();
              if (!name) { toast("Enter a project name"); return; }
              update((draft) => {
                draft.projects.push({
                  id: uid("PRJ"), name, description: pDesc.trim(), manager: pManager, team: [],
                  startDate: pStart, endDate: pEnd, status: "Planning",
                  budget: Number(pBudget) || 0, spent: Number(pSpent) || 0, progress: 0, priority: pPriority,
                });
              });
              closeModal(); toast("Project created");
            }}
          >
            Create project
          </Btn>
        </ModalFoot>
      </>
    );
    openModal("New project", render());
  }

  return (
    <>
      <Toolbar><div className="flex-1" /><Btn variant="gold" onClick={openProjectModal}>+ New project</Btn></Toolbar>
      <TwoCol>
        <div>
          {rows.length ? (
            <TableWrap>
              <table className="text-[13px] w-full border-collapse">
                <thead><tr><Th>ID</Th><Th>Project</Th><Th>Manager</Th><Th>Status</Th><Th>Budget</Th><Th>Spent</Th><Th>Progress</Th><Th></Th></tr></thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id} className="hover:bg-[#fbf9f4]">
                      <Td className=" text-xs">{p.id}</Td>
                      <Td>{p.name}</Td>
                      <Td>{empName(p.manager)}</Td>
                      <Td><Badge status={p.status} /></Td>
                      <Td className=" text-xs">₹{Number(p.budget).toLocaleString("en-IN")}</Td>
                      <Td className={` text-xs ${Number(p.spent) > Number(p.budget) ? "text-[--bad]" : ""}`}>₹{Number(p.spent).toLocaleString("en-IN")}</Td>
                      <Td className="w-[100px]"><Progress pct={p.progress || 0} /></Td>
                      <Td><Btn size="sm" variant="dangerGhost" onClick={() => deleteProject(p.id)}>Del</Btn></Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          ) : (
            <EmptyState title="No projects yet" sub="Create the first project to track budget and delivery." />
          )}
        </div>
        <Card title="💰 Budget utilization" className="self-start">
          <ListClean>
            <LI><span>Total budget</span><span className=" text-xs font-bold">₹{totalBudget.toLocaleString("en-IN")}</span></LI>
            <LI><span>Total spent</span><span className=" text-xs font-bold">₹{totalSpent.toLocaleString("en-IN")}</span></LI>
            <LI><span>Remaining</span><span className={` text-xs font-bold ${remaining < 0 ? "text-[--bad]" : "text-[--ok]"}`}>₹{remaining.toLocaleString("en-IN")}</span></LI>
            <LI><span>Utilization</span><span className=" text-xs font-bold">{util}%</span></LI>
          </ListClean>
        </Card>
      </TwoCol>
    </>
  );
}

/* =========================================================================
   DOCUMENTS
   ========================================================================= */
function Documents({ db, update, toast, openModal, closeModal, empName }) {
  const rows = db.documents;

  function deleteDoc(id) {
    update((draft) => { draft.documents = draft.documents.filter((r) => r.id !== id); });
    toast("Removed");
  }

  function openDocModal() {
    let dName = "", dCategory = "Technical", dType = "DOCX", dUploader = db.currentEmpId, dAccess = "Everyone";
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <div className="col-span-2"><Field label="Document name"><Input placeholder="e.g. Vynqe Whitepaper v3" onChange={(e) => (dName = e.target.value)} autoFocus /></Field></div>
          <Field label="Category">
            <Select defaultValue={dCategory} onChange={(e) => (dCategory = e.target.value)}>
              <option>HR Policy</option><option>Finance</option><option>Technical</option><option>Project</option>
            </Select>
          </Field>
          <Field label="File type">
            <Select defaultValue={dType} onChange={(e) => (dType = e.target.value)}>
              <option>PDF</option><option>XLSX</option><option>DOCX</option><option>PPTX</option>
            </Select>
          </Field>
          <Field label="Uploaded by">
            <Select defaultValue={dUploader} onChange={(e) => (dUploader = e.target.value)}>
              {db.employees.map((e) => <option key={e.id} value={e.id}>{e.name.trim()} ({e.id})</option>)}
            </Select>
          </Field>
          <Field label="Access level">
            <Select defaultValue={dAccess} onChange={(e) => (dAccess = e.target.value)}>
              <option>Everyone</option><option>Managers</option><option>Admin only</option>
            </Select>
          </Field>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              const name = dName.trim();
              if (!name) { toast("Enter a document name"); return; }
              update((draft) => {
                draft.documents.push({
                  id: uid("DOC"), name, category: dCategory, fileType: dType, version: 1,
                  uploadedBy: dUploader, uploadDate: todayISO(), lastModified: todayISO(),
                  status: "Active", accessLevel: dAccess,
                });
              });
              closeModal(); toast("Document logged");
            }}
          >
            Log document
          </Btn>
        </ModalFoot>
      </>
    );
    openModal("Log document", render());
  }

  return (
    <>
      <Toolbar><div className="flex-1" /><Btn variant="gold" onClick={openDocModal}>+ Log document</Btn></Toolbar>
      {rows.length ? (
        <TableWrap>
          <table className="text-[13px] w-full border-collapse">
            <thead><tr><Th>ID</Th><Th>Name</Th><Th>Category</Th><Th>Type</Th><Th>Version</Th><Th>Uploaded by</Th><Th>Status</Th><Th></Th></tr></thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="hover:bg-[#fbf9f4]">
                  <Td className=" text-xs">{d.id}</Td>
                  <Td>{d.name}</Td>
                  <Td>{d.category}</Td>
                  <Td><Badge status={d.fileType} /></Td>
                  <Td className=" text-xs">v{d.version}</Td>
                  <Td>{empName(d.uploadedBy)}</Td>
                  <Td><Badge status={d.status} /></Td>
                  <Td><Btn size="sm" variant="dangerGhost" onClick={() => deleteDoc(d.id)}>Del</Btn></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      ) : (
        <EmptyState title="No documents logged" sub="Log the first document in the repository." />
      )}
    </>
  );
}

/* =========================================================================
   EMPLOYEES
   ========================================================================= */
function Employees({ db, update, toast, openModal, closeModal }) {
  function openEmployeeModal(existing) {
    const e = existing || { id: uid("VNQR"), name: "", email: "", department: "", role: "", joinDate: todayISO(), status: "Active" };
    let xName = e.name.trim(), xEmail = e.email, xDept = e.department, xRole = e.role, xJoin = e.joinDate, xStatus = e.status;
    const render = () => (
      <>
        <div className="grid grid-cols-2 gap-[14px]">
          <Field label="Emp ID"><Input defaultValue={e.id} disabled={!!existing} /></Field>
          <Field label="Full name"><Input defaultValue={xName} onChange={(ev) => (xName = ev.target.value)} autoFocus /></Field>
          <Field label="Email"><Input defaultValue={xEmail} onChange={(ev) => (xEmail = ev.target.value)} /></Field>
          <Field label="Department"><Input defaultValue={xDept} onChange={(ev) => (xDept = ev.target.value)} /></Field>
          <Field label="Role"><Input defaultValue={xRole} onChange={(ev) => (xRole = ev.target.value)} /></Field>
          <Field label="Join date"><Input type="date" defaultValue={xJoin} onChange={(ev) => (xJoin = ev.target.value)} /></Field>
          <Field label="Status">
            <Select defaultValue={xStatus} onChange={(ev) => (xStatus = ev.target.value)}>
              <option>Active</option><option>Inactive</option>
            </Select>
          </Field>
        </div>
        <ModalFoot>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn
            variant="gold"
            onClick={() => {
              const name = xName.trim();
              if (!name) { toast("Enter a name"); return; }
              const data = { id: existing ? existing.id : e.id, name, email: xEmail.trim(), department: xDept.trim(), role: xRole.trim(), joinDate: xJoin, status: xStatus };
              update((draft) => {
                if (existing) {
                  const idx = draft.employees.findIndex((x) => x.id === existing.id);
                  draft.employees[idx] = data;
                } else {
                  draft.employees.push(data);
                  if (!draft.leaveBank[data.id]) draft.leaveBank[data.id] = { SL: 0, PL: 0, CL: 0, asOn: todayISO() };
                }
              });
              closeModal(); toast("Employee saved");
            }}
          >
            Save
          </Btn>
        </ModalFoot>
      </>
    );
    openModal(existing ? "Edit employee" : "Add employee", render());
  }

  return (
    <>
      <Toolbar><div className="flex-1" /><Btn variant="gold" onClick={() => openEmployeeModal()}>+ Add employee</Btn></Toolbar>
      <TableWrap>
        <table className="text-[13px] w-full border-collapse">
          <thead><tr><Th>Emp ID</Th><Th>Full name</Th><Th>Email</Th><Th>Department</Th><Th>Role</Th><Th>Join date</Th><Th>Status</Th><Th></Th></tr></thead>
          <tbody>
            {db.employees.map((e) => (
              <tr key={e.id} className="hover:bg-[#fbf9f4]">
                <Td className=" text-xs">{e.id}</Td>
                <Td>{e.name.trim()}</Td>
                <Td>{e.email || "—"}</Td>
                <Td>{e.department || "—"}</Td>
                <Td>{e.role || "—"}</Td>
                <Td className=" text-xs">{e.joinDate ? fmtDate(e.joinDate) : "—"}</Td>
                <Td><Badge status={e.status || "Active"} /></Td>
                <Td>
                  <div className="flex gap-[6px]">
                    <Btn size="sm" variant="ghost" onClick={() => openEmployeeModal(e)}>Edit</Btn>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </>
  );
}