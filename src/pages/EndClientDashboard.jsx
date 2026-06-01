import { useState, useMemo, useEffect, useRef } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  ComposedChart, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, ReferenceLine, PieChart, Pie, Cell,
} from "recharts";
import {
  LayoutGrid, List, FileText, Radio, GitCommitHorizontal,
  FileBarChart, Settings, Bell, Download, RefreshCw, Eye,
  X, ChevronRight, AlertTriangle, Info, Shield, Activity,
  ArrowUpRight, ArrowDownRight, Search, Layers, CheckCircle2,
  Clock, Zap, TrendingUp, Users, Filter, ChevronDown, Menu,
  AlertCircle, CircleCheck, BadgeInfo, Sparkles, LogOut,
  HelpCircle, ChevronLeft, Cpu, CreditCard, BarChart2,
} from "lucide-react";

/* ───────────────────────────── FONTS ───────────────────────────────────────── */
const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap');
`;

/* ─────────────────────── DESIGN SYSTEM ────────────────────────────────────── */
const T = {
  /* backgrounds */
  bg:          "#F5F3EE",
  bgWarm:      "#EDE9E1",
  bgCool:      "#ECEFF5",
  card:        "#FDFCF9",
  cardHov:     "#FAF9F5",
  border:      "rgba(60,55,45,0.09)",
  borderMed:   "rgba(60,55,45,0.15)",

  /* sage – primary accent */
  sage:        "#3D5A47",
  sageMid:     "#4E7060",
  sageLight:   "#6B9B7A",
  sageSoft:    "rgba(61,90,71,0.08)",
  sagePale:    "rgba(61,90,71,0.05)",

  /* amber – warm secondary */
  amber:       "#8C5A1A",
  amberMid:    "#B97A28",
  amberLight:  "#D4994A",
  amberSoft:   "rgba(140,90,26,0.09)",

  /* coral – alert */
  coral:       "#9B3A2A",
  coralSoft:   "rgba(155,58,42,0.09)",

  /* lavender – AI/intelligence accent */
  lav:         "#5B4F8C",
  lavMid:      "#7367B5",
  lavLight:    "#9E95D3",
  lavSoft:     "rgba(91,79,140,0.09)",
  lavPale:     "rgba(91,79,140,0.05)",

  /* slate – sidebar */
  slate:       "#1A1C22",
  slateText:   "rgba(255,255,255,0.38)",
  slateMid:    "#252830",

  /* text */
  text:        "#1A1A18",
  textSec:     "#5A5750",
  textMut:     "#9A958C",
  textInv:     "#FFFFFF",
};

/* ─────────────────────── GLOBAL STYLES ────────────────────────────────────── */
const STYLE = `
${FONT_IMPORT}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{font-size:14px}
body{font-family:'Geist',system-ui,sans-serif;background:${T.bg};color:${T.text};-webkit-font-smoothing:antialiased}
::-webkit-scrollbar{width:3px;height:3px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(0,0,0,0.10);border-radius:2px}
button,input,select{font-family:inherit;cursor:pointer;border:none;background:none}

/* ── card ── */
.card{background:${T.card};border:1px solid ${T.border};border-radius:16px}
.card-sm{background:${T.card};border:1px solid ${T.border};border-radius:12px}
.card-hov{transition:box-shadow .18s ease,border-color .18s ease,transform .18s ease}
.card-hov:hover{box-shadow:0 4px 28px rgba(0,0,0,0.055);border-color:${T.borderMed};transform:translateY(-1px)}

/* ── nav ── */
.nav-item{display:flex;align-items:center;gap:9px;padding:7px 10px;border-radius:9px;cursor:pointer;font-size:12.5px;font-weight:400;color:${T.slateText};transition:background .13s,color .13s;white-space:nowrap;letter-spacing:0.01em}
.nav-item:hover{background:rgba(255,255,255,0.06);color:rgba(255,255,255,.72)}
.nav-item.active{background:rgba(255,255,255,.1);color:#fff;font-weight:500}

/* ── badge ── */
.badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:100px;font-size:10.5px;font-weight:500;letter-spacing:.02em}
.b-sage   {background:${T.sageSoft};color:${T.sage}}
.b-amber  {background:${T.amberSoft};color:${T.amber}}
.b-coral  {background:${T.coralSoft};color:${T.coral}}
.b-lav    {background:${T.lavSoft};color:${T.lav}}
.b-gray   {background:rgba(0,0,0,0.05);color:${T.textSec}}
.b-slate  {background:rgba(26,28,34,0.08);color:${T.slate}}

/* ── btn ── */
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:9px;font-size:12.5px;font-weight:500;transition:all .14s;cursor:pointer;letter-spacing:.01em}
.btn-p{background:${T.sage};color:#fff}
.btn-p:hover{background:${T.sageMid}}
.btn-s{background:${T.card};color:${T.text};border:1px solid ${T.border}}
.btn-s:hover{background:${T.bgWarm};border-color:${T.borderMed}}
.btn-g{background:transparent;color:${T.textSec}}
.btn-g:hover{background:rgba(0,0,0,0.04);color:${T.text}}
.btn-lav{background:${T.lav};color:#fff}
.btn-lav:hover{background:${T.lavMid}}

/* ── progress ── */
.prog{height:4px;border-radius:100px;background:rgba(0,0,0,0.07);overflow:hidden}
.prog-sm{height:3px;border-radius:100px;background:rgba(0,0,0,0.07);overflow:hidden}
.prog-fill{height:100%;border-radius:100px;transition:width .9s cubic-bezier(.4,0,.2,1)}

/* ── tag ── */
.tag{padding:5px 13px;border-radius:100px;font-size:11.5px;font-weight:500;cursor:pointer;border:1px solid ${T.border};background:${T.card};color:${T.textSec};transition:all .14s;white-space:nowrap}
.tag:hover{border-color:${T.sage};color:${T.sage};background:${T.sageSoft}}
.tag.on{background:${T.sage};color:#fff;border-color:${T.sage}}
.tag-lav:hover{border-color:${T.lav};color:${T.lav};background:${T.lavSoft}}
.tag-lav.on{background:${T.lav};color:#fff;border-color:${T.lav}}

/* ── table ── */
table{width:100%;border-collapse:collapse}
thead th{padding:10px 14px;text-align:left;font-size:10px;font-weight:600;font-family:'Geist',sans-serif;color:${T.textMut};text-transform:uppercase;letter-spacing:.1em;background:${T.bg};border-bottom:1px solid ${T.border};white-space:nowrap}
tbody tr{border-bottom:1px solid rgba(0,0,0,0.04);transition:background .1s}
tbody tr:last-child{border-bottom:none}
tbody tr:hover{background:rgba(0,0,0,0.015);cursor:pointer}
tbody td{padding:11px 14px;font-size:12.5px;color:${T.text}}

/* ── input ── */
.inp{display:block;width:100%;padding:7px 11px;border:1px solid ${T.border};border-radius:9px;font-size:12.5px;color:${T.text};background:${T.card};outline:none;transition:border-color .14s,box-shadow .14s}
.inp:focus{border-color:${T.sage};box-shadow:0 0 0 3px ${T.sageSoft}}
.inp::placeholder{color:${T.textMut}}

/* ── ai glass card ── */
.ai-glass{
  background:linear-gradient(135deg,rgba(91,79,140,.07) 0%,rgba(107,133,224,.05) 100%);
  border:1px solid rgba(91,79,140,.12);
  border-radius:16px
}
.ai-dark{
  background:linear-gradient(145deg,#141320 0%,#1A1C22 100%);
  border:1px solid rgba(158,149,211,.13);
  border-radius:16px
}

/* ── drawer ── */
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.18);z-index:100;animation:fIn .15s ease;backdrop-filter:blur(2px)}
.drawer{position:fixed;right:0;top:0;bottom:0;width:460px;background:${T.card};z-index:101;box-shadow:-8px 0 48px rgba(0,0,0,.1);display:flex;flex-direction:column;animation:sIR .22s cubic-bezier(.22,1,.36,1);overflow:hidden}

/* ── animations ── */
@keyframes fIn{from{opacity:0}to{opacity:1}}
@keyframes sIR{from{transform:translateX(100%)}to{transform:translateX(0)}}
@keyframes sUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(158,149,211,.28)}50%{box-shadow:0 0 0 6px rgba(158,149,211,0)}}
.sUp{animation:sUp .3s cubic-bezier(.22,1,.36,1) both}
.pulse{animation:pulse 2.5s ease-in-out infinite}

/* ── mono ── */
.mono{font-family:'Geist Mono',monospace}

/* ── serif display ── */
.serif{font-family:'Instrument Serif',Georgia,serif}

/* ── dot pulse ── */
@keyframes dotpulse{0%,100%{opacity:.4;transform:scale(1)}50%{opacity:1;transform:scale(1.15)}}
.dot-live{animation:dotpulse 2s ease-in-out infinite}
`;

/* ─────────────────────── MOCK DATA ────────────────────────────────────────── */
const CLIENT = {
  name:"State Bank of India", segment:"Public Sector Banking", tier:"Enterprise",
  stability:94, explainability:91, consistency:84, usersImpacted:128000, complianceScore:98,
  contactName:"Rajesh Nair", contactRole:"Integration Lead", contactEmail:"rnair@sbi.co.in",
  integrations:["Finacle CBS","Snowflake DWH","CIBIL Score API"],
  tokensUsed:4820000, tokenBudget:6000000, tokenUSD:4.10, tokenBudgetUSD:5.10,
  model:"claude-sonnet-4-20250514",
};

const CONSISTENCY_TREND = [
  {t:"May 12",score:82},{t:"May 13",score:79},{t:"May 14",score:83},
  {t:"May 15",score:65,note:"Policy update"},{t:"May 16",score:76},
  {t:"May 17",score:78},{t:"May 18",score:84},
];

const DECISIONS = [
  {id:"DEC-20041",type:"Credit Approval",ts:"May 18 · 11:02 AM",user:"Rahul Verma",segment:"New to Credit",outcome:"Approved",status:"Verified",confidence:.93,appId:"APP-2024-05-18-9A12",tokens:5340},
  {id:"DEC-20040",type:"Loan Approval",ts:"May 18 · 10:44 AM",user:"Priya Singh",segment:"Government",outcome:"Approved",status:"Verified",confidence:.88,appId:"APP-2024-05-18-8B77",tokens:4820},
  {id:"DEC-20039",type:"Risk Rejection",ts:"May 18 · 10:22 AM",user:"Anil Kumar",segment:"Retail",outcome:"Rejected",status:"Verified",confidence:.91,appId:"APP-2024-05-18-7C44",tokens:3910},
  {id:"DEC-20038",type:"Credit Approval",ts:"May 18 · 09:55 AM",user:"Meena Iyer",segment:"Self-Employed",outcome:"Approved",status:"Verified",confidence:.85,appId:"APP-2024-05-18-6D33",tokens:5120},
  {id:"DEC-20037",type:"Loan Escalation",ts:"May 18 · 09:30 AM",user:"Suresh Rao",segment:"New to Credit",outcome:"Escalated",status:"Interrupted",confidence:.58,appId:"APP-2024-05-18-5E91",tokens:7230},
  {id:"DEC-20036",type:"Credit Approval",ts:"May 17 · 04:48 PM",user:"Kavitha Nair",segment:"Government",outcome:"Approved",status:"Verified",confidence:.96,appId:"APP-2024-05-17-4F22",tokens:4410},
  {id:"DEC-20035",type:"Risk Rejection",ts:"May 17 · 03:15 PM",user:"Rajesh Pillai",segment:"Retail",outcome:"Rejected",status:"Verified",confidence:.82,appId:"APP-2024-05-17-3G55",tokens:3680},
  {id:"DEC-20034",type:"Loan Approval",ts:"May 17 · 01:22 PM",user:"Deepa Menon",segment:"Self-Employed",outcome:"Approved",status:"Verified",confidence:.79,appId:"APP-2024-05-17-2H88",tokens:4990},
];

const SIGNALS = [
  {id:"SIG-001",type:"Consistency Decreased",desc:"Consistency declined in 'New to Credit' segment compared to last week.",sev:"Medium",status:"open",time:"37m ago"},
  {id:"SIG-002",type:"Stable for Returning",desc:"Decisions for 'Returning Customers' remain consistent across 7 days.",sev:"Low",status:"resolved",time:"2h ago"},
  {id:"SIG-003",type:"Reasoning Quality High",desc:"High explainability coverage across all major product lines this week.",sev:"Low",status:"resolved",time:"4h ago"},
  {id:"SIG-004",type:"Unusual Pattern",desc:"Approval rate for 'Self-Employed' segment shifted +9% from 28-day baseline.",sev:"Medium",status:"reviewing",time:"6h ago"},
];

const CHANGES = [
  {id:"CH-001",date:"May 15, 2024 · 09:30 AM",type:"Policy Update",title:"Policy update applied for credit limit criteria",desc:"May impact decisions for new to credit users.",tag:"policy"},
  {id:"CH-002",date:"May 10, 2024 · 11:15 AM",type:"Rule Update",title:"Income verification rule enhanced",desc:"Additional document check for Tier 3 cities.",tag:"rule"},
  {id:"CH-003",date:"May 05, 2024 · 08:45 AM",type:"System Update",title:"Model version updated to v2.4.1",desc:"System performance improvement across all products.",tag:"system"},
];

const REPORTS = [
  {id:"RPT-001",name:"Weekly Decision Summary",desc:"All decisions, consistency metrics, and flow completeness for May 12–18",generated:"May 18, 2024 · 06:00 AM",format:"PDF",size:"2.4 MB",type:"operational"},
  {id:"RPT-002",name:"Explainability Coverage Report",desc:"Reasoning trace quality and coverage metrics across all decision types",generated:"May 17, 2024 · 06:00 AM",format:"PDF",size:"1.8 MB",type:"analytical"},
  {id:"RPT-003",name:"Full Decision Export",desc:"Complete CSV export of all decisions for the selected date range",generated:"May 16, 2024 · 12:00 PM",format:"CSV",size:"4.1 MB",type:"compliance"},
  {id:"RPT-004",name:"Signal & Observation Summary",desc:"All signals raised in the reporting period with current resolution status",generated:"May 15, 2024 · 09:00 AM",format:"PDF",size:"1.2 MB",type:"operational"},
];

const EXPLANATION_DETAIL = {
  factors:[
    {name:"Credit Score",impact:"High",pct:72},
    {name:"Income Stability",impact:"Medium",pct:48},
    {name:"Existing Obligations",impact:"Low",pct:22},
  ],
  context:"Decision made during standard processing window. No active policy exceptions applied. User segment 'New to Credit' was evaluated under the updated policy (v2.4.1 applied May 5).",
};

const TOKEN_WEEKLY = [
  {t:"W1",tokens:.48,promptT:.29,completionT:.19,requests:88},
  {t:"W2",tokens:.52,promptT:.31,completionT:.21,requests:96},
  {t:"W3",tokens:.61,promptT:.37,completionT:.24,requests:112},
  {t:"W4",tokens:.70,promptT:.43,completionT:.27,requests:128},
  {t:"W5",tokens:.65,promptT:.39,completionT:.26,requests:119},
  {t:"W6",tokens:.74,promptT:.44,completionT:.30,requests:134},
  {t:"W7",tokens:.82,promptT:.49,completionT:.33,requests:148},
  {t:"W8",tokens:.75,promptT:.45,completionT:.30,requests:138},
];

const TOKEN_BY_TYPE = [
  {type:"Credit Approval",tokens:1.82,pct:37.8,color:"#9E95D3"},
  {type:"Loan Approval",tokens:1.33,pct:27.6,color:"#7367B5"},
  {type:"Risk Rejection",tokens:.91,pct:18.9,color:"#5B4F8C"},
  {type:"Loan Escalation",tokens:.52,pct:10.9,color:"#6B9B7A"},
  {type:"Policy Rejection",tokens:.22,pct:4.8,color:"#D4994A"},
];

const AI_ACTIVITY = [
  {id:"AI-001",type:"Credit Approval",user:"Rahul Verma",tokens:5340,model:"sonnet-4",ts:"11:02 AM",cached:false},
  {id:"AI-002",type:"Loan Approval",user:"Priya Singh",tokens:4820,model:"sonnet-4",ts:"10:44 AM",cached:true},
  {id:"AI-003",type:"Risk Rejection",user:"Anil Kumar",tokens:3910,model:"sonnet-4",ts:"10:22 AM",cached:false},
  {id:"AI-004",type:"Credit Approval",user:"Meena Iyer",tokens:5120,model:"sonnet-4",ts:"09:55 AM",cached:true},
  {id:"AI-005",type:"Loan Escalation",user:"Suresh Rao",tokens:7230,model:"sonnet-4",ts:"09:30 AM",cached:false},
  {id:"AI-006",type:"Credit Approval",user:"Kavitha Nair",tokens:4410,model:"sonnet-4",ts:"Yesterday",cached:true},
];

const NAV = [
  {l:"Overview",icon:LayoutGrid,g:"Core"},
  {l:"Decisions",icon:List,g:"Core"},
  {l:"Consistency",icon:Activity,g:"Core"},
  {l:"Explanations",icon:FileText,g:"Core"},
  {l:"Signals",icon:Radio,g:"Monitor"},
  {l:"Changes",icon:GitCommitHorizontal,g:"Monitor"},
  {l:"AI Usage",icon:Zap,g:"Monitor"},
  {l:"Reports",icon:FileBarChart,g:"System"},
  {l:"Settings",icon:Settings,g:"System"},
];

/* ─────────────────────── PRIMITIVES ───────────────────────────────────────── */
const Badge = ({type="gray",children}) => <span className={`badge b-${type}`}>{children}</span>;

const StatusBadge = ({s}) => {
  const map = {
    Verified:["sage","Verified"],Approved:["sage","Approved"],stable:["sage","Stable"],
    complete:["sage","Complete"],resolved:["sage","Resolved"],
    Interrupted:["amber","Interrupted"],Escalated:["amber","Escalated"],
    drifting:["amber","Drifting"],partial:["amber","Partial"],reviewing:["amber","Reviewing"],
    Rejected:["coral","Rejected"],alert:["coral","Alert"],open:["coral","Open"],
  };
  const [t,l] = map[s]||["gray",s];
  return <Badge type={t}>{l}</Badge>;
};

const SevBadge = ({s}) => {
  if(s==="High") return <Badge type="coral">High</Badge>;
  if(s==="Medium") return <Badge type="amber">Medium</Badge>;
  return <Badge type="sage">Low</Badge>;
};

const ProgBar = ({val,max=100,color,thin}) => {
  const bg = color||(val>=90?T.sageLight:val>=80?T.amberLight:T.coral);
  return (
    <div className={thin?"prog-sm":"prog"} style={{flex:1}}>
      <div className="prog-fill" style={{width:`${Math.min(100,(val/max)*100)}%`,background:bg}}/>
    </div>
  );
};

const ChartTip = ({active,payload,label}) => {
  if(!active||!payload?.length) return null;
  return (
    <div style={{background:T.slate,border:"1px solid rgba(255,255,255,.08)",borderRadius:10,padding:"10px 14px",fontSize:11.5,boxShadow:"0 8px 32px rgba(0,0,0,.22)"}}>
      <div style={{color:"rgba(255,255,255,.35)",fontSize:10,fontWeight:600,marginBottom:6,textTransform:"uppercase",letterSpacing:".08em"}}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{display:"flex",alignItems:"center",gap:7,marginBottom:3,color:"#fff"}}>
          <span style={{width:6,height:6,borderRadius:"50%",background:p.color,flexShrink:0}}/>
          <span style={{color:"rgba(255,255,255,.45)"}}>{p.name}</span>
          <span style={{marginLeft:"auto",paddingLeft:12,fontWeight:600}}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const Empty = ({msg="No data"}) => (
  <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8,padding:"40px 0",color:T.textMut}}>
    <Info size={18}/><span style={{fontSize:12}}>{msg}</span>
  </div>
);

/* ─────────────────────── KPI CARD ─────────────────────────────────────────── */
const KpiCard = ({label,value,sub,delta,deltaDir,icon:Icon,color=T.sage,iconBg}) => {
  const up = deltaDir==="up";
  const ibg = iconBg||T.sageSoft;
  return (
    <div className="card card-hov" style={{padding:"20px 22px",display:"flex",flexDirection:"column",gap:12}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <span style={{fontSize:11.5,color:T.textSec,fontWeight:500,letterSpacing:".01em"}}>{label}</span>
        <div style={{width:32,height:32,borderRadius:8,background:ibg,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <Icon size={15} color={color}/>
        </div>
      </div>
      <div>
        <div className="serif" style={{fontSize:30,fontWeight:400,color:T.text,letterSpacing:"-.01em",lineHeight:1}}>{value}</div>
        <div style={{fontSize:11.5,color:T.textMut,marginTop:5}}>{sub}</div>
      </div>
      {delta&&(
        <div style={{display:"flex",alignItems:"center",gap:5,fontSize:11.5}}>
          {up?<ArrowUpRight size={13} color={T.sageLight}/>:<ArrowDownRight size={13} color={T.coral}/>}
          <span style={{color:up?T.sageLight:T.coral,fontWeight:600}}>{delta}</span>
          <span style={{color:T.textMut}}>vs prior week</span>
        </div>
      )}
    </div>
  );
};

/* ─────────────────────── QUOTA RING ───────────────────────────────────────── */
const QuotaRing = ({used,total}) => {
  const pct = Math.min(100,Math.round((used/total)*100));
  const color = pct>=90?"#E07070":pct>=75?"#D4994A":T.lavLight;
  return (
    <div style={{position:"relative",width:84,height:84,flexShrink:0}}>
      <svg width="84" height="84" viewBox="0 0 84 84" style={{transform:"rotate(-90deg)"}}>
        <circle cx="42" cy="42" r="34" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="6"/>
        <circle cx="42" cy="42" r="34" fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={`${2*Math.PI*34}`}
          strokeDashoffset={`${2*Math.PI*34*(1-pct/100)}`}
          strokeLinecap="round"
          style={{transition:"stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)"}}
        />
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
        <span className="mono" style={{fontSize:16,fontWeight:500,color:"#fff",lineHeight:1}}>{pct}%</span>
        <span style={{fontSize:9,color:"rgba(255,255,255,.3)",marginTop:1,letterSpacing:".06em",textTransform:"uppercase"}}>used</span>
      </div>
    </div>
  );
};

/* ─────────────────────── AI MINI PANEL ────────────────────────────────────── */
const AIMiniPanel = ({onNav}) => {
  const usedM = (CLIENT.tokensUsed/1_000_000).toFixed(2);
  const totalM = (CLIENT.tokenBudget/1_000_000).toFixed(1);
  const pct = Math.round((CLIENT.tokensUsed/CLIENT.tokenBudget)*100);
  const rem = ((CLIENT.tokenBudget-CLIENT.tokensUsed)/1_000_000).toFixed(2);
  return (
    <div className="ai-dark" style={{padding:"20px",display:"flex",flexDirection:"column",gap:16}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:28,height:28,borderRadius:8,background:"rgba(158,149,211,.18)",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <Sparkles size={13} color={T.lavLight}/>
          </div>
          <span style={{fontFamily:"'Instrument Serif',serif",fontSize:14,color:"#fff",fontStyle:"italic"}}>Intelligence</span>
        </div>
        <button onClick={()=>onNav("AI Usage")} style={{fontSize:11,color:T.lavLight,background:"none",border:"none",cursor:"pointer",fontWeight:500,display:"flex",alignItems:"center",gap:3}}>
          Details <ChevronRight size={11}/>
        </button>
      </div>

      <div style={{display:"flex",alignItems:"center",gap:14}}>
        <QuotaRing used={CLIENT.tokensUsed} total={CLIENT.tokenBudget}/>
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:8}}>
          <div>
            <div style={{fontSize:9,color:"rgba(255,255,255,.28)",textTransform:"uppercase",letterSpacing:".09em",marginBottom:3}}>Tokens consumed</div>
            <div style={{display:"flex",alignItems:"baseline",gap:4}}>
              <span className="mono" style={{fontSize:20,fontWeight:500,color:"#fff"}}>{usedM}M</span>
              <span style={{fontSize:11.5,color:"rgba(255,255,255,.3)"}}>/ {totalM}M</span>
            </div>
          </div>
          <div style={{height:3,borderRadius:100,background:"rgba(255,255,255,.08)",overflow:"hidden"}}>
            <div style={{height:"100%",borderRadius:100,width:`${pct}%`,background:`linear-gradient(90deg,${T.lavMid},${T.lavLight})`,transition:"width .9s"}}/>
          </div>
          <div style={{display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:10.5,color:"rgba(255,255,255,.3)"}}>{rem}M remaining</span>
            <span className="mono" style={{fontSize:10.5,color:T.lavLight,fontWeight:500}}>{pct}%</span>
          </div>
        </div>
      </div>

      <div style={{borderTop:"1px solid rgba(255,255,255,.07)"}}/>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
        {[
          {label:"Today tokens",value:"138.4K",icon:Zap,c:T.lavLight},
          {label:"AI requests",value:"26",icon:Cpu,c:"#6EE7B7"},
          {label:"Est. cost",value:"$4.10",icon:CreditCard,c:"#FBD38D"},
          {label:"Model",value:"Sonnet 4",icon:Sparkles,c:T.lavLight},
        ].map(({label,value,icon:Ic,c})=>(
          <div key={label} style={{padding:"10px 11px",background:"rgba(255,255,255,.04)",borderRadius:10,border:"1px solid rgba(255,255,255,.06)"}}>
            <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:5}}>
              <Ic size={10} color={c}/>
              <span style={{fontSize:9,color:"rgba(255,255,255,.26)",textTransform:"uppercase",letterSpacing:".08em"}}>{label}</span>
            </div>
            <div className="mono" style={{fontSize:13,fontWeight:500,color:"#fff"}}>{value}</div>
          </div>
        ))}
      </div>

      <div>
        <div style={{fontSize:9.5,color:"rgba(255,255,255,.26)",textTransform:"uppercase",letterSpacing:".08em",marginBottom:7}}>8-week trend</div>
        <ResponsiveContainer width="100%" height={44}>
          <AreaChart data={TOKEN_WEEKLY} margin={{top:2,right:0,left:0,bottom:0}}>
            <defs>
              <linearGradient id="tkG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={T.lavLight} stopOpacity={.3}/>
                <stop offset="95%" stopColor={T.lavLight} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="tokens" stroke={T.lavLight} strokeWidth={1.5} fill="url(#tkG)" dot={false}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

/* ─────────────────────── AI USAGE PAGE ────────────────────────────────────── */
const AIUsagePage = () => {
  const usedM = (CLIENT.tokensUsed/1_000_000).toFixed(2);
  const totalM = (CLIENT.tokenBudget/1_000_000).toFixed(1);
  const pct = Math.round((CLIENT.tokensUsed/CLIENT.tokenBudget)*100);
  const totalReqs = TOKEN_WEEKLY.reduce((a,r)=>a+r.requests,0);
  return (
    <div style={{display:"flex",flexDirection:"column",gap:24}} className="sUp">
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:38,height:38,borderRadius:10,background:T.lavSoft,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <Sparkles size={17} color={T.lav}/>
            </div>
            <div>
              <h1 className="serif" style={{fontSize:26,color:T.text,letterSpacing:"-.01em",fontStyle:"italic"}}>Intelligence Usage</h1>
              <p style={{fontSize:12.5,color:T.textSec,marginTop:2}}>Token consumption, costs, and AI activity</p>
            </div>
          </div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button className="btn btn-s" style={{fontSize:12}}><Clock size={13}/> May 12 – May 18</button>
          <button className="btn btn-s" style={{fontSize:12}}><Download size={13}/> Export</button>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[
          {label:"Tokens Used",value:`${usedM}M`,sub:`of ${totalM}M budget`,icon:Zap,c:T.lav,ibg:T.lavSoft,delta:`${pct}% of quota`},
          {label:"Est. Cost",value:`$${CLIENT.tokenUSD.toFixed(2)}`,sub:"Inference cost (8 weeks)",icon:CreditCard,c:T.sage,ibg:T.sageSoft,delta:"+8% vs prior"},
          {label:"Total Requests",value:`${totalReqs}`,sub:"All decision types",icon:Cpu,c:T.sageLight,ibg:T.sageSoft,delta:"+12% vs prior"},
          {label:"Cache Hit Rate",value:"48%",sub:"Tokens saved via caching",icon:BarChart2,c:T.amber,ibg:T.amberSoft,delta:"+9pp vs prior"},
        ].map(({label,value,sub,icon:Ic,c,ibg,delta})=>(
          <KpiCard key={label} label={label} value={value} sub={sub} icon={Ic} color={c} iconBg={ibg} delta={delta} deltaDir="up"/>
        ))}
      </div>

      <div className="card" style={{padding:"20px 24px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
          <div>
            <div style={{fontSize:13.5,fontWeight:600,color:T.text}}>Token Budget</div>
            <div style={{fontSize:11.5,color:T.textSec,marginTop:2}}>Current billing period · Enterprise plan</div>
          </div>
          <div style={{display:"flex",alignItems:"baseline",gap:6}}>
            <span className="serif" style={{fontSize:22,color:T.text}}>{usedM}M</span>
            <span style={{fontSize:13,color:T.textSec}}>/ {totalM}M</span>
            <Badge type="lav">{pct}% used</Badge>
          </div>
        </div>
        <div style={{height:8,borderRadius:100,background:T.bgWarm,overflow:"hidden",position:"relative"}}>
          <div style={{position:"absolute",top:0,left:0,height:"100%",borderRadius:100,width:`${pct}%`,
            background:`linear-gradient(90deg,${T.lavMid},${T.lavLight})`,transition:"width .9s",
            boxShadow:`0 0 10px rgba(158,149,211,.3)`}}/>
          <div style={{position:"absolute",top:0,left:"90%",width:1.5,height:"100%",background:"rgba(155,58,42,.4)"}}/>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:7,fontSize:11,color:T.textMut}}>
          <span>0</span>
          <span style={{color:T.coral}}>⚠ Alert threshold (90%)</span>
          <span>{totalM}M</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginTop:16,paddingTop:16,borderTop:`1px solid ${T.border}`}}>
          {[
            ["Used",`${usedM}M`,T.lav],["Remaining",`${((CLIENT.tokenBudget-CLIENT.tokensUsed)/1_000_000).toFixed(2)}M`,T.sageLight],
            ["Model","claude-sonnet-4",T.sage],["Resets","Jun 1, 2024",T.textSec],
          ].map(([k,v,c])=>(
            <div key={k}>
              <div style={{fontSize:10,fontWeight:600,color:T.textMut,textTransform:"uppercase",letterSpacing:".08em",marginBottom:3}}>{k}</div>
              <div className="mono" style={{fontSize:12.5,fontWeight:500,color:c}}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:16}}>
        <div className="card" style={{padding:"22px 24px"}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:16}}>
            <div>
              <div style={{fontSize:14,fontWeight:600,color:T.text}}>Weekly Token Consumption</div>
              <div style={{fontSize:11.5,color:T.textSec,marginTop:2}}>Prompt vs completion tokens (millions)</div>
            </div>
            <div style={{display:"flex",gap:14}}>
              {[["#9E95D3","Prompt"],["#7367B5","Completion"]].map(([c,l])=>(
                <span key={l} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:T.textSec}}>
                  <span style={{width:8,height:8,borderRadius:2,background:c,flexShrink:0}}/>{l}
                </span>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={TOKEN_WEEKLY} margin={{top:4,right:0,bottom:0,left:-20}}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,.05)" vertical={false}/>
              <XAxis dataKey="t" tick={{fontSize:11,fill:T.textMut}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:11,fill:T.textMut}} axisLine={false} tickLine={false}/>
              <Tooltip content={<ChartTip/>}/>
              <Bar dataKey="promptT" name="Prompt (M)" stackId="a" fill="#9E95D3" maxBarSize={28}/>
              <Bar dataKey="completionT" name="Completion (M)" stackId="a" fill="#7367B5" radius={[4,4,0,0]} maxBarSize={28}/>
            </BarChart>
          </ResponsiveContainer>
          <div style={{marginTop:14,paddingTop:14,borderTop:`1px solid ${T.border}`}}>
            <div style={{fontSize:11,color:T.textMut,marginBottom:6}}>Requests per week</div>
            <ResponsiveContainer width="100%" height={38}>
              <AreaChart data={TOKEN_WEEKLY} margin={{top:0,right:0,left:0,bottom:0}}>
                <defs>
                  <linearGradient id="rqG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={T.sageLight} stopOpacity={.2}/>
                    <stop offset="95%" stopColor={T.sageLight} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="requests" name="Requests" stroke={T.sageLight} strokeWidth={1.5} fill="url(#rqG)" dot={false}/>
                <Tooltip content={<ChartTip/>}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={{padding:"22px 22px"}}>
          <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:4}}>By Decision Type</div>
          <div style={{fontSize:11.5,color:T.textSec,marginBottom:14}}>Token distribution</div>
          <ResponsiveContainer width="100%" height={130}>
            <PieChart>
              <Pie data={TOKEN_BY_TYPE} cx="50%" cy="50%" outerRadius={56} innerRadius={32} dataKey="tokens" paddingAngle={3}>
                {TOKEN_BY_TYPE.map((d,i)=><Cell key={i} fill={d.color}/>)}
              </Pie>
              <Tooltip content={<ChartTip/>}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{display:"flex",flexDirection:"column",gap:7,marginTop:8}}>
            {TOKEN_BY_TYPE.map((t)=>(
              <div key={t.type} style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{width:7,height:7,borderRadius:2,background:t.color,flexShrink:0}}/>
                <span style={{flex:1,fontSize:11.5,color:T.textSec,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.type}</span>
                <span className="mono" style={{fontSize:11,fontWeight:500,color:T.text}}>{t.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{overflow:"hidden"}}>
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:14,fontWeight:600,color:T.text}}>Recent AI Activity</div>
            <div style={{fontSize:11.5,color:T.textSec,marginTop:2}}>Token consumption per request — today</div>
          </div>
          <Badge type="lav">{AI_ACTIVITY.length} requests</Badge>
        </div>
        <div style={{overflowX:"auto"}}>
          <table>
            <thead>
              <tr><th>Request ID</th><th>Decision Type</th><th>User</th><th>Time</th><th>Model</th><th>Tokens</th><th>Cache</th></tr>
            </thead>
            <tbody>
              {AI_ACTIVITY.map(a=>(
                <tr key={a.id}>
                  <td className="mono" style={{fontSize:11.5,color:T.textSec}}>{a.id}</td>
                  <td style={{fontWeight:500}}>{a.type}</td>
                  <td style={{color:T.textSec}}>{a.user}</td>
                  <td style={{fontSize:12,color:T.textMut}}>{a.ts}</td>
                  <td><Badge type="lav">{a.model}</Badge></td>
                  <td>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <span className="mono" style={{fontSize:12,fontWeight:500,color:T.text}}>{a.tokens.toLocaleString()}</span>
                      <div style={{width:44}}><ProgBar val={(a.tokens/8000)*100} color={T.lavLight} thin/></div>
                    </div>
                  </td>
                  <td>{a.cached?<Badge type="sage">Cached</Badge>:<Badge type="gray">Live</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────── OVERVIEW ─────────────────────────────────────────── */
const Overview = ({onNav}) => {
  const [range,setRange] = useState("Daily");
  return (
    <div style={{display:"flex",flexDirection:"column",gap:24}} className="sUp">
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
        <div>
          <h1 className="serif" style={{fontSize:28,color:T.text,letterSpacing:"-.01em",fontStyle:"italic"}}>Welcome, SBI</h1>
          <p style={{fontSize:13,color:T.textSec,marginTop:4}}>Understand and trust the decisions made for your customers</p>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button className="btn btn-s" style={{fontSize:12}}><Clock size={13}/> May 12–18, 2024</button>
          <button className="btn btn-p" style={{fontSize:12}}><Download size={13}/> Report</button>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        <KpiCard label="Decision Consistency" value="84%" sub="Similar profiles, similar outcomes" delta="6%" deltaDir="up" icon={Users}/>
        <KpiCard label="Explainability" value="91%" sub="Decisions with reasoning trace" delta="4%" deltaDir="up" icon={CheckCircle2} color={T.sageLight} iconBg={T.sageSoft}/>
        <KpiCard label="Stability" value="80%" sub="Logic consistency over time" delta="5%" deltaDir="down" icon={Activity} color={T.amber} iconBg={T.amberSoft}/>
        <KpiCard label="Users Impacted" value="128K" sub="Unique users this period" icon={Shield} color={T.lav} iconBg={T.lavSoft}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 272px 236px",gap:16}}>
        {/* Chart */}
        <div className="card" style={{padding:"22px 24px"}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:18}}>
            <div>
              <h2 style={{fontSize:14.5,fontWeight:600,color:T.text}}>Decision Consistency Over Time</h2>
              <p style={{fontSize:11.5,color:T.textSec,marginTop:3}}>How consistent are decisions for similar user profiles</p>
            </div>
            <select className="inp" style={{width:"auto",fontSize:12,padding:"5px 28px 5px 10px",appearance:"auto"}} value={range} onChange={e=>setRange(e.target.value)}>
              <option>Daily</option><option>Weekly</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={188}>
            <AreaChart data={CONSISTENCY_TREND} margin={{top:5,right:5,left:-28,bottom:0}}>
              <defs>
                <linearGradient id="cG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={T.sage} stopOpacity={.16}/>
                  <stop offset="95%" stopColor={T.sage} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,.05)"/>
              <XAxis dataKey="t" tick={{fontSize:11,fill:T.textMut}} axisLine={false} tickLine={false}/>
              <YAxis domain={[0,100]} tick={{fontSize:11,fill:T.textMut}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`}/>
              <Tooltip content={<ChartTip/>}/>
              <ReferenceLine x="May 15" stroke={T.amberLight} strokeDasharray="4 3" strokeWidth={1.5}/>
              <Area type="monotone" dataKey="score" name="score" stroke={T.sageMid} strokeWidth={2} fill="url(#cG)" dot={{fill:T.sageMid,r:4,strokeWidth:0}} activeDot={{r:5,fill:T.sage}}/>
            </AreaChart>
          </ResponsiveContainer>
          <div style={{marginTop:10,padding:"10px 14px",background:T.amberSoft,borderRadius:8,border:`1px solid rgba(140,90,26,.14)`,display:"flex",alignItems:"flex-start",gap:10}}>
            <AlertTriangle size={13} color={T.amber} style={{marginTop:1,flexShrink:0}}/>
            <div>
              <span style={{fontSize:12,fontWeight:600,color:T.amber}}>May 15 — Policy update applied</span>
              <span style={{fontSize:11.5,color:T.textSec,marginLeft:8}}>Consistency dip linked to credit limit criteria change.</span>
              <button onClick={()=>onNav("Changes")} style={{marginLeft:10,fontSize:11.5,color:T.sage,fontWeight:500,textDecoration:"underline",cursor:"pointer",background:"none",border:"none",padding:0}}>View changes →</button>
            </div>
          </div>
        </div>

        {/* Signals */}
        <div className="card" style={{padding:"20px 18px",display:"flex",flexDirection:"column"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
            <h2 style={{fontSize:13.5,fontWeight:600,color:T.text}}>Signals</h2>
            <button onClick={()=>onNav("Signals")} className="btn btn-g" style={{fontSize:11,color:T.sage}}>View all</button>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:9,flex:1}}>
            {SIGNALS.slice(0,3).map(sig=>(
              <div key={sig.id} className="card-sm card-hov" style={{padding:"11px 12px",display:"flex",alignItems:"flex-start",gap:10,cursor:"pointer"}} onClick={()=>onNav("Signals")}>
                <div style={{width:24,height:24,borderRadius:"50%",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",background:sig.sev==="Medium"?T.amberSoft:T.sageSoft}}>
                  {sig.sev==="Medium"?<AlertCircle size={11} color={T.amber}/>:<BadgeInfo size={11} color={T.sage}/>}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:12,fontWeight:600,color:T.text,marginBottom:2}}>{sig.type}</div>
                  <div style={{fontSize:11,color:T.textSec,lineHeight:1.4}}>{sig.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Mini */}
        <AIMiniPanel onNav={onNav}/>
      </div>

      {/* Bottom row */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 356px",gap:16}}>
        {/* Decision explanation */}
        <div className="card" style={{padding:"22px 24px"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
            <div>
              <h2 style={{fontSize:14.5,fontWeight:600,color:T.text}}>Decision Explanation <span style={{fontSize:12,color:T.sageLight,fontWeight:400}}>User Level View</span></h2>
              <p style={{fontSize:11.5,color:T.textSec,marginTop:2}}>Why a decision was taken for a specific user</p>
            </div>
            <button onClick={()=>onNav("Explanations")} className="btn btn-s" style={{fontSize:12}}><Search size={13}/> Search User</button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"188px 1fr",gap:18}}>
            <div style={{padding:"14px",border:`1px solid ${T.border}`,borderRadius:10,background:T.bgWarm}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                <div style={{width:34,height:34,borderRadius:"50%",background:T.sageSoft,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <span style={{fontSize:13,fontWeight:600,color:T.sage}}>RV</span>
                </div>
                <div>
                  <div style={{fontSize:13,fontWeight:600,color:T.text}}>Rahul Verma</div>
                  <Badge type="sage">Approved</Badge>
                </div>
              </div>
              {[["App ID","APP-2024-05-15"],["Date","May 15 · 10:24 AM"],["Product","SBI Credit Card"],["Segment","New to Credit"],["Risk","Medium"],["Channel","Mobile App"]].map(([k,v])=>(
                <div key={k} style={{marginBottom:6}}>
                  <div style={{fontSize:9.5,fontWeight:600,color:T.textMut,textTransform:"uppercase",letterSpacing:".06em",marginBottom:1}}>{k}</div>
                  <div style={{fontSize:11.5,color:T.text}}>{v}</div>
                </div>
              ))}
            </div>
            <div>
              <div style={{padding:"12px 14px",background:T.sageSoft,borderRadius:8,marginBottom:14,display:"flex",alignItems:"flex-start",gap:8}}>
                <CircleCheck size={14} color={T.sage} style={{marginTop:1,flexShrink:0}}/>
                <span style={{fontSize:12.5,color:T.sage,lineHeight:1.5}}>Approved — user met policy criteria with acceptable risk.</span>
              </div>
              <div style={{fontSize:12.5,fontWeight:600,color:T.text,marginBottom:10}}>What influenced this decision?</div>
              {EXPLANATION_DETAIL.factors.map(f=>(
                <div key={f.name} style={{display:"flex",alignItems:"center",gap:10,marginBottom:9}}>
                  <CheckCircle2 size={12} color={T.textSec}/>
                  <span style={{fontSize:12,color:T.text,width:130}}>{f.name}</span>
                  <Badge type={f.impact==="High"?"sage":f.impact==="Medium"?"amber":"gray"}>{f.impact}</Badge>
                  <div style={{flex:1}}><ProgBar val={f.pct} color={f.impact==="High"?T.sage:f.impact==="Medium"?T.amberLight:T.textMut}/></div>
                </div>
              ))}
              <button onClick={()=>onNav("Explanations")} style={{marginTop:10,fontSize:12,color:T.sage,fontWeight:500,display:"flex",alignItems:"center",gap:4,background:"none",border:"none",cursor:"pointer",padding:0}}>
                Full reasoning <ChevronRight size={12}/>
              </button>
            </div>
          </div>
        </div>

        {/* Change Awareness */}
        <div className="card" style={{padding:"22px 20px",display:"flex",flexDirection:"column"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <div>
              <h2 style={{fontSize:14.5,fontWeight:600,color:T.text}}>Change Awareness</h2>
              <p style={{fontSize:11.5,color:T.textSec,marginTop:2}}>Updates that may have impacted decisions</p>
            </div>
            <button onClick={()=>onNav("Changes")} className="btn btn-g" style={{fontSize:11.5,color:T.sage}}>View all</button>
          </div>
          <div style={{display:"flex",flexDirection:"column",flex:1}}>
            {CHANGES.map((c,i)=>(
              <div key={c.id} style={{display:"flex",gap:14,paddingBottom:i<CHANGES.length-1?18:0,position:"relative"}}>
                {i<CHANGES.length-1&&<div style={{position:"absolute",left:6,top:16,bottom:0,width:1,background:T.border}}/>}
                <div style={{width:13,height:13,borderRadius:"50%",flexShrink:0,marginTop:3,background:c.tag==="policy"?T.amberLight:c.tag==="rule"?T.sageLight:T.textMut,border:`2px solid ${T.card}`}}/>
                <div style={{flex:1}}>
                  <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:3}}>
                    <span style={{fontSize:10.5,color:T.textMut}}>{c.date}</span>
                    <Badge type={c.tag==="policy"?"amber":c.tag==="rule"?"sage":"gray"}>{c.type}</Badge>
                  </div>
                  <div style={{fontSize:12.5,fontWeight:600,color:T.text,marginBottom:2}}>{c.title}</div>
                  <div style={{fontSize:11.5,color:T.textSec}}>{c.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div onClick={()=>onNav("AI Usage")} style={{marginTop:16,padding:"12px 14px",borderRadius:10,background:T.lavPale,border:`1px solid rgba(91,79,140,.11)`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <Sparkles size={13} color={T.lav}/>
              <div>
                <div style={{fontSize:12,fontWeight:600,color:T.lav}}>4.82M tokens used</div>
                <div style={{fontSize:10.5,color:T.textSec}}>80% of monthly budget</div>
              </div>
            </div>
            <ChevronRight size={11} color={T.lav}/>
          </div>
        </div>
      </div>

      <div style={{display:"flex",alignItems:"center",gap:6,fontSize:11,color:T.textMut}}>
        <Info size={12}/>
        <span>This dashboard reflects decision behavior and consistency — not performance or business outcomes.</span>
      </div>
    </div>
  );
};

/* ─────────────────────── DECISIONS PAGE ───────────────────────────────────── */
const DecisionsPage = ({onOpenDecision}) => {
  const [search,setSearch] = useState("");
  const [filter,setFilter] = useState("All");
  const filters = ["All","Approved","Rejected","Escalated","Interrupted"];
  const filtered = useMemo(()=>DECISIONS.filter(d=>{
    const ms = !search||d.user.toLowerCase().includes(search.toLowerCase())||d.id.toLowerCase().includes(search.toLowerCase())||d.type.toLowerCase().includes(search.toLowerCase());
    const mf = filter==="All"||d.outcome===filter||d.status===filter;
    return ms&&mf;
  }),[search,filter]);

  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}} className="sUp">
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
        <div>
          <h1 className="serif" style={{fontSize:26,color:T.text,letterSpacing:"-.01em",fontStyle:"italic"}}>Decisions</h1>
          <p style={{fontSize:12.5,color:T.textSec,marginTop:3}}>Complete record of all decisions made for your users</p>
        </div>
        <button className="btn btn-s" style={{fontSize:12}}><Download size={13}/> Export CSV</button>
      </div>
      <div className="card" style={{overflow:"hidden"}}>
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
          <div style={{position:"relative",flex:1,minWidth:200,maxWidth:300}}>
            <Search size={13} color={T.textMut} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)"}}/>
            <input className="inp" placeholder="Search by user, ID or type…" style={{paddingLeft:30}} value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
            {filters.map(f=><button key={f} className={`tag${filter===f?" on":""}`} onClick={()=>setFilter(f)}>{f}</button>)}
          </div>
        </div>
        <div style={{overflowX:"auto"}}>
          <table>
            <thead><tr><th>Decision ID</th><th>User</th><th>Type</th><th>Date & Time</th><th>Segment</th><th>Outcome</th><th>Status</th><th>Confidence</th><th>Tokens</th><th></th></tr></thead>
            <tbody>
              {filtered.length===0?(
                <tr><td colSpan={10}><Empty msg="No decisions match your filter"/></td></tr>
              ):filtered.map(d=>(
                <tr key={d.id} onClick={()=>onOpenDecision(d)}>
                  <td className="mono" style={{fontSize:11.5,color:T.textSec}}>{d.id}</td>
                  <td style={{fontWeight:500}}>{d.user}</td>
                  <td>{d.type}</td>
                  <td style={{fontSize:12,color:T.textSec,whiteSpace:"nowrap"}}>{d.ts}</td>
                  <td><Badge type="gray">{d.segment}</Badge></td>
                  <td><StatusBadge s={d.outcome}/></td>
                  <td><StatusBadge s={d.status}/></td>
                  <td>
                    <div style={{display:"flex",alignItems:"center",gap:7}}>
                      <span style={{fontSize:12,fontWeight:500}}>{(d.confidence*100).toFixed(0)}%</span>
                      <div style={{width:44}}><ProgBar val={d.confidence*100}/></div>
                    </div>
                  </td>
                  <td>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <span className="mono" style={{fontSize:11.5,color:T.textSec}}>{d.tokens.toLocaleString()}</span>
                      <div style={{width:34}}><ProgBar val={(d.tokens/8000)*100} color={T.lavLight} thin/></div>
                    </div>
                  </td>
                  <td><Eye size={13} color={T.textMut}/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{padding:"12px 20px",borderTop:`1px solid ${T.border}`,fontSize:12,color:T.textSec}}>
          Showing {filtered.length} of {DECISIONS.length} decisions
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────── CONSISTENCY ──────────────────────────────────────── */
const ConsistencyPage = () => (
  <div style={{display:"flex",flexDirection:"column",gap:20}} className="sUp">
    <div>
      <h1 className="serif" style={{fontSize:26,color:T.text,letterSpacing:"-.01em",fontStyle:"italic"}}>Consistency</h1>
      <p style={{fontSize:12.5,color:T.textSec,marginTop:3}}>Are similar users receiving similar decisions?</p>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <div className="card" style={{padding:"22px 24px",gridColumn:"1 / -1"}}>
        <h2 style={{fontSize:14.5,fontWeight:600,color:T.text,marginBottom:4}}>Consistency Score by Segment</h2>
        <p style={{fontSize:11.5,color:T.textSec,marginBottom:18}}>How consistent are decisions within each segment this week</p>
        {[{seg:"Government",score:94,baseline:92},{seg:"Returning Customers",score:91,baseline:89},{seg:"Self-Employed",score:86,baseline:85},{seg:"Retail",score:82,baseline:84},{seg:"New to Credit",score:71,baseline:82}].map(r=>(
          <div key={r.seg} style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
            <span style={{width:155,fontSize:12.5,color:T.text,fontWeight:500}}>{r.seg}</span>
            <div style={{flex:1}}><ProgBar val={r.score} color={r.score>=90?T.sageLight:r.score>=80?T.amberLight:T.coral}/></div>
            <span className="mono" style={{fontSize:12.5,fontWeight:500,color:T.text,width:36,textAlign:"right"}}>{r.score}%</span>
            <div style={{display:"flex",alignItems:"center",gap:4,width:88}}>
              {r.score>=r.baseline?<ArrowUpRight size={12} color={T.sageLight}/>:<ArrowDownRight size={12} color={T.coral}/>}
              <span style={{fontSize:11,color:r.score>=r.baseline?T.sageLight:T.coral}}>{Math.abs(r.score-r.baseline)}% vs baseline</span>
            </div>
          </div>
        ))}
      </div>
      <div className="card" style={{padding:"22px 24px"}}>
        <h2 style={{fontSize:14.5,fontWeight:600,color:T.text,marginBottom:4}}>Key Observations</h2>
        <p style={{fontSize:11.5,color:T.textSec,marginBottom:16}}>What the data is showing right now</p>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <div style={{padding:"12px 14px",background:T.coralSoft,borderRadius:10,border:`1px solid rgba(155,58,42,.12)`}}>
            <div style={{fontSize:12.5,fontWeight:600,color:T.coral,marginBottom:4}}>New to Credit Segment</div>
            <div style={{fontSize:12,color:T.textSec,lineHeight:1.5}}>Consistency dropped 11 points from the 28-day baseline. May be related to the May 15 policy update.</div>
          </div>
          <div style={{padding:"12px 14px",background:T.sageSoft,borderRadius:10,border:`1px solid rgba(61,90,71,.12)`}}>
            <div style={{fontSize:12.5,fontWeight:600,color:T.sage,marginBottom:4}}>Government & Returning Users</div>
            <div style={{fontSize:12,color:T.textSec,lineHeight:1.5}}>Both segments remain highly consistent, above 90%. Decisions are stable and well-aligned.</div>
          </div>
        </div>
      </div>
      <div className="card" style={{padding:"22px 24px"}}>
        <h2 style={{fontSize:14.5,fontWeight:600,color:T.text,marginBottom:4}}>8-Week Trend</h2>
        <p style={{fontSize:11.5,color:T.textSec,marginBottom:16}}>Overall consistency across all segments</p>
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={CONSISTENCY_TREND} margin={{top:5,right:5,left:-28,bottom:0}}>
            <defs>
              <linearGradient id="cG2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={T.sageLight} stopOpacity={.15}/>
                <stop offset="95%" stopColor={T.sageLight} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,.05)"/>
            <XAxis dataKey="t" tick={{fontSize:10,fill:T.textMut}} axisLine={false} tickLine={false}/>
            <YAxis domain={[0,100]} tick={{fontSize:10,fill:T.textMut}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`}/>
            <Tooltip content={<ChartTip/>}/>
            <Area type="monotone" dataKey="score" name="score" stroke={T.sageLight} strokeWidth={2} fill="url(#cG2)" dot={{fill:T.sageLight,r:3.5,strokeWidth:0}}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

/* ─────────────────────── EXPLANATIONS ─────────────────────────────────────── */
const ExplanationsPage = () => {
  const [selected,setSelected] = useState(DECISIONS[0]);
  const [tab,setTab] = useState("Decision Summary");
  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}} className="sUp">
      <div>
        <h1 className="serif" style={{fontSize:26,color:T.text,letterSpacing:"-.01em",fontStyle:"italic"}}>Explanations</h1>
        <p style={{fontSize:12.5,color:T.textSec,marginTop:3}}>Why was each decision made? Full reasoning, every time.</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"276px 1fr",gap:16}}>
        <div className="card" style={{overflow:"hidden"}}>
          <div style={{padding:"14px 16px",borderBottom:`1px solid ${T.border}`}}>
            <div style={{position:"relative"}}>
              <Search size={13} color={T.textMut} style={{position:"absolute",left:8,top:"50%",transform:"translateY(-50%)"}}/>
              <input className="inp" placeholder="Search users…" style={{paddingLeft:28,fontSize:12}}/>
            </div>
          </div>
          <div style={{maxHeight:500,overflowY:"auto"}}>
            {DECISIONS.map(d=>(
              <div key={d.id} onClick={()=>setSelected(d)} style={{padding:"12px 16px",borderBottom:`1px solid ${T.border}`,cursor:"pointer",background:selected.id===d.id?T.sagePale:"transparent",transition:"background .12s"}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                  <span style={{fontSize:12.5,fontWeight:600,color:selected.id===d.id?T.sage:T.text}}>{d.user}</span>
                  <StatusBadge s={d.outcome}/>
                </div>
                <div style={{fontSize:11.5,color:T.textSec}}>{d.type}</div>
                <div style={{fontSize:11,color:T.textMut,marginTop:2}}>{d.ts}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card" style={{padding:"24px 26px"}}>
          {selected&&(
            <>
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:22}}>
                <div style={{display:"flex",alignItems:"center",gap:14}}>
                  <div style={{width:44,height:44,borderRadius:"50%",background:T.sageSoft,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <span className="serif" style={{fontSize:16,color:T.sage,fontStyle:"italic"}}>{selected.user.split(" ").map(n=>n[0]).join("")}</span>
                  </div>
                  <div>
                    <div style={{fontSize:16,fontWeight:600,color:T.text}}>{selected.user}</div>
                    <div style={{fontSize:12,color:T.textSec,marginTop:2}}>{selected.appId} · SBI Credit Card</div>
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <StatusBadge s={selected.outcome}/>
                  <div style={{padding:"3px 9px",borderRadius:100,background:T.lavSoft,display:"flex",alignItems:"center",gap:4}}>
                    <Sparkles size={10} color={T.lav}/>
                    <span className="mono" style={{fontSize:10.5,fontWeight:500,color:T.lav}}>{selected.tokens?.toLocaleString()} tok</span>
                  </div>
                </div>
              </div>
              <div style={{display:"flex",gap:0,borderBottom:`1px solid ${T.border}`,marginBottom:20}}>
                {["Decision Summary","Key Factors","Context at the Time"].map(t=>(
                  <button key={t} onClick={()=>setTab(t)} style={{padding:"8px 18px",fontSize:13,fontWeight:tab===t?600:400,color:tab===t?T.sage:T.textSec,borderBottom:tab===t?`2px solid ${T.sage}`:"2px solid transparent",background:"none",border:"none",cursor:"pointer",marginBottom:-1,transition:"all .12s"}}>{t}</button>
                ))}
              </div>
              {tab==="Decision Summary"&&(
                <div style={{display:"flex",flexDirection:"column",gap:16}}>
                  <div style={{padding:"14px 16px",background:selected.outcome==="Approved"?T.sageSoft:T.coralSoft,borderRadius:10}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      {selected.outcome==="Approved"?<CircleCheck size={16} color={T.sage}/>:<X size={16} color={T.coral}/>}
                      <span style={{fontSize:13,fontWeight:600,color:selected.outcome==="Approved"?T.sage:T.coral}}>
                        {selected.outcome==="Approved"?"Approved — user met policy criteria with acceptable risk.":"Rejected based on risk assessment criteria in current policy."}
                      </span>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
                    {[["Decision Type",selected.type],["Segment",selected.segment],["Confidence",`${(selected.confidence*100).toFixed(0)}%`],["Status",selected.status],["Risk Tier","Medium"],["Tokens Used",selected.tokens?.toLocaleString()]].map(([k,v])=>(
                      <div key={k} style={{padding:"12px 14px",background:T.bgWarm,borderRadius:8,border:`1px solid ${T.border}`}}>
                        <div style={{fontSize:10,fontWeight:600,color:T.textMut,textTransform:"uppercase",letterSpacing:".06em",marginBottom:4}}>{k}</div>
                        <div style={{fontSize:13,fontWeight:500,color:T.text}}>{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {tab==="Key Factors"&&(
                <div>
                  {EXPLANATION_DETAIL.factors.map(f=>(
                    <div key={f.name} style={{marginBottom:16,padding:"14px 16px",background:T.bgWarm,borderRadius:10,border:`1px solid ${T.border}`}}>
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
                        <div style={{fontSize:13,fontWeight:600,color:T.text}}>{f.name}</div>
                        <Badge type={f.impact==="High"?"sage":f.impact==="Medium"?"amber":"gray"}>{f.impact} Impact</Badge>
                      </div>
                      <ProgBar val={f.pct} color={f.impact==="High"?T.sage:f.impact==="Medium"?T.amberLight:T.textMut}/>
                      <div style={{fontSize:11.5,color:T.textMut,marginTop:6}}>{f.pct}% contribution to outcome</div>
                    </div>
                  ))}
                </div>
              )}
              {tab==="Context at the Time"&&(
                <div style={{padding:"16px",background:T.bgWarm,borderRadius:10,border:`1px solid ${T.border}`}}>
                  <p style={{fontSize:13,color:T.text,lineHeight:1.7}}>{EXPLANATION_DETAIL.context}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────── SIGNALS ──────────────────────────────────────────── */
const SignalsPage = () => {
  const [filter,setFilter] = useState("All");
  const filtered = filter==="All"?SIGNALS:SIGNALS.filter(s=>s.status===filter);
  return (
    <div style={{display:"flex",flexDirection:"column",gap:20}} className="sUp">
      <div>
        <h1 className="serif" style={{fontSize:26,color:T.text,letterSpacing:"-.01em",fontStyle:"italic"}}>Signals & Observations</h1>
        <p style={{fontSize:12.5,color:T.textSec,marginTop:3}}>Changes and patterns in decision behavior — observed, not prescribed.</p>
      </div>
      <div style={{display:"flex",gap:6}}>
        {["All","open","reviewing","resolved"].map(f=>(
          <button key={f} className={`tag${filter===f?" on":""}`} onClick={()=>setFilter(f)} style={{textTransform:f==="All"?"none":"capitalize"}}>
            {f==="All"?"All":f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:12}}>
        {filtered.map(sig=>(
          <div key={sig.id} className="card card-hov" style={{padding:"18px 20px",display:"flex",alignItems:"flex-start",gap:16}}>
            <div style={{width:36,height:36,borderRadius:10,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",background:sig.sev==="High"?T.coralSoft:sig.sev==="Medium"?T.amberSoft:T.sageSoft}}>
              {sig.sev==="High"?<AlertTriangle size={15} color={T.coral}/>:sig.sev==="Medium"?<AlertCircle size={15} color={T.amber}/>:<BadgeInfo size={15} color={T.sage}/>}
            </div>
            <div style={{flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                <span style={{fontSize:13.5,fontWeight:600,color:T.text}}>{sig.type}</span>
                <SevBadge s={sig.sev}/><StatusBadge s={sig.status}/>
              </div>
              <p style={{fontSize:12.5,color:T.textSec,lineHeight:1.5}}>{sig.desc}</p>
              <div style={{fontSize:11,color:T.textMut,marginTop:6}}>Observed {sig.time}</div>
            </div>
          </div>
        ))}
        {filtered.length===0&&<div className="card" style={{padding:"40px 24px"}}><Empty msg="No signals match this filter"/></div>}
      </div>
      <div style={{padding:"14px 18px",background:T.sageSoft,borderRadius:10,display:"flex",alignItems:"flex-start",gap:10,border:`1px solid rgba(61,90,71,.12)`}}>
        <Sparkles size={14} color={T.sage} style={{marginTop:2,flexShrink:0}}/>
        <span style={{fontSize:12.5,color:T.sage}}>Signals highlight what is changing in decision behavior. They don't prescribe actions — they help you stay informed.</span>
      </div>
    </div>
  );
};

/* ─────────────────────── CHANGES ──────────────────────────────────────────── */
const ChangesPage = () => (
  <div style={{display:"flex",flexDirection:"column",gap:20}} className="sUp">
    <div>
      <h1 className="serif" style={{fontSize:26,color:T.text,letterSpacing:"-.01em",fontStyle:"italic"}}>Changes</h1>
      <p style={{fontSize:12.5,color:T.textSec,marginTop:3}}>A timeline of policy and rule updates that may have influenced decisions.</p>
    </div>
    <div className="card" style={{padding:"24px 28px"}}>
      {[...CHANGES,
        {id:"CH-004",date:"Apr 28, 2024 · 10:00 AM",type:"Policy Update",title:"Escalation threshold updated across all tiers",desc:"Confidence floor raised from 0.60 to 0.65 for new-to-credit applicants.",tag:"policy"},
        {id:"CH-005",date:"Apr 20, 2024 · 09:00 AM",type:"System Update",title:"Vynqe layer upgraded to v2.3.8",desc:"Infrastructure reliability improvements. No decision logic changes.",tag:"system"}
      ].map((c,i,arr)=>(
        <div key={c.id} style={{display:"flex",gap:20,paddingBottom:i<arr.length-1?24:0}}>
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",width:14,flexShrink:0}}>
            <div style={{width:12,height:12,borderRadius:"50%",marginTop:4,background:c.tag==="policy"?T.amberLight:c.tag==="rule"?T.sageLight:T.textMut}}/>
            {i<arr.length-1&&<div style={{width:1,flex:1,background:T.border,marginTop:4}}/>}
          </div>
          <div style={{flex:1}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
              <span style={{fontSize:12,color:T.textMut}}>{c.date}</span>
              <Badge type={c.tag==="policy"?"amber":c.tag==="rule"?"sage":"gray"}>{c.type}</Badge>
            </div>
            <div style={{fontSize:14,fontWeight:600,color:T.text,marginBottom:4}}>{c.title}</div>
            <div style={{fontSize:12.5,color:T.textSec}}>{c.desc}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

/* ─────────────────────── REPORTS ──────────────────────────────────────────── */
const ReportsPage = () => (
  <div style={{display:"flex",flexDirection:"column",gap:20}} className="sUp">
    <div>
      <h1 className="serif" style={{fontSize:26,color:T.text,letterSpacing:"-.01em",fontStyle:"italic"}}>Reports</h1>
      <p style={{fontSize:12.5,color:T.textSec,marginTop:3}}>Download clean records for review or compliance.</p>
    </div>
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      {REPORTS.map(r=>(
        <div key={r.id} className="card card-hov" style={{padding:"18px 22px",display:"flex",alignItems:"center",gap:18}}>
          <div style={{width:40,height:40,borderRadius:10,background:T.sageSoft,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <FileBarChart size={17} color={T.sage}/>
          </div>
          <div style={{flex:1}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
              <span style={{fontSize:13.5,fontWeight:600,color:T.text}}>{r.name}</span>
              <Badge type={r.type==="compliance"?"coral":r.type==="analytical"?"lav":"gray"}>{r.type}</Badge>
              <Badge type="gray">{r.format}</Badge>
            </div>
            <div style={{fontSize:12.5,color:T.textSec,marginBottom:4}}>{r.desc}</div>
            <div style={{fontSize:11.5,color:T.textMut}}>Generated {r.generated} · {r.size}</div>
          </div>
          <button className="btn btn-s" style={{fontSize:12,flexShrink:0}}><Download size={13}/> Download</button>
        </div>
      ))}
    </div>
  </div>
);

/* ─────────────────────── SETTINGS ─────────────────────────────────────────── */
const SettingsPage = () => (
  <div style={{display:"flex",flexDirection:"column",gap:20}} className="sUp">
    <div>
      <h1 className="serif" style={{fontSize:26,color:T.text,letterSpacing:"-.01em",fontStyle:"italic"}}>Settings</h1>
      <p style={{fontSize:12.5,color:T.textSec,marginTop:3}}>Manage access and dashboard preferences.</p>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <div className="card" style={{padding:"22px 24px"}}>
        <h2 style={{fontSize:14.5,fontWeight:600,color:T.text,marginBottom:16}}>Organisation</h2>
        {[["Organisation","State Bank of India"],["Segment","Public Sector Banking"],["Tier","Enterprise"],["Dashboard ID","SBI-DASH-001"]].map(([k,v])=>(
          <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${T.border}`}}>
            <span style={{fontSize:12.5,color:T.textSec}}>{k}</span>
            <span style={{fontSize:12.5,fontWeight:500,color:T.text}}>{v}</span>
          </div>
        ))}
      </div>
      <div className="card" style={{padding:"22px 24px"}}>
        <h2 style={{fontSize:14.5,fontWeight:600,color:T.text,marginBottom:16}}>Primary Contact</h2>
        {[["Name",CLIENT.contactName],["Role",CLIENT.contactRole],["Email",CLIENT.contactEmail]].map(([k,v])=>(
          <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${T.border}`}}>
            <span style={{fontSize:12.5,color:T.textSec}}>{k}</span>
            <span style={{fontSize:12.5,fontWeight:500,color:T.text}}>{v}</span>
          </div>
        ))}
        <button className="btn btn-p" style={{marginTop:16,fontSize:12,width:"100%",justifyContent:"center"}}>Update Contact</button>
      </div>
    </div>
    <div className="card" style={{padding:"22px 24px"}}>
      <h2 style={{fontSize:14.5,fontWeight:600,color:T.text,marginBottom:16}}>Integrations</h2>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {CLIENT.integrations.map(i=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:T.bgWarm,borderRadius:8,border:`1px solid ${T.border}`}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:T.sageLight}} className="dot-live"/>
            <span style={{fontSize:13,fontWeight:500,color:T.text}}>{i}</span>
            <div style={{marginLeft:"auto"}}><Badge type="sage">Connected</Badge></div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* ─────────────────────── DECISION DRAWER ──────────────────────────────────── */
const DecisionDrawer = ({dec,onClose}) => {
  if(!dec) return null;
  return (
    <div>
      <div className="overlay" onClick={onClose}/>
      <div className="drawer">
        <div style={{padding:"20px 24px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:15,fontWeight:600,color:T.text}}>{dec.user}</div>
            <div style={{fontSize:11.5,color:T.textSec,marginTop:2}}>{dec.id} · {dec.ts}</div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <StatusBadge s={dec.outcome}/>
            <button onClick={onClose} className="btn btn-g" style={{padding:"6px"}}><X size={16} color={T.textSec}/></button>
          </div>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"20px 24px"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
            {[["Decision Type",dec.type],["Segment",dec.segment],["Status",dec.status],["Confidence",`${(dec.confidence*100).toFixed(0)}%`],["App ID",dec.appId||"N/A"],["Tokens Used",dec.tokens?.toLocaleString()]].map(([k,v])=>(
              <div key={k} style={{padding:"12px 14px",background:T.bgWarm,borderRadius:8,border:`1px solid ${T.border}`}}>
                <div style={{fontSize:10,fontWeight:600,color:T.textMut,textTransform:"uppercase",letterSpacing:".07em",marginBottom:4}}>{k}</div>
                <div style={{fontSize:12.5,fontWeight:500,color:T.text}}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{marginBottom:20,padding:"14px 16px",background:T.lavPale,borderRadius:10,border:`1px solid rgba(91,79,140,.12)`}}>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8}}>
              <Sparkles size={13} color={T.lav}/>
              <span style={{fontSize:12.5,fontWeight:600,color:T.lav}}>AI Token Usage</span>
            </div>
            <div style={{display:"flex",alignItems:"baseline",gap:6,marginBottom:6}}>
              <span className="mono" style={{fontSize:20,fontWeight:500,color:T.text}}>{dec.tokens?.toLocaleString()}</span>
              <span style={{fontSize:12,color:T.textSec}}>tokens · {dec.tokens>6000?"above avg":"within avg"}</span>
            </div>
            <ProgBar val={(dec.tokens/8000)*100} color={T.lavLight}/>
          </div>
          <div style={{marginBottom:20}}>
            <div style={{fontSize:13,fontWeight:600,color:T.text,marginBottom:10}}>Decision Summary</div>
            <div style={{padding:"13px 14px",background:dec.outcome==="Approved"?T.sageSoft:T.coralSoft,borderRadius:10}}>
              <p style={{fontSize:12.5,color:dec.outcome==="Approved"?T.sage:T.coral,lineHeight:1.5}}>
                {dec.outcome==="Approved"?"Approved — user met policy criteria with acceptable risk.":"Rejected — application did not meet current policy criteria."}
              </p>
            </div>
          </div>
          <div>
            <div style={{fontSize:13,fontWeight:600,color:T.text,marginBottom:10}}>Key Factors</div>
            {EXPLANATION_DETAIL.factors.map(f=>(
              <div key={f.name} style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
                <span style={{width:130,fontSize:12,color:T.text}}>{f.name}</span>
                <Badge type={f.impact==="High"?"sage":f.impact==="Medium"?"amber":"gray"}>{f.impact}</Badge>
                <div style={{flex:1}}><ProgBar val={f.pct} color={f.impact==="High"?T.sage:f.impact==="Medium"?T.amberLight:T.textMut}/></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────── SIDEBAR ──────────────────────────────────────────── */
const Sidebar = ({active,onNav,collapsed,setCollapsed}) => {
  const groups = ["Core","Monitor","System"];
  const usedPct = Math.round((CLIENT.tokensUsed/CLIENT.tokenBudget)*100);
  return (
    <div style={{width:collapsed?54:220,background:T.slate,display:"flex",flexDirection:"column",height:"100vh",position:"sticky",top:0,flexShrink:0,transition:"width .22s cubic-bezier(.4,0,.2,1)",overflow:"hidden"}}>
      {/* Logo */}
      <div style={{padding:collapsed?"18px 0":"18px 16px 14px",display:"flex",alignItems:"center",gap:10,borderBottom:"1px solid rgba(255,255,255,.05)",marginBottom:8,justifyContent:collapsed?"center":"flex-start"}}>
        {!collapsed&&(
          <div>
            <div style={{fontFamily:"'Instrument Serif',serif",fontSize:18,color:"#fff",letterSpacing:"-.01em",fontStyle:"italic"}}>Vynqe</div>
            <div style={{fontSize:9,color:"rgba(255,255,255,.28)",letterSpacing:".1em",textTransform:"uppercase",marginTop:1}}>by Neocred</div>
          </div>
        )}
        {collapsed&&<div style={{fontFamily:"'Instrument Serif',serif",fontSize:18,color:"#fff",fontStyle:"italic"}}>V</div>}
      </div>

      {/* Client */}
      {!collapsed&&(
        <div style={{margin:"0 12px 12px",padding:"10px 12px",background:"rgba(255,255,255,.06)",borderRadius:10,border:"1px solid rgba(255,255,255,.07)"}}>
          <div style={{fontSize:9,color:"rgba(255,255,255,.28)",textTransform:"uppercase",letterSpacing:".1em",marginBottom:3}}>Viewing as</div>
          <div style={{fontSize:13,fontWeight:600,color:"#fff"}}>SBI</div>
          <div style={{fontSize:10.5,color:"rgba(255,255,255,.32)"}}>State Bank of India</div>
        </div>
      )}

      {/* Token mini indicator */}
      {!collapsed&&(
        <div onClick={()=>onNav("AI Usage")} style={{margin:"0 12px 12px",padding:"10px 12px",background:"rgba(158,149,211,.08)",borderRadius:10,border:"1px solid rgba(158,149,211,.14)",cursor:"pointer",transition:"background .15s"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:7}}>
            <div style={{display:"flex",alignItems:"center",gap:5}}>
              <Sparkles size={10} color={T.lavLight}/>
              <span style={{fontSize:10,color:T.lavLight,fontWeight:500,letterSpacing:".02em"}}>Token Quota</span>
            </div>
            <span className="mono" style={{fontSize:10,color:"rgba(255,255,255,.3)"}}>{usedPct}%</span>
          </div>
          <div style={{height:3,borderRadius:100,background:"rgba(255,255,255,.08)",overflow:"hidden"}}>
            <div style={{width:`${usedPct}%`,height:"100%",borderRadius:100,background:`linear-gradient(90deg,${T.lavMid},${T.lavLight})`}}/>
          </div>
          <div style={{fontSize:9,color:"rgba(255,255,255,.24)",marginTop:4}}>4.82M / 6.0M tokens</div>
        </div>
      )}

      {/* Nav */}
      <div style={{flex:1,overflowY:"auto",padding:"0 8px"}}>
        {groups.map(g=>{
          const items = NAV.filter(n=>n.g===g);
          return (
            <div key={g} style={{marginBottom:16}}>
              {!collapsed&&<div style={{fontSize:9,fontWeight:700,color:"rgba(255,255,255,.2)",textTransform:"uppercase",letterSpacing:".12em",padding:"0 4px",marginBottom:4}}>{g}</div>}
              {items.map(n=>{
                const NI = n.icon;
                const isAI = n.l==="AI Usage";
                return (
                  <div key={n.l} className={`nav-item${active===n.l?" active":""}`} onClick={()=>onNav(n.l)} style={{justifyContent:collapsed?"center":"flex-start"}} title={collapsed?n.l:undefined}>
                    <span style={{width:16,height:16,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                      {isAI?<Sparkles size={14} color={active===n.l?T.lavLight:"rgba(158,149,211,.55)"}/>:<NI size={14}/>}
                    </span>
                    {!collapsed&&<span style={{color:isAI&&active!==n.l?"rgba(158,149,211,.65)":undefined}}>{n.l}</span>}
                    {isAI&&!collapsed&&(
                      <div style={{marginLeft:"auto",width:5,height:5,borderRadius:"50%",background:T.lavLight,flexShrink:0}} className="dot-live"/>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Bottom */}
      <div style={{padding:"10px 8px",borderTop:"1px solid rgba(255,255,255,.05)"}}>
        <div className="nav-item" onClick={()=>setCollapsed(!collapsed)} style={{justifyContent:collapsed?"center":"flex-start"}}>
          <span style={{width:16,height:16,display:"flex",alignItems:"center",justifyContent:"center"}}>
            {collapsed?<ChevronRight size={14}/>:<ChevronLeft size={14}/>}
          </span>
          {!collapsed&&<span>Collapse</span>}
        </div>
        {!collapsed&&(
          <div style={{marginTop:10,padding:"11px 12px",background:"rgba(255,255,255,.04)",borderRadius:10}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:28,height:28,borderRadius:"50%",background:"rgba(255,255,255,.1)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <span style={{fontSize:11,fontWeight:600,color:"#fff"}}>RN</span>
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:12,fontWeight:600,color:"#fff",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>Rajesh Nair</div>
                <div style={{fontSize:10.5,color:"rgba(255,255,255,.3)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>Integration Lead</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────── TOPBAR ────────────────────────────────────────────── */
const Topbar = ({page,onNav}) => {
  const usedM = (CLIENT.tokensUsed/1_000_000).toFixed(2);
  const totalM = (CLIENT.tokenBudget/1_000_000).toFixed(1);
  const pct = Math.round((CLIENT.tokensUsed/CLIENT.tokenBudget)*100);
  return (
    <div style={{height:52,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 28px",background:T.card,borderBottom:`1px solid ${T.border}`,position:"sticky",top:0,zIndex:10,flexShrink:0}}>
      <div style={{fontSize:13,color:T.textSec}}>
        <span style={{color:T.textMut}}>SBI · </span>
        <span style={{fontWeight:500,color:T.text}}>{page}</span>
      </div>

      {/* AI pill */}
      <div onClick={()=>onNav("AI Usage")} style={{display:"flex",alignItems:"center",gap:9,padding:"5px 13px",borderRadius:100,background:T.lavPale,border:`1px solid rgba(91,79,140,.11)`,cursor:"pointer",transition:"all .15s"}}>
        <Sparkles size={12} color={T.lav}/>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <span className="mono" style={{fontSize:11.5,fontWeight:500,color:T.lav}}>{usedM}M</span>
          <div style={{width:44,height:4,borderRadius:100,background:"rgba(91,79,140,.1)",overflow:"hidden"}}>
            <div style={{width:`${pct}%`,height:"100%",borderRadius:100,background:`linear-gradient(90deg,${T.lavMid},${T.lavLight})`}}/>
          </div>
          <span style={{fontSize:11,color:T.textMut}}>/ {totalM}M</span>
        </div>
        <ChevronRight size={10} color={T.lav}/>
      </div>

      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <button className="btn btn-g" style={{padding:"6px 10px",fontSize:12}}><RefreshCw size={13}/> Refresh</button>
        <div style={{position:"relative"}}>
          <button className="btn btn-g" style={{padding:"6px 10px"}}><Bell size={15}/></button>
          <div style={{position:"absolute",top:5,right:7,width:6,height:6,borderRadius:"50%",background:T.amberLight,border:`2px solid ${T.card}`}} className="dot-live"/>
        </div>
        <div style={{fontSize:11,color:T.textMut,paddingLeft:10,borderLeft:`1px solid ${T.border}`}}>Updated 10:30 AM</div>
      </div>
    </div>
  );
};

/* ─────────────────────── ROOT ──────────────────────────────────────────────── */
export default function App() {
  const [page,setPage] = useState("Overview");
  const [collapsed,setCollapsed] = useState(false);
  const [drawerDec,setDrawerDec] = useState(null);

  const renderPage = () => {
    switch(page) {
      case "Overview":     return <Overview onNav={setPage}/>;
      case "Decisions":    return <DecisionsPage onOpenDecision={setDrawerDec}/>;
      case "Consistency":  return <ConsistencyPage/>;
      case "Explanations": return <ExplanationsPage/>;
      case "Signals":      return <SignalsPage/>;
      case "Changes":      return <ChangesPage/>;
      case "AI Usage":     return <AIUsagePage/>;
      case "Reports":      return <ReportsPage/>;
      case "Settings":     return <SettingsPage/>;
      default:
        return (
          <div className="sUp" style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:400,gap:12}}>
            <Layers size={32} color={T.textMut}/>
            <div className="serif" style={{fontSize:20,color:T.text,fontStyle:"italic"}}>{page}</div>
            <div style={{fontSize:13,color:T.textSec}}>Coming soon.</div>
          </div>
        );
    }
  };

  return (
    <>
      <style>{STYLE}</style>
      <div style={{display:"flex",minHeight:"100vh",background:T.bg}}>
        <Sidebar active={page} onNav={setPage} collapsed={collapsed} setCollapsed={setCollapsed}/>
        <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0,overflow:"auto"}}>
          <Topbar page={page} onNav={setPage}/>
          <div style={{padding:"28px 32px",flex:1}}>
            {renderPage()}
          </div>
          <div style={{padding:"14px 32px",display:"flex",alignItems:"center",gap:6,borderTop:`1px solid ${T.border}`,background:T.card}}>
            <Shield size={11} color={T.textMut}/>
            <span style={{fontSize:11,color:T.textMut}}>Powered by Vynqe via Neocred · Enterprise AI Decision Intelligence</span>
          </div>
        </div>
      </div>
      {drawerDec&&<DecisionDrawer dec={drawerDec} onClose={()=>setDrawerDec(null)}/>}
    </>
  );
}