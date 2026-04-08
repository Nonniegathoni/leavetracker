<<<<<<< HEAD
import { useState, useEffect, useCallback, useRef } from "react";

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_COMPANIES = [
  { id:"co_savanna",  name:"Savanna Tech Ltd",     industry:"Technology",   since:"2024-01" },
  { id:"co_rift",     name:"Rift Valley Foods",     industry:"FMCG",         since:"2024-03" },
  { id:"co_nairobi",  name:"Nairobi Builders Co.",  industry:"Construction", since:"2025-01" },
];
const SEED_EMPLOYEES = [
  { id:"emp_001", name:"Alice Mwangi",  companyId:"co_savanna", role:"employee" },
  { id:"emp_002", name:"Brian Otieno",  companyId:"co_savanna", role:"employee" },
  { id:"emp_003", name:"Carol Njeri",   companyId:"co_rift",    role:"employee" },
  { id:"emp_004", name:"David Kamau",   companyId:"co_rift",    role:"employee" },
  { id:"emp_005", name:"Eve Wanjiku",   companyId:"co_nairobi", role:"employee" },
  { id:"emp_006", name:"Felix Omondi",  companyId:"co_nairobi", role:"employee" },
  { id:"hr_001",  name:"Grace Achieng", companyId:"co_savanna", role:"hr" },
  { id:"hr_002",  name:"Hassan Mwenda", companyId:"co_rift",    role:"hr" },
  { id:"hr_003",  name:"Irene Wafula",  companyId:"co_nairobi", role:"hr" },
];
const SEED_RECORDS = [
  { id:"LV-AA1", employee:"Alice Mwangi",  companyId:"co_savanna", type:"Annual Leave",   start:"2026-03-15", end:"2026-03-19", days:5, reason:"Family vacation",  status:"approved",  submitted:"2026-03-01" },
  { id:"LV-BB2", employee:"Brian Otieno",  companyId:"co_savanna", type:"Sick Leave",     start:"2026-03-10", end:"2026-03-11", days:2, reason:"Flu and fever",     status:"pending",   submitted:"2026-03-09" },
  { id:"LV-CC3", employee:"Carol Njeri",   companyId:"co_rift",    type:"Personal Leave", start:"2026-03-20", end:"2026-03-20", days:1, reason:"Bank appointment",  status:"rejected",  submitted:"2026-03-05" },
  { id:"LV-DD4", employee:"David Kamau",   companyId:"co_rift",    type:"Study Leave",    start:"2026-04-01", end:"2026-04-03", days:3, reason:"Professional exam", status:"pending",   submitted:"2026-03-08" },
  { id:"LV-EE5", employee:"Eve Wanjiku",   companyId:"co_nairobi", type:"Annual Leave",   start:"2026-04-10", end:"2026-04-14", days:5, reason:"Holiday travel",    status:"approved",  submitted:"2026-03-07" },
  { id:"LV-FF6", employee:"Felix Omondi",  companyId:"co_nairobi", type:"Sick Leave",     start:"2026-03-22", end:"2026-03-22", days:1, reason:"Doctor visit",      status:"cancelled", submitted:"2026-03-20" },
];

const LEAVE_TYPES = ["Annual Leave","Sick Leave","Personal Leave","Maternity / Paternity","Unpaid Leave","Study Leave","Compassionate Leave"];

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS = {
  pending:   { label:"Pending",   pulse:true,
    light:{ bg:"#FFF8E6", color:"#7A5000", dot:"#F0C38E", border:"#F0C38E", rowTint:"rgba(240,195,142,0.07)" },
    dark: { bg:"rgba(240,195,142,0.13)", color:"#F0C38E", dot:"#F0C38E", border:"rgba(240,195,142,0.5)", rowTint:"rgba(240,195,142,0.05)" } },
  approved:  { label:"Approved",  pulse:false,
    light:{ bg:"#ECEEFF", color:"#2A2060", dot:"#48426D", border:"#9890D0", rowTint:"rgba(72,66,109,0.04)" },
    dark: { bg:"rgba(72,66,109,0.35)", color:"#C4BAD8", dot:"#B8B0E8", border:"rgba(184,176,232,0.4)", rowTint:"rgba(72,66,109,0.1)" } },
  rejected:  { label:"Rejected",  pulse:false,
    light:{ bg:"#FFF0EE", color:"#8B2E24", dot:"#E87070", border:"#F1AA9B", rowTint:"rgba(241,170,155,0.06)" },
    dark: { bg:"rgba(241,170,155,0.13)", color:"#F1AA9B", dot:"#F1AA9B", border:"rgba(241,170,155,0.4)", rowTint:"rgba(241,170,155,0.05)" } },
  cancelled: { label:"Cancelled", pulse:false,
    light:{ bg:"#F2F2F2", color:"#777", dot:"#AAA", border:"#CCC", rowTint:"rgba(0,0,0,0.01)" },
    dark: { bg:"rgba(255,255,255,0.07)", color:"#777", dot:"#555", border:"rgba(255,255,255,0.15)", rowTint:"rgba(255,255,255,0.02)" } },
};

// ─── Palette tokens ───────────────────────────────────────────────────────────
const tk = (dark) => dark ? {
  bg:"#181428", surface:"#231E3A", surface2:"#2C2648", border:"#3D3660",
  purpleDk:"#312C51", purple:"#48426D", gold:"#F0C38E", blush:"#F1AA9B",
  text:"#F0EBF8", textMid:"#C4BAD8", textSoft:"#7A6FA0",
  hdrBg:"#1E1A2E", inputBg:"#2C2648", glow:"rgba(240,195,142,0.12)",
} : {
  bg:"#F2EFF9", surface:"#FFFFFF", surface2:"#F8F5FF", border:"#E2D8F0",
  purpleDk:"#312C51", purple:"#48426D", gold:"#C8881A", blush:"#D87860",
  text:"#1A1428", textMid:"#48426D", textSoft:"#8A7FA8",
  hdrBg:"#312C51", inputBg:"#F8F5FF", glow:"rgba(240,195,142,0.08)",
};

// ─── Utils ────────────────────────────────────────────────────────────────────
const genId     = (p="LV-") => p + Math.random().toString(36).substring(2,8).toUpperCase();
const fmt       = (d) => { if (!d) return "—"; const [y,m,day]=d.split("-"); return `${day}/${m}/${y}`; };
const dBetween  = (s,e) => { if (!s||!e) return 0; return Math.max(1,Math.round((new Date(e)-new Date(s))/86400000)+1); };
const todayStr  = () => new Date().toISOString().split("T")[0];
const initials  = (n) => n.split(" ").map(w=>w[0]).join("").substring(0,2).toUpperCase();
const counts    = (arr) => ({ all:arr.length, pending:arr.filter(r=>r.status==="pending").length, approved:arr.filter(r=>r.status==="approved").length, rejected:arr.filter(r=>r.status==="rejected").length });

// ═════════════════════════════════════════════════════════════════════════════
export default function App() {
  // Theme
  const [themeMode, setThemeMode] = useState("light");
  const [sysDark,   setSysDark]   = useState(false);
  const [flowing,   setFlowing]   = useState(false);
  // Auth
  const [screen,    setScreen]    = useState("login");
  const [role,      setRole]      = useState(null);
  const [userName,  setUserName]  = useState("");
  const [userCoId,  setUserCoId]  = useState(null);
  // Data
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [records,   setRecords]   = useState([]);
  // Login
  const [lRole, setLRole] = useState(null);
  const [lCoId, setLCoId] = useState("");
  const [lName, setLName] = useState("");
  const [lErr,  setLErr]  = useState("");
  // Nav
  const [tab,       setTab]       = useState("dashboard");
  const [viewCoId,  setViewCoId]  = useState("all");
  const [filter,    setFilter]    = useState("all");
  const [search,    setSearch]    = useState("");
  const [closeArmed,setCloseArmed]= useState(false);
  // Forms
  const [leaveForm, setLeaveForm] = useState({ type:LEAVE_TYPES[0], start:"", end:"", reason:"", empName:"", coId:"" });
  const [leaveErr,  setLeaveErr]  = useState({});
  const [empForm,   setEmpForm]   = useState({ name:"", role:"employee" });
  const [empErr,    setEmpErr]    = useState({});
  const [coForm,    setCoForm]    = useState({ name:"", industry:"" });
  const [coErr,     setCoErr]     = useState({});
  const [toast,     setToast]     = useState(null);
  const [addEmpOpen,setAddEmpOpen]= useState(false);
  const [addCoOpen, setAddCoOpen] = useState(false);

  const toastRef = useRef(null);
  const flowRef  = useRef(null);
  const closeRef = useRef(null);

  const isDark = themeMode==="system" ? sysDark : themeMode==="dark";
  const t = tk(isDark);

  // ── Boot ──
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSysDark(mq.matches);
    mq.addEventListener("change", e => setSysDark(e.matches));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [c,e,r] = await Promise.allSettled([
          window.storage.get("pl4_companies"),
          window.storage.get("pl4_employees"),
          window.storage.get("pl4_records"),
        ]);
        setCompanies(c.status==="fulfilled"&&c.value ? JSON.parse(c.value.value) : SEED_COMPANIES);
        setEmployees(e.status==="fulfilled"&&e.value ? JSON.parse(e.value.value) : SEED_EMPLOYEES);
        setRecords  (r.status==="fulfilled"&&r.value ? JSON.parse(r.value.value) : SEED_RECORDS);
      } catch { setCompanies(SEED_COMPANIES); setEmployees(SEED_EMPLOYEES); setRecords(SEED_RECORDS); }
    })();
  }, []);

  const persist = useCallback(async (co, em, re) => {
    try {
      const tasks = [];
      if (co) tasks.push(window.storage.set("pl4_companies", JSON.stringify(co)));
      if (em) tasks.push(window.storage.set("pl4_employees", JSON.stringify(em)));
      if (re) tasks.push(window.storage.set("pl4_records",   JSON.stringify(re)));
      await Promise.all(tasks);
    } catch {}
  }, []);

  // ── Waterfall ──
  const triggerFlow = () => {
    setFlowing(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setFlowing(true)));
    if (flowRef.current) clearTimeout(flowRef.current);
    flowRef.current = setTimeout(() => setFlowing(false), 1600);
  };
  const wf = (i=0) => flowing ? { animation:`wfDrop 0.55s cubic-bezier(0.23,1,0.32,1) ${i*80}ms both` } : {};

  const showToast = (msg, type="ok") => {
    if (toastRef.current) clearTimeout(toastRef.current);
    setToast({ msg, type });
    toastRef.current = setTimeout(() => setToast(null), 3200);
  };

  // ── Login ──
  const handleLogin = () => {
    if (!lRole)                            { setLErr("Choose a role"); return; }
    if (lRole!=="pealar" && !lCoId)        { setLErr("Select your company"); return; }
    if (!lName.trim())                     { setLErr("Enter your name"); return; }
    setRole(lRole); setUserName(lName.trim()); setUserCoId(lCoId||null);
    setTab(lRole==="employee" ? "request" : lRole==="pealar" ? "dashboard" : "dashboard");
    setScreen("app"); setLErr(""); triggerFlow();
  };

  // ── Close-tab logout ──
  const handleClose = () => {
    if (!closeArmed) {
      setCloseArmed(true);
      if (closeRef.current) clearTimeout(closeRef.current);
      closeRef.current = setTimeout(() => setCloseArmed(false), 2800);
    } else {
      setCloseArmed(false); setScreen("login"); setRole(null);
      setLRole(null); setLCoId(""); setLName(""); triggerFlow();
    }
  };

  // ── Add Company ──
  const handleAddCompany = async () => {
    const e = {};
    if (!coForm.name.trim()) e.name = "Required";
    if (!coForm.industry.trim()) e.industry = "Required";
    setCoErr(e); if (Object.keys(e).length) return;
    const nc = { id:genId("co_"), name:coForm.name.trim(), industry:coForm.industry.trim(), since:todayStr().slice(0,7) };
    const updated = [...companies, nc];
    setCompanies(updated); await persist(updated, null, null);
    setCoForm({ name:"", industry:"" }); setAddCoOpen(false);
    showToast(`${nc.name} added as a client!`);
  };

  // ── Add Employee ──
  const handleAddEmployee = async () => {
    const e = {};
    if (!empForm.name.trim()) e.name = "Required";
    setEmpErr(e); if (Object.keys(e).length) return;
    const ne = { id:genId("emp_"), name:empForm.name.trim(), companyId:userCoId, role:empForm.role };
    const updated = [...employees, ne];
    setEmployees(updated); await persist(null, updated, null);
    setEmpForm({ name:"", role:"employee" }); setAddEmpOpen(false);
    showToast(`${ne.name} added to your team!`);
  };

  // ── Remove Employee ──
  const handleRemoveEmployee = async (id) => {
    const updated = employees.filter(e => e.id!==id);
    setEmployees(updated); await persist(null, updated, null);
    showToast("Employee removed.");
  };

  // ── Submit Leave ──
  const handleLeaveSubmit = async () => {
    const e = {};
    if (!leaveForm.start)  e.start = "Required";
    if (!leaveForm.end)    e.end   = "Required";
    if (leaveForm.start && leaveForm.end && leaveForm.end < leaveForm.start) e.end = "End must be after start";
    if (!leaveForm.reason.trim()) e.reason = "Required";
    setLeaveErr(e); if (Object.keys(e).length) return;

    const empName = (role!=="employee" && leaveForm.empName.trim()) ? leaveForm.empName.trim() : userName;
    const coId    = role==="pealar" ? leaveForm.coId : userCoId;
    const rec = {
      id:genId("LV-"), employee:empName, companyId:coId,
      type:leaveForm.type, start:leaveForm.start, end:leaveForm.end,
      days:dBetween(leaveForm.start,leaveForm.end), reason:leaveForm.reason.trim(),
      status:"pending", submitted:todayStr(),
    };
    const updated = [rec, ...records];
    setRecords(updated); await persist(null, null, updated);
    setLeaveForm({ type:LEAVE_TYPES[0], start:"", end:"", reason:"", empName:"", coId:"" }); setLeaveErr({});
    showToast("Leave request submitted!"); setTab(role==="employee"?"my":"dashboard");
  };

  // ── Update Status ──
  const updateStatus = async (id, status) => {
    const updated = records.map(r => r.id===id ? {...r,status} : r);
    setRecords(updated); await persist(null, null, updated);
    showToast({ approved:"Request approved ✓", rejected:"Request rejected", cancelled:"Request cancelled" }[status]||"Updated",
      status==="approved"?"ok":"err");
  };

  // ── Export CSV ──
  const exportCSV = (rows) => {
    const csv = ["ID,Employee,Company,Type,Start,End,Days,Reason,Status,Submitted",
      ...rows.map(r=>[r.id,r.employee,companies.find(c=>c.id===r.companyId)?.name||"",r.type,fmt(r.start),fmt(r.end),r.days,`"${r.reason}"`,r.status,fmt(r.submitted)].join(","))
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    a.download = `pealar-leave-${todayStr()}.csv`; a.click();
    showToast("CSV exported!");
  };

  // ── Derived ──
  const myRecords    = records.filter(r => r.employee===userName && r.companyId===userCoId);
  const coRecs       = (cid) => records.filter(r => r.companyId===cid);
  const coEmps       = (cid) => employees.filter(e => e.companyId===cid);
  const adminBase    = viewCoId==="all" ? records : records.filter(r=>r.companyId===viewCoId);
  const filtered     = (base) => base.filter(r =>
    (filter==="all"||r.status===filter) &&
    (!search || r.employee.toLowerCase().includes(search.toLowerCase()) || r.type.toLowerCase().includes(search.toLowerCase())));

  const isPealar = role==="pealar";
  const isHR     = role==="hr";
  const isEmp    = role==="employee";
  const currentCo = companies.find(c=>c.id===userCoId);

  // ─── CSS ──────────────────────────────────────────────────────────────────
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    body{background:${t.bg};}
    .app{min-height:100vh;background:${t.bg};color:${t.text};font-family:'DM Sans',sans-serif;transition:background 0.45s,color 0.35s;}

    @keyframes wfDrop{0%{opacity:0;transform:translateY(-20px) scaleY(0.94);filter:blur(4px);}55%{opacity:1;filter:blur(0);}100%{opacity:1;transform:none;filter:blur(0);}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
    @keyframes slideUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
    @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.4;}}
    @keyframes armPulse{0%{transform:scale(1);}40%{transform:scale(1.28);}70%{transform:scale(0.94);}100%{transform:scale(1);}}

    .fade-in{animation:fadeUp 0.28s ease both;}

    .inp{width:100%;padding:10px 14px;border:1.5px solid ${t.border};border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;background:${t.inputBg};color:${t.text};outline:none;transition:border-color 0.2s,background 0.4s,box-shadow 0.2s;}
    .inp:focus{border-color:${isDark?"#F0C38E":"#48426D"};box-shadow:0 0 0 3px ${t.glow};}
    .inp-err{border-color:#F1AA9B!important;}
    .err-txt{font-size:11px;color:#F1AA9B;margin-top:4px;}
    select.inp{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%23F0C38E' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:34px;}
    option{background:${t.surface};color:${t.text};}
    .lbl{font-size:11px;font-weight:700;color:${t.textSoft};letter-spacing:0.07em;text-transform:uppercase;margin-bottom:6px;display:block;}

    .btn{cursor:pointer;border:none;border-radius:9px;font-family:'DM Sans',sans-serif;font-weight:600;transition:all 0.18s;}
    .btn:active{transform:scale(0.97);}
    .btn-primary{background:linear-gradient(135deg,#48426D,#312C51);color:#F0C38E;padding:11px 22px;font-size:14px;box-shadow:0 4px 16px rgba(49,44,81,0.3);}
    .btn-primary:hover{box-shadow:0 6px 24px rgba(49,44,81,0.45);transform:translateY(-1px);}
    .btn-gold{background:linear-gradient(135deg,#F0C38E,#D4903A);color:#1A1428;padding:9px 18px;font-size:13px;font-weight:700;box-shadow:0 3px 12px rgba(240,195,142,0.25);}
    .btn-gold:hover{box-shadow:0 5px 18px rgba(240,195,142,0.38);transform:translateY(-1px);}
    .btn-ghost{background:transparent;color:${t.textSoft};border:1.5px solid ${t.border};padding:8px 15px;font-size:12px;}
    .btn-ghost:hover{border-color:${isDark?"#F0C38E":"#48426D"};color:${isDark?"#F0C38E":"#48426D"};}
    .btn-danger{background:rgba(241,170,155,0.12);color:${isDark?"#F1AA9B":"#9B3020"};border:1px solid rgba(241,170,155,0.28);padding:5px 10px;font-size:11px;border-radius:7px;}
    .btn-danger:hover{background:rgba(241,170,155,0.24);}
    .btn-sm{padding:5px 11px;font-size:12px;border-radius:7px;}
    .btn-approve{background:${isDark?"rgba(72,66,109,0.35)":"#ECEEFF"};color:${isDark?"#C4BAD8":"#2A2060"};border:1px solid ${isDark?"rgba(72,66,109,0.6)":"#C0B8E8"};}
    .btn-approve:hover{background:${isDark?"rgba(72,66,109,0.55)":"#DDD8F4"};}
    .btn-reject{background:${isDark?"rgba(241,170,155,0.12)":"#FFF0EE"};color:${isDark?"#F1AA9B":"#8B2E24"};border:1px solid ${isDark?"rgba(241,170,155,0.28)":"#F1C0B8"};}
    .btn-reject:hover{background:${isDark?"rgba(241,170,155,0.22)":"#FFE0DA"};}

    .card{background:${t.surface};border:1px solid ${t.border};border-radius:14px;transition:background 0.45s,border-color 0.35s;}
    .card-hover{transition:all 0.22s!important;}
    .card-hover:hover{transform:translateY(-2px);box-shadow:0 8px 28px ${t.glow};border-color:${isDark?"rgba(240,195,142,0.35)":"#9890D0"};}

    .nav-tab{cursor:pointer;background:none;border:none;padding:10px 15px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:rgba(240,195,142,0.45);border-bottom:2.5px solid transparent;transition:all 0.18s;white-space:nowrap;}
    .nav-tab.act{color:#F0C38E;border-bottom-color:#F0C38E;font-weight:700;}
    .nav-tab:hover:not(.act){color:rgba(240,195,142,0.8);}

    .pill{cursor:pointer;background:none;border:1.5px solid ${t.border};border-radius:20px;padding:4px 12px;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;color:${t.textSoft};transition:all 0.16s;}
    .pill.act{background:linear-gradient(135deg,#48426D,#312C51);color:#F0C38E;border-color:transparent;}
    .pill:hover:not(.act){border-color:${isDark?"#F0C38E":"#48426D"};color:${isDark?"#F0C38E":"#48426D"};}

    .co-pill{cursor:pointer;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:600;border:1.5px solid ${t.border};color:${t.textSoft};transition:all 0.16s;background:none;white-space:nowrap;}
    .co-pill.act{background:#312C51;color:#F0C38E;border-color:#312C51;}
    .co-pill:hover:not(.act){border-color:${isDark?"#F0C38E":"#48426D"};color:${isDark?"#F0C38E":"#48426D"};}

    table{width:100%;border-collapse:collapse;}
    th{padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:${t.textSoft};letter-spacing:0.09em;text-transform:uppercase;background:${t.surface2};border-bottom:2px solid ${t.border};white-space:nowrap;transition:background 0.4s;}
    td{padding:12px 14px;font-size:13px;color:${t.textMid};border-bottom:1px solid ${t.border};transition:background 0.12s,color 0.4s;}
    tr:hover td{background:${t.surface2};}

    .close-tab-btn{cursor:pointer;border:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.07);color:rgba(240,195,142,0.38);font-size:14px;font-weight:700;transition:all 0.2s;position:relative;flex-shrink:0;}
    .close-tab-btn:hover{background:rgba(220,50,50,0.22);color:#FF8080;transform:scale(1.14);}
    .close-tab-btn.armed{background:rgba(220,50,50,0.28);color:#FF6B6B;animation:armPulse 0.55s ease;box-shadow:0 0 0 3px rgba(220,50,50,0.18);}
    .close-tab-btn.armed:hover{background:rgba(220,50,50,0.52);color:#fff;transform:scale(1.17);}
    .close-tooltip{position:absolute;top:calc(100% + 10px);right:0;background:#1E0C0C;color:#FF9090;border:1px solid rgba(220,50,50,0.4);padding:6px 11px;border-radius:8px;font-size:11px;font-weight:600;white-space:nowrap;pointer-events:none;animation:fadeUp 0.18s ease both;box-shadow:0 4px 14px rgba(0,0,0,0.4);z-index:999;}
    .close-tooltip::before{content:'';position:absolute;top:-5px;right:10px;width:8px;height:8px;background:#1E0C0C;border-left:1px solid rgba(220,50,50,0.4);border-top:1px solid rgba(220,50,50,0.4);transform:rotate(45deg);}
    .divider-v{width:1px;height:26px;background:rgba(255,255,255,0.1);flex-shrink:0;}

    .theme-btn{cursor:pointer;border:none;padding:5px 10px;border-radius:7px;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:600;transition:all 0.16s;background:transparent;color:rgba(240,195,142,0.45);}
    .theme-btn.act{background:rgba(240,195,142,0.14);color:#F0C38E;}
    .theme-btn:hover:not(.act){color:rgba(240,195,142,0.8);}

    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(4px);animation:fadeUp 0.2s ease both;}
    .modal{background:${t.surface};border:1px solid ${t.border};border-radius:18px;padding:30px;width:100%;max-width:440px;box-shadow:0 24px 64px rgba(0,0,0,0.4);animation:fadeUp 0.25s ease both;}

    .badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;letter-spacing:0.04em;}
    .dot-pulse{width:6px;height:6px;border-radius:50%;display:inline-block;animation:pulse 1.5s ease-in-out infinite;}
    .dot-solid{width:6px;height:6px;border-radius:50%;display:inline-block;}
    .avatar{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;font-family:'Syne',sans-serif;flex-shrink:0;}
    .section-title{font-family:'Syne',sans-serif;font-size:22px;font-weight:800;color:${isDark?"#F0C38E":"#312C51"};letter-spacing:-0.01em;margin-bottom:4px;}
    .section-sub{font-size:13px;color:${t.textSoft};}
    ::-webkit-scrollbar{width:5px;height:5px;}
    ::-webkit-scrollbar-track{background:${t.surface2};}
    ::-webkit-scrollbar-thumb{background:${t.border};border-radius:3px;}
    .toast-wrap{position:fixed;bottom:24px;right:24px;z-index:9999;animation:slideUp 0.3s cubic-bezier(0.23,1,0.32,1) both;}
    .orb{position:fixed;border-radius:50%;pointer-events:none;transition:all 0.6s;}
  `;

  // ── Sub-components ──────────────────────────────────────────────────────────
  const Badge = ({ status }) => {
    const s = STATUS[status]||STATUS.pending;
    const c = isDark ? s.dark : s.light;
    return (
      <span className="badge" style={{ background:c.bg, color:c.color, border:`1px solid ${c.border}` }}>
        {s.pulse ? <span className="dot-pulse" style={{ background:c.dot }}/> : <span className="dot-solid" style={{ background:c.dot }}/>}
        {s.label}
      </span>
    );
  };

  const ThemeSwitcher = () => (
    <div style={{ display:"flex",gap:2,background:"rgba(0,0,0,0.14)",borderRadius:8,padding:3 }}>
      {[["light","☀️"],["system","⚙️"],["dark","🌙"]].map(([m,ic]) => (
        <button key={m} className={`theme-btn ${themeMode===m?"act":""}`} onClick={()=>{ setThemeMode(m); triggerFlow(); }}>
          {ic} {m.charAt(0).toUpperCase()+m.slice(1)}
        </button>
      ))}
    </div>
  );

  const StatsRow = ({ base, idx=0 }) => {
    const c = counts(base);
    return (
      <div style={{ display:"flex",gap:14,marginBottom:22,flexWrap:"wrap" }}>
        {[{l:"Total",v:c.all,ac:t.purple,ic:"📁"},{l:"Pending",v:c.pending,ac:"#B87A00",ic:"⏳"},{l:"Approved",v:c.approved,ac:isDark?"#B8B0E8":"#2A2060",ic:"✅"},{l:"Rejected",v:c.rejected,ac:"#B05050",ic:"❌"}].map((s,i)=>(
          <div key={s.l} className="card" style={{ flex:1,minWidth:120,padding:"16px 18px",...wf(idx+i) }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
              <div>
                <div style={{ fontFamily:"'Syne',sans-serif",fontSize:30,fontWeight:800,color:s.ac,lineHeight:1 }}>{s.v}</div>
                <div style={{ fontSize:10,fontWeight:700,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.08em",marginTop:3 }}>{s.l}</div>
              </div>
              <span style={{ fontSize:18 }}>{s.ic}</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const RecordsTable = ({ rows, showCompany=false, canAct=false, canCancel=false }) => {
    const visible = filtered(rows);
    return (
      <div className="card" style={{ overflow:"hidden" }}>
        <div style={{ padding:"14px 18px",borderBottom:`1px solid ${t.border}`,display:"flex",gap:10,alignItems:"center",flexWrap:"wrap" }}>
          <input className="inp" placeholder="Search name or leave type…" value={search} onChange={e=>setSearch(e.target.value)} style={{ maxWidth:230 }}/>
          <div style={{ display:"flex",gap:7,flex:1,flexWrap:"wrap" }}>
            {["all","pending","approved","rejected","cancelled"].map(f=>(
              <button key={f} className={`pill ${filter===f?"act":""}`} onClick={()=>setFilter(f)}>
                {f.charAt(0).toUpperCase()+f.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn btn-gold" onClick={()=>exportCSV(visible)} style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,padding:"8px 14px" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export
          </button>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table>
            <thead>
              <tr>
                {["ID", showCompany?"Company":null, "Employee","Type","Dates","Days","Status","Submitted",(canAct||canCancel)?"Actions":null]
                  .filter(Boolean).map(h=><th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {visible.length===0
                ? <tr><td colSpan={9} style={{ textAlign:"center",padding:"44px",color:t.textSoft }}>No records found</td></tr>
                : visible.map((r,i) => {
                    const s = STATUS[r.status]||STATUS.pending;
                    const sc = isDark ? s.dark : s.light;
                    return (
                      <tr key={r.id} style={{ borderLeft:`3px solid ${sc.border}`,...wf(4+i) }}>
                        <td style={{ fontFamily:"monospace",fontSize:10,color:t.textSoft }}>{r.id}</td>
                        {showCompany && <td style={{ fontWeight:600,color:isDark?"#F0C38E":t.purple,fontSize:12 }}>{companies.find(c=>c.id===r.companyId)?.name||"—"}</td>}
                        <td style={{ fontWeight:700,color:t.text }}>{r.employee}</td>
                        <td style={{ fontSize:12 }}>{r.type}</td>
                        <td style={{ whiteSpace:"nowrap",fontSize:12 }}>{fmt(r.start)}{r.start!==r.end?` – ${fmt(r.end)}`:""}</td>
                        <td style={{ textAlign:"center",fontWeight:700,color:isDark?"#F0C38E":t.purple }}>{r.days}</td>
                        <td><Badge status={r.status}/></td>
                        <td style={{ whiteSpace:"nowrap",fontSize:11,color:t.textSoft }}>{fmt(r.submitted)}</td>
                        {(canAct||canCancel) && (
                          <td>
                            {canAct && r.status==="pending" && (
                              <div style={{ display:"flex",gap:5 }}>
                                <button className="btn btn-sm btn-approve" onClick={()=>updateStatus(r.id,"approved")}>Approve</button>
                                <button className="btn btn-sm btn-reject"  onClick={()=>updateStatus(r.id,"rejected")}>Reject</button>
                              </div>
                            )}
                            {canCancel && r.status==="pending" && (
                              <button className="btn btn-danger" onClick={()=>updateStatus(r.id,"cancelled")}>Cancel</button>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })
              }
            </tbody>
          </table>
        </div>
        {visible.length>0 && (
          <div style={{ padding:"9px 18px",borderTop:`1px solid ${t.border}`,fontSize:11,color:t.textSoft }}>
            Showing {visible.length} of {rows.length} records
          </div>
        )}
      </div>
    );
  };

  // ─── LOGIN ─────────────────────────────────────────────────────────────────
  if (screen==="login") return (
    <div className="app" style={{ display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh",padding:20,overflow:"hidden",position:"relative" }}>
      <style>{css}</style>
      <div className="orb" style={{ width:480,height:480,top:"-20%",right:"-10%",background:`radial-gradient(circle,${isDark?"rgba(72,66,109,0.45)":"rgba(72,66,109,0.06)"} 0%,transparent 70%)` }}/>
      <div className="orb" style={{ width:320,height:320,bottom:"-16%",left:"-8%",background:`radial-gradient(circle,${isDark?"rgba(240,195,142,0.14)":"rgba(240,195,142,0.09)"} 0%,transparent 70%)` }}/>

      <div style={{ width:"100%",maxWidth:500,position:"relative",zIndex:1 }}>
        {/* Brand */}
        <div style={{ textAlign:"center",marginBottom:32,...wf(0) }}>
          <div style={{ width:60,height:60,background:"linear-gradient(135deg,#48426D,#312C51)",borderRadius:18,display:"inline-flex",alignItems:"center",justifyContent:"center",marginBottom:14,boxShadow:"0 8px 28px rgba(49,44,81,0.42)" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#F0C38E" strokeWidth="2.2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div style={{ fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:800,letterSpacing:"-0.02em",color:isDark?"#F0EBF8":t.purpleDk }}>Pealar</div>
          <div style={{ fontSize:11,fontWeight:600,color:t.textSoft,marginTop:4,letterSpacing:"0.12em",textTransform:"uppercase" }}>HR Management Platform</div>
        </div>

        <div className="card" style={{ padding:28,...wf(1) }}>
          {/* Role */}
          <div style={{ marginBottom:20 }}>
            <label className="lbl">I am a</label>
            <div style={{ display:"flex",gap:10 }}>
              {[["pealar","🛡️","Pealar Admin","Full platform access"],["hr","👔","Company HR","Manage your team"],["employee","👤","Employee","Submit & track leave"]].map(([r,ic,lbl,sub])=>(
                <div key={r} onClick={()=>{ setLRole(r); setLCoId(""); setLErr(""); }}
                  style={{ flex:1,cursor:"pointer",border:`2px solid ${lRole===r?isDark?"#F0C38E":"#48426D":t.border}`,borderRadius:12,padding:"13px 8px",background:lRole===r?(isDark?"rgba(240,195,142,0.08)":t.surface2):t.surface,transition:"all 0.18s",textAlign:"center" }}>
                  <div style={{ fontSize:20,marginBottom:5 }}>{ic}</div>
                  <div style={{ fontFamily:"'Syne',sans-serif",fontSize:12,fontWeight:700,color:lRole===r?(isDark?"#F0C38E":t.purpleDk):t.text,marginBottom:2 }}>{lbl}</div>
                  <div style={{ fontSize:10,color:t.textSoft,lineHeight:1.4 }}>{sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Company */}
          {lRole && lRole!=="pealar" && (
            <div style={{ marginBottom:16,animation:"fadeUp 0.22s ease both" }}>
              <label className="lbl">Company</label>
              <select className="inp" value={lCoId} onChange={e=>{ setLCoId(e.target.value); setLErr(""); }}>
                <option value="">— Select your company —</option>
                {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}

          {/* Name */}
          {lRole && (
            <div style={{ marginBottom:18,animation:"fadeUp 0.22s ease both" }}>
              <label className="lbl">Your Name</label>
              <input className={`inp ${lErr?"inp-err":""}`} placeholder="Enter your full name"
                value={lName} onChange={e=>{ setLName(e.target.value); setLErr(""); }}
                onKeyDown={e=>e.key==="Enter"&&handleLogin()}/>
            </div>
          )}

          {lErr && <div className="err-txt" style={{ marginBottom:12 }}>{lErr}</div>}
          <button className="btn btn-primary" onClick={handleLogin} style={{ width:"100%",padding:"12px",fontSize:15 }}>Sign In →</button>
        </div>

        <div style={{ display:"flex",justifyContent:"center",marginTop:18,...wf(2) }}>
          <ThemeSwitcher/>
        </div>
      </div>
    </div>
  );

  // ─── APP ────────────────────────────────────────────────────────────────────
  const allTabs = {
    pealar:   [["dashboard","📋 Records"],["companies","🏢 Companies"],["request","＋ New"]],
    hr:       [["dashboard","📋 Records"],["team","👥 Team"],["request","＋ New"]],
    employee: [["request","＋ New Request"],["my","📋 My Requests"]],
  };
  const myTabs = allTabs[role]||[];

  return (
    <div className="app">
      <style>{css}</style>
      <div className="orb" style={{ width:450,height:450,top:"-18%",right:"-10%",zIndex:0,background:`radial-gradient(circle,${isDark?"rgba(72,66,109,0.28)":"rgba(72,66,109,0.04)"} 0%,transparent 70%)` }}/>

      {/* ── Header ── */}
      <header style={{ background:t.hdrBg,padding:"0 22px",position:"sticky",top:0,zIndex:200,boxShadow:`0 2px 20px rgba(0,0,0,${isDark?0.5:0.18})`,...wf(0) }}>
        <div style={{ maxWidth:1300,margin:"0 auto",display:"flex",alignItems:"center",height:58,gap:14 }}>

          {/* Logo */}
          <div style={{ display:"flex",alignItems:"center",gap:9,flexShrink:0 }}>
            <div style={{ width:30,height:30,background:"rgba(240,195,142,0.15)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F0C38E" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>
            </div>
            <span style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:"#F0C38E",letterSpacing:"-0.01em" }}>Pealar</span>
            {!isPealar && currentCo && <span style={{ fontSize:11,color:"rgba(240,195,142,0.45)",marginLeft:4 }}>· {currentCo.name}</span>}
            <span style={{ background:"rgba(240,195,142,0.13)",color:"#F0C38E",fontSize:9,fontWeight:700,letterSpacing:"0.1em",padding:"2px 7px",borderRadius:4,textTransform:"uppercase" }}>
              {isPealar?"Admin":isHR?"HR":"Employee"}
            </span>
          </div>

          {/* Nav */}
          <nav style={{ display:"flex",height:"100%",gap:1,flex:1,overflow:"hidden" }}>
            {myTabs.map(([key,lbl])=>(
              <button key={key} className={`nav-tab ${tab===key?"act":""}`} onClick={()=>setTab(key)}>{lbl}</button>
            ))}
          </nav>

          {/* Right */}
          <div style={{ display:"flex",alignItems:"center",gap:10,flexShrink:0 }}>
            <ThemeSwitcher/>
            <div className="divider-v"/>
            <div style={{ display:"flex",alignItems:"center",gap:7 }}>
              <div className="avatar" style={{ background:"linear-gradient(135deg,#F0C38E,#F1AA9B)",color:"#312C51" }}>{initials(userName)}</div>
              <span style={{ fontSize:12,fontWeight:600,color:"rgba(240,195,142,0.8)",maxWidth:110,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{userName}</span>
            </div>
            <div className="divider-v"/>
            <div style={{ position:"relative" }}>
              <button className={`close-tab-btn ${closeArmed?"armed":""}`} onClick={handleClose}
                onMouseLeave={()=>{ if(!closeArmed){ if(closeRef.current) clearTimeout(closeRef.current); } }}
                title={closeArmed?"Click again to sign out":"Sign out"}>✕</button>
              {closeArmed && <div className="close-tooltip">Click again to sign out</div>}
            </div>
          </div>
        </div>
      </header>

      {/* ── Body ── */}
      <main style={{ maxWidth:1300,margin:"0 auto",padding:"26px 20px",position:"relative",zIndex:1 }}>

        {/* ══ PEALAR ADMIN: RECORDS ══ */}
        {isPealar && tab==="dashboard" && (
          <div className="fade-in">
            <div style={{ marginBottom:18 }}>
              <div className="section-title">Leave Records</div>
              <div className="section-sub">Viewing all client companies on the Pealar platform</div>
            </div>
            <div style={{ display:"flex",gap:8,marginBottom:18,flexWrap:"wrap" }}>
              <button className={`co-pill ${viewCoId==="all"?"act":""}`} onClick={()=>setViewCoId("all")}>All Companies</button>
              {companies.map(c=>(
                <button key={c.id} className={`co-pill ${viewCoId===c.id?"act":""}`} onClick={()=>setViewCoId(c.id)}>{c.name}</button>
              ))}
            </div>
            <StatsRow base={adminBase} idx={0}/>
            <RecordsTable rows={adminBase} showCompany={viewCoId==="all"} canAct={true}/>
          </div>
        )}

        {/* ══ PEALAR ADMIN: COMPANIES ══ */}
        {isPealar && tab==="companies" && (
          <div className="fade-in">
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22 }}>
              <div>
                <div className="section-title">Client Companies</div>
                <div className="section-sub">{companies.length} active client{companies.length!==1?"s":""} on Pealar</div>
              </div>
              <button className="btn btn-gold" onClick={()=>setAddCoOpen(true)} style={{ display:"flex",alignItems:"center",gap:6 }}>
                ＋ Add Company
              </button>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14 }}>
              {companies.map((co,i) => {
                const cr = coRecs(co.id); const cc = counts(cr); const ce = coEmps(co.id);
                return (
                  <div key={co.id} className="card card-hover" style={{ padding:"20px 22px",...wf(i+1) }}>
                    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14 }}>
                      <div>
                        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:800,color:t.text,marginBottom:2 }}>{co.name}</div>
                        <div style={{ fontSize:11,color:t.textSoft }}>{co.industry} · Client since {co.since}</div>
                      </div>
                      <div style={{ background:isDark?"rgba(240,195,142,0.1)":"#F8F4FF",borderRadius:8,padding:"5px 9px",textAlign:"center",border:`1px solid ${t.border}` }}>
                        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:isDark?"#F0C38E":t.purple }}>{ce.length}</div>
                        <div style={{ fontSize:8,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.06em" }}>Staff</div>
                      </div>
                    </div>
                    <div style={{ display:"flex",gap:8,marginBottom:14 }}>
                      {[{l:"Total",v:cc.all},{l:"Pending",v:cc.pending},{l:"Approved",v:cc.approved}].map(s=>(
                        <div key={s.l} style={{ flex:1,textAlign:"center",padding:"7px 4px",background:t.surface2,borderRadius:8,border:`1px solid ${t.border}` }}>
                          <div style={{ fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700,color:t.textMid }}>{s.v}</div>
                          <div style={{ fontSize:9,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.06em" }}>{s.l}</div>
                        </div>
                      ))}
                    </div>
                    <button className="btn btn-ghost" onClick={()=>{ setViewCoId(co.id); setTab("dashboard"); }} style={{ width:"100%",fontSize:12,padding:"8px" }}>
                      View Records →
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══ PEALAR ADMIN: NEW REQUEST ══ */}
        {isPealar && tab==="request" && (
          <div className="fade-in" style={{ maxWidth:540 }}>
            <div className="card" style={{ padding:28,...wf(1) }}>
              <div style={{ marginBottom:22 }}>
                <div className="section-title">Submit Leave Request</div>
                <div className="section-sub">Submit on behalf of any employee across any client company.</div>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
                <div>
                  <label className="lbl">Company</label>
                  <select className="inp" value={leaveForm.coId} onChange={e=>setLeaveForm(f=>({...f,coId:e.target.value}))}>
                    <option value="">— Select company —</option>
                    {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="lbl">Employee Name</label>
                  <input className="inp" placeholder="Employee full name" value={leaveForm.empName}
                    onChange={e=>setLeaveForm(f=>({...f,empName:e.target.value}))}/>
                </div>
                <div>
                  <label className="lbl">Leave Type</label>
                  <select className="inp" value={leaveForm.type} onChange={e=>setLeaveForm(f=>({...f,type:e.target.value}))}>
                    {LEAVE_TYPES.map(lt=><option key={lt}>{lt}</option>)}
                  </select>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                  <div>
                    <label className="lbl">Start Date</label>
                    <input type="date" className={`inp ${leaveErr.start?"inp-err":""}`} value={leaveForm.start}
                      onChange={e=>{setLeaveForm(f=>({...f,start:e.target.value}));setLeaveErr(er=>({...er,start:""}));}}/>
                    {leaveErr.start&&<div className="err-txt">{leaveErr.start}</div>}
                  </div>
                  <div>
                    <label className="lbl">End Date</label>
                    <input type="date" className={`inp ${leaveErr.end?"inp-err":""}`} value={leaveForm.end}
                      onChange={e=>{setLeaveForm(f=>({...f,end:e.target.value}));setLeaveErr(er=>({...er,end:""}));}}/>
                    {leaveErr.end&&<div className="err-txt">{leaveErr.end}</div>}
                  </div>
                </div>
                {leaveForm.start&&leaveForm.end&&leaveForm.end>=leaveForm.start&&(
                  <div style={{ background:isDark?"rgba(240,195,142,0.08)":"#FFF8EE",border:`1px solid ${isDark?"rgba(240,195,142,0.2)":"#F0D8A8"}`,borderRadius:9,padding:"9px 13px",display:"flex",alignItems:"center",gap:7 }}>
                    <span>📅</span>
                    <span style={{ fontSize:13,color:isDark?"#F0C38E":t.purple,fontWeight:700 }}>{dBetween(leaveForm.start,leaveForm.end)} day{dBetween(leaveForm.start,leaveForm.end)!==1?"s":""}</span>
                    <span style={{ fontSize:12,color:t.textSoft }}>· {fmt(leaveForm.start)} → {fmt(leaveForm.end)}</span>
                  </div>
                )}
                <div>
                  <label className="lbl">Reason</label>
                  <textarea className={`inp ${leaveErr.reason?"inp-err":""}`} rows={3} placeholder="Brief reason…"
                    value={leaveForm.reason} onChange={e=>{setLeaveForm(f=>({...f,reason:e.target.value}));setLeaveErr(er=>({...er,reason:""}));}}
                    style={{ resize:"vertical",lineHeight:1.6 }}/>
                  {leaveErr.reason&&<div className="err-txt">{leaveErr.reason}</div>}
                </div>
                <button className="btn btn-primary" onClick={handleLeaveSubmit} style={{ padding:"12px",fontSize:15 }}>Submit Request →</button>
              </div>
            </div>
          </div>
        )}

        {/* ══ HR MANAGER: RECORDS ══ */}
        {isHR && tab==="dashboard" && (
          <div className="fade-in">
            <div style={{ marginBottom:18 }}>
              <div className="section-title">{currentCo?.name}</div>
              <div className="section-sub">Leave records for your company</div>
            </div>
            <StatsRow base={coRecs(userCoId)} idx={0}/>
            <RecordsTable rows={coRecs(userCoId)} canAct={true}/>
          </div>
        )}

        {/* ══ HR MANAGER: TEAM ══ */}
        {isHR && tab==="team" && (
          <div className="fade-in">
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22 }}>
              <div>
                <div className="section-title">Team Members</div>
                <div className="section-sub">{coEmps(userCoId).length} people at {currentCo?.name}</div>
              </div>
              <button className="btn btn-gold" onClick={()=>setAddEmpOpen(true)} style={{ display:"flex",alignItems:"center",gap:6 }}>
                ＋ Add Employee
              </button>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:12 }}>
              {coEmps(userCoId).map((emp,i) => {
                const er = records.filter(r=>r.employee===emp.name&&r.companyId===userCoId);
                const colors = [["#48426D,#312C51","#F0C38E"],["#F0C38E,#F1AA9B","#312C51"],["#312C51,#48426D","#F0C38E"]];
                const [grad,col] = colors[i%3];
                return (
                  <div key={emp.id} className="card" style={{ padding:"16px 18px",display:"flex",alignItems:"center",gap:12,...wf(i+1) }}>
                    <div className="avatar" style={{ background:`linear-gradient(135deg,${grad})`,color:col,width:38,height:38,fontSize:13 }}>{initials(emp.name)}</div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <div style={{ fontWeight:700,color:t.text,fontSize:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{emp.name}</div>
                      <div style={{ fontSize:11,color:t.textSoft,marginTop:2 }}>
                        {emp.role==="hr"?"HR Manager":"Employee"} · {er.length} request{er.length!==1?"s":""}
                      </div>
                    </div>
                    {emp.role!=="hr" && (
                      <button className="btn btn-danger" onClick={()=>handleRemoveEmployee(emp.id)} title="Remove">✕</button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══ HR MANAGER: NEW REQUEST ══ */}
        {isHR && tab==="request" && (
          <div className="fade-in" style={{ maxWidth:540 }}>
            <div className="card" style={{ padding:28,...wf(1) }}>
              <div style={{ marginBottom:22 }}>
                <div className="section-title">New Leave Request</div>
                <div className="section-sub">Submit on behalf of a team member at {currentCo?.name}.</div>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
                <div>
                  <label className="lbl">Employee Name</label>
                  <select className="inp" value={leaveForm.empName} onChange={e=>setLeaveForm(f=>({...f,empName:e.target.value}))}>
                    <option value="">— Select employee —</option>
                    {coEmps(userCoId).map(e=><option key={e.id} value={e.name}>{e.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="lbl">Leave Type</label>
                  <select className="inp" value={leaveForm.type} onChange={e=>setLeaveForm(f=>({...f,type:e.target.value}))}>
                    {LEAVE_TYPES.map(lt=><option key={lt}>{lt}</option>)}
                  </select>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                  <div>
                    <label className="lbl">Start Date</label>
                    <input type="date" className={`inp ${leaveErr.start?"inp-err":""}`} value={leaveForm.start}
                      onChange={e=>{setLeaveForm(f=>({...f,start:e.target.value}));setLeaveErr(er=>({...er,start:""}));}}/>
                    {leaveErr.start&&<div className="err-txt">{leaveErr.start}</div>}
                  </div>
                  <div>
                    <label className="lbl">End Date</label>
                    <input type="date" className={`inp ${leaveErr.end?"inp-err":""}`} value={leaveForm.end}
                      onChange={e=>{setLeaveForm(f=>({...f,end:e.target.value}));setLeaveErr(er=>({...er,end:""}));}}/>
                    {leaveErr.end&&<div className="err-txt">{leaveErr.end}</div>}
                  </div>
                </div>
                {leaveForm.start&&leaveForm.end&&leaveForm.end>=leaveForm.start&&(
                  <div style={{ background:isDark?"rgba(240,195,142,0.08)":"#FFF8EE",border:`1px solid ${isDark?"rgba(240,195,142,0.2)":"#F0D8A8"}`,borderRadius:9,padding:"9px 13px",display:"flex",alignItems:"center",gap:7 }}>
                    <span>📅</span>
                    <span style={{ fontSize:13,color:isDark?"#F0C38E":t.purple,fontWeight:700 }}>{dBetween(leaveForm.start,leaveForm.end)} day{dBetween(leaveForm.start,leaveForm.end)!==1?"s":""}</span>
                    <span style={{ fontSize:12,color:t.textSoft }}>· {fmt(leaveForm.start)} → {fmt(leaveForm.end)}</span>
                  </div>
                )}
                <div>
                  <label className="lbl">Reason</label>
                  <textarea className={`inp ${leaveErr.reason?"inp-err":""}`} rows={3} placeholder="Brief reason for leave…"
                    value={leaveForm.reason} onChange={e=>{setLeaveForm(f=>({...f,reason:e.target.value}));setLeaveErr(er=>({...er,reason:""}));}}
                    style={{ resize:"vertical",lineHeight:1.6 }}/>
                  {leaveErr.reason&&<div className="err-txt">{leaveErr.reason}</div>}
                </div>
                <button className="btn btn-primary" onClick={handleLeaveSubmit} style={{ padding:"12px",fontSize:15 }}>Submit Request →</button>
              </div>
            </div>
          </div>
        )}

        {/* ══ EMPLOYEE: NEW REQUEST ══ */}
        {isEmp && tab==="request" && (
          <div className="fade-in" style={{ maxWidth:540 }}>
            <div style={{ display:"flex",gap:12,marginBottom:20 }}>
              {[{l:"Requests",v:myRecords.length,c:t.purple},{l:"Pending",v:myRecords.filter(r=>r.status==="pending").length,c:"#B87A00"},{l:"Approved",v:myRecords.filter(r=>r.status==="approved").length,c:isDark?"#B8B0E8":"#2A2060"}].map((s,i)=>(
                <div key={s.l} className="card" style={{ flex:1,padding:"13px 15px",...wf(i+1) }}>
                  <div style={{ fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,color:s.c }}>{s.v}</div>
                  <div style={{ fontSize:10,fontWeight:700,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.07em",marginTop:2 }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div className="card" style={{ padding:28,...wf(4) }}>
              <div style={{ marginBottom:22 }}>
                <div className="section-title">New Leave Request</div>
                <div className="section-sub">Your request at {currentCo?.name} goes to your HR manager for review.</div>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
                <div>
                  <label className="lbl">Leave Type</label>
                  <select className="inp" value={leaveForm.type} onChange={e=>setLeaveForm(f=>({...f,type:e.target.value}))}>
                    {LEAVE_TYPES.map(lt=><option key={lt}>{lt}</option>)}
                  </select>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                  <div>
                    <label className="lbl">Start Date</label>
                    <input type="date" className={`inp ${leaveErr.start?"inp-err":""}`} value={leaveForm.start}
                      onChange={e=>{setLeaveForm(f=>({...f,start:e.target.value}));setLeaveErr(er=>({...er,start:""}));}}/>
                    {leaveErr.start&&<div className="err-txt">{leaveErr.start}</div>}
                  </div>
                  <div>
                    <label className="lbl">End Date</label>
                    <input type="date" className={`inp ${leaveErr.end?"inp-err":""}`} value={leaveForm.end}
                      onChange={e=>{setLeaveForm(f=>({...f,end:e.target.value}));setLeaveErr(er=>({...er,end:""}));}}/>
                    {leaveErr.end&&<div className="err-txt">{leaveErr.end}</div>}
                  </div>
                </div>
                {leaveForm.start&&leaveForm.end&&leaveForm.end>=leaveForm.start&&(
                  <div style={{ background:isDark?"rgba(240,195,142,0.08)":"#FFF8EE",border:`1px solid ${isDark?"rgba(240,195,142,0.2)":"#F0D8A8"}`,borderRadius:9,padding:"9px 13px",display:"flex",alignItems:"center",gap:7 }}>
                    <span>📅</span>
                    <span style={{ fontSize:13,color:isDark?"#F0C38E":t.purple,fontWeight:700 }}>{dBetween(leaveForm.start,leaveForm.end)} day{dBetween(leaveForm.start,leaveForm.end)!==1?"s":""}</span>
                    <span style={{ fontSize:12,color:t.textSoft }}>· {fmt(leaveForm.start)} → {fmt(leaveForm.end)}</span>
                  </div>
                )}
                <div>
                  <label className="lbl">Reason</label>
                  <textarea className={`inp ${leaveErr.reason?"inp-err":""}`} rows={3} placeholder="Brief reason for leave…"
                    value={leaveForm.reason} onChange={e=>{setLeaveForm(f=>({...f,reason:e.target.value}));setLeaveErr(er=>({...er,reason:""}));}}
                    style={{ resize:"vertical",lineHeight:1.6 }}/>
                  {leaveErr.reason&&<div className="err-txt">{leaveErr.reason}</div>}
                </div>
                <button className="btn btn-primary" onClick={handleLeaveSubmit} style={{ padding:"12px",fontSize:15 }}>Submit Request →</button>
              </div>
            </div>
          </div>
        )}

        {/* ══ EMPLOYEE: MY REQUESTS ══ */}
        {isEmp && tab==="my" && (
          <div className="fade-in">
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
              <div>
                <div className="section-title">My Leave History</div>
                <div className="section-sub">Your requests at {currentCo?.name}</div>
              </div>
              <button className="btn btn-primary" onClick={()=>setTab("request")} style={{ fontSize:13,padding:"9px 17px" }}>+ New Request</button>
            </div>
            {myRecords.length===0
              ? (
                <div className="card" style={{ padding:"56px 24px",textAlign:"center" }}>
                  <div style={{ fontSize:38,marginBottom:12 }}>📭</div>
                  <div style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:700,color:t.textSoft }}>No requests yet</div>
                  <div style={{ fontSize:13,color:t.textSoft,marginTop:6 }}>Submit your first leave request to get started.</div>
                  <button className="btn btn-primary" onClick={()=>setTab("request")} style={{ marginTop:18,padding:"11px 22px" }}>Submit Request</button>
                </div>
              )
              : myRecords.map((r,i) => {
                  const s = STATUS[r.status]||STATUS.pending;
                  const sc = isDark?s.dark:s.light;
                  return (
                    <div key={r.id} className="card" style={{ padding:"15px 18px",display:"flex",alignItems:"center",gap:16,flexWrap:"wrap",marginBottom:10,borderLeft:`4px solid ${sc.border}`,...wf(i+1) }}>
                      <div style={{ minWidth:60 }}>
                        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:800,color:t.purple,lineHeight:1 }}>{r.days}</div>
                        <div style={{ fontSize:9,fontWeight:700,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.07em" }}>days</div>
                      </div>
                      <div style={{ width:1,height:40,background:t.border }}/>
                      <div style={{ flex:1,minWidth:0 }}>
                        <div style={{ fontSize:14,fontWeight:700,color:t.text }}>{r.type}</div>
                        <div style={{ fontSize:12,color:t.textSoft,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{fmt(r.start)}{r.start!==r.end?` – ${fmt(r.end)}`:""} · {r.reason}</div>
                      </div>
                      <div style={{ textAlign:"right",display:"flex",flexDirection:"column",gap:5,alignItems:"flex-end" }}>
                        <Badge status={r.status}/>
                        {r.status==="pending" && <button className="btn btn-danger" style={{ fontSize:11 }} onClick={()=>updateStatus(r.id,"cancelled")}>Cancel</button>}
                        <div style={{ fontSize:10,color:t.textSoft }}>Submitted {fmt(r.submitted)}</div>
                      </div>
                    </div>
                  );
                })
            }
          </div>
        )}
      </main>

      {/* ── Add Company Modal ── */}
      {addCoOpen && (
        <div className="modal-overlay" onClick={()=>setAddCoOpen(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"'Syne',sans-serif",fontSize:19,fontWeight:800,color:isDark?"#F0C38E":t.purpleDk,marginBottom:5 }}>Add Client Company</div>
            <div style={{ fontSize:13,color:t.textSoft,marginBottom:22 }}>The company will appear immediately on the platform.</div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              <div>
                <label className="lbl">Company Name</label>
                <input className={`inp ${coErr.name?"inp-err":""}`} placeholder="e.g. Acme Corp Ltd" value={coForm.name}
                  onChange={e=>{setCoForm(f=>({...f,name:e.target.value}));setCoErr(er=>({...er,name:""}));}}/>
                {coErr.name&&<div className="err-txt">{coErr.name}</div>}
              </div>
              <div>
                <label className="lbl">Industry</label>
                <input className={`inp ${coErr.industry?"inp-err":""}`} placeholder="e.g. Technology, Finance, Retail" value={coForm.industry}
                  onChange={e=>{setCoForm(f=>({...f,industry:e.target.value}));setCoErr(er=>({...er,industry:""}));}}/>
                {coErr.industry&&<div className="err-txt">{coErr.industry}</div>}
              </div>
              <div style={{ display:"flex",gap:10,marginTop:4 }}>
                <button className="btn btn-ghost" onClick={()=>setAddCoOpen(false)} style={{ flex:1,padding:"11px" }}>Cancel</button>
                <button className="btn btn-primary" onClick={handleAddCompany} style={{ flex:2,padding:"11px" }}>Add Company →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Employee Modal ── */}
      {addEmpOpen && (
        <div className="modal-overlay" onClick={()=>setAddEmpOpen(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"'Syne',sans-serif",fontSize:19,fontWeight:800,color:isDark?"#F0C38E":t.purpleDk,marginBottom:5 }}>Add Team Member</div>
            <div style={{ fontSize:13,color:t.textSoft,marginBottom:22 }}>Adding to {currentCo?.name}</div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              <div>
                <label className="lbl">Full Name</label>
                <input className={`inp ${empErr.name?"inp-err":""}`} placeholder="Employee full name" value={empForm.name}
                  onChange={e=>{setEmpForm(f=>({...f,name:e.target.value}));setEmpErr(er=>({...er,name:""}));}}/>
                {empErr.name&&<div className="err-txt">{empErr.name}</div>}
              </div>
              <div>
                <label className="lbl">Role</label>
                <select className="inp" value={empForm.role} onChange={e=>setEmpForm(f=>({...f,role:e.target.value}))}>
                  <option value="employee">Employee</option>
                  <option value="hr">HR Manager</option>
                </select>
              </div>
              <div style={{ display:"flex",gap:10,marginTop:4 }}>
                <button className="btn btn-ghost" onClick={()=>setAddEmpOpen(false)} style={{ flex:1,padding:"11px" }}>Cancel</button>
                <button className="btn btn-primary" onClick={handleAddEmployee} style={{ flex:2,padding:"11px" }}>Add Member →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className="toast-wrap">
          <div style={{ background:toast.type==="err"?(isDark?"#2A1414":"#FFF0EE"):(isDark?"#1A1428":"#F5F0FF"),
            color:toast.type==="err"?(isDark?"#F1AA9B":"#8B2E24"):(isDark?"#F0C38E":"#48426D"),
            border:`1px solid ${toast.type==="err"?(isDark?"rgba(241,170,155,0.3)":"#F1C0B8"):(isDark?"rgba(240,195,142,0.25)":"#DDD8EC")}`,
            padding:"11px 18px",borderRadius:12,fontSize:14,fontWeight:500,
            boxShadow:"0 6px 28px rgba(0,0,0,0.2)",display:"flex",alignItems:"center",gap:8 }}>
            <span>{toast.type==="err"?"⚠️":"✓"}</span> {toast.msg}
          </div>
        </div>
      )}
    </div>
  );
=======
import { useState, useEffect, useCallback, useRef } from "react";

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_COMPANIES = [
  { id:"co_savanna",  name:"Savanna Tech Ltd",     industry:"Technology",   since:"2024-01" },
  { id:"co_rift",     name:"Rift Valley Foods",     industry:"FMCG",         since:"2024-03" },
  { id:"co_nairobi",  name:"Nairobi Builders Co.",  industry:"Construction", since:"2025-01" },
];
const SEED_EMPLOYEES = [
  { id:"emp_001", name:"Alice Mwangi",  companyId:"co_savanna", role:"employee" },
  { id:"emp_002", name:"Brian Otieno",  companyId:"co_savanna", role:"employee" },
  { id:"emp_003", name:"Carol Njeri",   companyId:"co_rift",    role:"employee" },
  { id:"emp_004", name:"David Kamau",   companyId:"co_rift",    role:"employee" },
  { id:"emp_005", name:"Eve Wanjiku",   companyId:"co_nairobi", role:"employee" },
  { id:"emp_006", name:"Felix Omondi",  companyId:"co_nairobi", role:"employee" },
  { id:"hr_001",  name:"Grace Achieng", companyId:"co_savanna", role:"hr" },
  { id:"hr_002",  name:"Hassan Mwenda", companyId:"co_rift",    role:"hr" },
  { id:"hr_003",  name:"Irene Wafula",  companyId:"co_nairobi", role:"hr" },
];
const SEED_RECORDS = [
  { id:"LV-AA1", employee:"Alice Mwangi",  companyId:"co_savanna", type:"Annual Leave",   start:"2026-03-15", end:"2026-03-19", days:5, reason:"Family vacation",  status:"approved",  submitted:"2026-03-01" },
  { id:"LV-BB2", employee:"Brian Otieno",  companyId:"co_savanna", type:"Sick Leave",     start:"2026-03-10", end:"2026-03-11", days:2, reason:"Flu and fever",     status:"pending",   submitted:"2026-03-09" },
  { id:"LV-CC3", employee:"Carol Njeri",   companyId:"co_rift",    type:"Personal Leave", start:"2026-03-20", end:"2026-03-20", days:1, reason:"Bank appointment",  status:"rejected",  submitted:"2026-03-05" },
  { id:"LV-DD4", employee:"David Kamau",   companyId:"co_rift",    type:"Study Leave",    start:"2026-04-01", end:"2026-04-03", days:3, reason:"Professional exam", status:"pending",   submitted:"2026-03-08" },
  { id:"LV-EE5", employee:"Eve Wanjiku",   companyId:"co_nairobi", type:"Annual Leave",   start:"2026-04-10", end:"2026-04-14", days:5, reason:"Holiday travel",    status:"approved",  submitted:"2026-03-07" },
  { id:"LV-FF6", employee:"Felix Omondi",  companyId:"co_nairobi", type:"Sick Leave",     start:"2026-03-22", end:"2026-03-22", days:1, reason:"Doctor visit",      status:"cancelled", submitted:"2026-03-20" },
];

const LEAVE_TYPES = ["Annual Leave","Sick Leave","Personal Leave","Maternity / Paternity","Unpaid Leave","Study Leave","Compassionate Leave"];

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS = {
  pending:   { label:"Pending",   pulse:true,
    light:{ bg:"#FFF8E6", color:"#7A5000", dot:"#F0C38E", border:"#F0C38E", rowTint:"rgba(240,195,142,0.07)" },
    dark: { bg:"rgba(240,195,142,0.13)", color:"#F0C38E", dot:"#F0C38E", border:"rgba(240,195,142,0.5)", rowTint:"rgba(240,195,142,0.05)" } },
  approved:  { label:"Approved",  pulse:false,
    light:{ bg:"#ECEEFF", color:"#2A2060", dot:"#48426D", border:"#9890D0", rowTint:"rgba(72,66,109,0.04)" },
    dark: { bg:"rgba(72,66,109,0.35)", color:"#C4BAD8", dot:"#B8B0E8", border:"rgba(184,176,232,0.4)", rowTint:"rgba(72,66,109,0.1)" } },
  rejected:  { label:"Rejected",  pulse:false,
    light:{ bg:"#FFF0EE", color:"#8B2E24", dot:"#E87070", border:"#F1AA9B", rowTint:"rgba(241,170,155,0.06)" },
    dark: { bg:"rgba(241,170,155,0.13)", color:"#F1AA9B", dot:"#F1AA9B", border:"rgba(241,170,155,0.4)", rowTint:"rgba(241,170,155,0.05)" } },
  cancelled: { label:"Cancelled", pulse:false,
    light:{ bg:"#F2F2F2", color:"#777", dot:"#AAA", border:"#CCC", rowTint:"rgba(0,0,0,0.01)" },
    dark: { bg:"rgba(255,255,255,0.07)", color:"#777", dot:"#555", border:"rgba(255,255,255,0.15)", rowTint:"rgba(255,255,255,0.02)" } },
};

// ─── Palette tokens ───────────────────────────────────────────────────────────
const tk = (dark) => dark ? {
  bg:"#181428", surface:"#231E3A", surface2:"#2C2648", border:"#3D3660",
  purpleDk:"#312C51", purple:"#48426D", gold:"#F0C38E", blush:"#F1AA9B",
  text:"#F0EBF8", textMid:"#C4BAD8", textSoft:"#7A6FA0",
  hdrBg:"#1E1A2E", inputBg:"#2C2648", glow:"rgba(240,195,142,0.12)",
} : {
  bg:"#F2EFF9", surface:"#FFFFFF", surface2:"#F8F5FF", border:"#E2D8F0",
  purpleDk:"#312C51", purple:"#48426D", gold:"#C8881A", blush:"#D87860",
  text:"#1A1428", textMid:"#48426D", textSoft:"#8A7FA8",
  hdrBg:"#312C51", inputBg:"#F8F5FF", glow:"rgba(240,195,142,0.08)",
};

// ─── Utils ────────────────────────────────────────────────────────────────────
const genId     = (p="LV-") => p + Math.random().toString(36).substring(2,8).toUpperCase();
const fmt       = (d) => { if (!d) return "—"; const [y,m,day]=d.split("-"); return `${day}/${m}/${y}`; };
const dBetween  = (s,e) => { if (!s||!e) return 0; return Math.max(1,Math.round((new Date(e)-new Date(s))/86400000)+1); };
const todayStr  = () => new Date().toISOString().split("T")[0];
const initials  = (n) => n.split(" ").map(w=>w[0]).join("").substring(0,2).toUpperCase();
const counts    = (arr) => ({ all:arr.length, pending:arr.filter(r=>r.status==="pending").length, approved:arr.filter(r=>r.status==="approved").length, rejected:arr.filter(r=>r.status==="rejected").length });

// ═════════════════════════════════════════════════════════════════════════════
export default function App() {
  // Theme
  const [themeMode, setThemeMode] = useState("light");
  const [sysDark,   setSysDark]   = useState(false);
  const [flowing,   setFlowing]   = useState(false);
  // Auth
  const [screen,    setScreen]    = useState("login");
  const [role,      setRole]      = useState(null);
  const [userName,  setUserName]  = useState("");
  const [userCoId,  setUserCoId]  = useState(null);
  // Data
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [records,   setRecords]   = useState([]);
  // Login
  const [lRole, setLRole] = useState(null);
  const [lCoId, setLCoId] = useState("");
  const [lName, setLName] = useState("");
  const [lErr,  setLErr]  = useState("");
  // Nav
  const [tab,       setTab]       = useState("dashboard");
  const [viewCoId,  setViewCoId]  = useState("all");
  const [filter,    setFilter]    = useState("all");
  const [search,    setSearch]    = useState("");
  const [closeArmed,setCloseArmed]= useState(false);
  // Forms
  const [leaveForm, setLeaveForm] = useState({ type:LEAVE_TYPES[0], start:"", end:"", reason:"", empName:"", coId:"" });
  const [leaveErr,  setLeaveErr]  = useState({});
  const [empForm,   setEmpForm]   = useState({ name:"", role:"employee" });
  const [empErr,    setEmpErr]    = useState({});
  const [coForm,    setCoForm]    = useState({ name:"", industry:"" });
  const [coErr,     setCoErr]     = useState({});
  const [toast,     setToast]     = useState(null);
  const [addEmpOpen,setAddEmpOpen]= useState(false);
  const [addCoOpen, setAddCoOpen] = useState(false);

  const toastRef = useRef(null);
  const flowRef  = useRef(null);
  const closeRef = useRef(null);

  const isDark = themeMode==="system" ? sysDark : themeMode==="dark";
  const t = tk(isDark);

  // ── Boot ──
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSysDark(mq.matches);
    mq.addEventListener("change", e => setSysDark(e.matches));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [c,e,r] = await Promise.allSettled([
          window.storage.get("pl4_companies"),
          window.storage.get("pl4_employees"),
          window.storage.get("pl4_records"),
        ]);
        setCompanies(c.status==="fulfilled"&&c.value ? JSON.parse(c.value.value) : SEED_COMPANIES);
        setEmployees(e.status==="fulfilled"&&e.value ? JSON.parse(e.value.value) : SEED_EMPLOYEES);
        setRecords  (r.status==="fulfilled"&&r.value ? JSON.parse(r.value.value) : SEED_RECORDS);
      } catch { setCompanies(SEED_COMPANIES); setEmployees(SEED_EMPLOYEES); setRecords(SEED_RECORDS); }
    })();
  }, []);

  const persist = useCallback(async (co, em, re) => {
    try {
      const tasks = [];
      if (co) tasks.push(window.storage.set("pl4_companies", JSON.stringify(co)));
      if (em) tasks.push(window.storage.set("pl4_employees", JSON.stringify(em)));
      if (re) tasks.push(window.storage.set("pl4_records",   JSON.stringify(re)));
      await Promise.all(tasks);
    } catch {}
  }, []);

  // ── Waterfall ──
  const triggerFlow = () => {
    setFlowing(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setFlowing(true)));
    if (flowRef.current) clearTimeout(flowRef.current);
    flowRef.current = setTimeout(() => setFlowing(false), 1600);
  };
  const wf = (i=0) => flowing ? { animation:`wfDrop 0.55s cubic-bezier(0.23,1,0.32,1) ${i*80}ms both` } : {};

  const showToast = (msg, type="ok") => {
    if (toastRef.current) clearTimeout(toastRef.current);
    setToast({ msg, type });
    toastRef.current = setTimeout(() => setToast(null), 3200);
  };

  // ── Login ──
  const handleLogin = () => {
    if (!lRole)                            { setLErr("Choose a role"); return; }
    if (lRole!=="pealar" && !lCoId)        { setLErr("Select your company"); return; }
    if (!lName.trim())                     { setLErr("Enter your name"); return; }
    setRole(lRole); setUserName(lName.trim()); setUserCoId(lCoId||null);
    setTab(lRole==="employee" ? "request" : lRole==="pealar" ? "dashboard" : "dashboard");
    setScreen("app"); setLErr(""); triggerFlow();
  };

  // ── Close-tab logout ──
  const handleClose = () => {
    if (!closeArmed) {
      setCloseArmed(true);
      if (closeRef.current) clearTimeout(closeRef.current);
      closeRef.current = setTimeout(() => setCloseArmed(false), 2800);
    } else {
      setCloseArmed(false); setScreen("login"); setRole(null);
      setLRole(null); setLCoId(""); setLName(""); triggerFlow();
    }
  };

  // ── Add Company ──
  const handleAddCompany = async () => {
    const e = {};
    if (!coForm.name.trim()) e.name = "Required";
    if (!coForm.industry.trim()) e.industry = "Required";
    setCoErr(e); if (Object.keys(e).length) return;
    const nc = { id:genId("co_"), name:coForm.name.trim(), industry:coForm.industry.trim(), since:todayStr().slice(0,7) };
    const updated = [...companies, nc];
    setCompanies(updated); await persist(updated, null, null);
    setCoForm({ name:"", industry:"" }); setAddCoOpen(false);
    showToast(`${nc.name} added as a client!`);
  };

  // ── Add Employee ──
  const handleAddEmployee = async () => {
    const e = {};
    if (!empForm.name.trim()) e.name = "Required";
    setEmpErr(e); if (Object.keys(e).length) return;
    const ne = { id:genId("emp_"), name:empForm.name.trim(), companyId:userCoId, role:empForm.role };
    const updated = [...employees, ne];
    setEmployees(updated); await persist(null, updated, null);
    setEmpForm({ name:"", role:"employee" }); setAddEmpOpen(false);
    showToast(`${ne.name} added to your team!`);
  };

  // ── Remove Employee ──
  const handleRemoveEmployee = async (id) => {
    const updated = employees.filter(e => e.id!==id);
    setEmployees(updated); await persist(null, updated, null);
    showToast("Employee removed.");
  };

  // ── Submit Leave ──
  const handleLeaveSubmit = async () => {
    const e = {};
    if (!leaveForm.start)  e.start = "Required";
    if (!leaveForm.end)    e.end   = "Required";
    if (leaveForm.start && leaveForm.end && leaveForm.end < leaveForm.start) e.end = "End must be after start";
    if (!leaveForm.reason.trim()) e.reason = "Required";
    setLeaveErr(e); if (Object.keys(e).length) return;

    const empName = (role!=="employee" && leaveForm.empName.trim()) ? leaveForm.empName.trim() : userName;
    const coId    = role==="pealar" ? leaveForm.coId : userCoId;
    const rec = {
      id:genId("LV-"), employee:empName, companyId:coId,
      type:leaveForm.type, start:leaveForm.start, end:leaveForm.end,
      days:dBetween(leaveForm.start,leaveForm.end), reason:leaveForm.reason.trim(),
      status:"pending", submitted:todayStr(),
    };
    const updated = [rec, ...records];
    setRecords(updated); await persist(null, null, updated);
    setLeaveForm({ type:LEAVE_TYPES[0], start:"", end:"", reason:"", empName:"", coId:"" }); setLeaveErr({});
    showToast("Leave request submitted!"); setTab(role==="employee"?"my":"dashboard");
  };

  // ── Update Status ──
  const updateStatus = async (id, status) => {
    const updated = records.map(r => r.id===id ? {...r,status} : r);
    setRecords(updated); await persist(null, null, updated);
    showToast({ approved:"Request approved ✓", rejected:"Request rejected", cancelled:"Request cancelled" }[status]||"Updated",
      status==="approved"?"ok":"err");
  };

  // ── Export CSV ──
  const exportCSV = (rows) => {
    const csv = ["ID,Employee,Company,Type,Start,End,Days,Reason,Status,Submitted",
      ...rows.map(r=>[r.id,r.employee,companies.find(c=>c.id===r.companyId)?.name||"",r.type,fmt(r.start),fmt(r.end),r.days,`"${r.reason}"`,r.status,fmt(r.submitted)].join(","))
    ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    a.download = `pealar-leave-${todayStr()}.csv`; a.click();
    showToast("CSV exported!");
  };

  // ── Derived ──
  const myRecords    = records.filter(r => r.employee===userName && r.companyId===userCoId);
  const coRecs       = (cid) => records.filter(r => r.companyId===cid);
  const coEmps       = (cid) => employees.filter(e => e.companyId===cid);
  const adminBase    = viewCoId==="all" ? records : records.filter(r=>r.companyId===viewCoId);
  const filtered     = (base) => base.filter(r =>
    (filter==="all"||r.status===filter) &&
    (!search || r.employee.toLowerCase().includes(search.toLowerCase()) || r.type.toLowerCase().includes(search.toLowerCase())));

  const isPealar = role==="pealar";
  const isHR     = role==="hr";
  const isEmp    = role==="employee";
  const currentCo = companies.find(c=>c.id===userCoId);

  // ─── CSS ──────────────────────────────────────────────────────────────────
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    body{background:${t.bg};}
    .app{min-height:100vh;background:${t.bg};color:${t.text};font-family:'DM Sans',sans-serif;transition:background 0.45s,color 0.35s;}

    @keyframes wfDrop{0%{opacity:0;transform:translateY(-20px) scaleY(0.94);filter:blur(4px);}55%{opacity:1;filter:blur(0);}100%{opacity:1;transform:none;filter:blur(0);}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
    @keyframes slideUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
    @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.4;}}
    @keyframes armPulse{0%{transform:scale(1);}40%{transform:scale(1.28);}70%{transform:scale(0.94);}100%{transform:scale(1);}}

    .fade-in{animation:fadeUp 0.28s ease both;}

    .inp{width:100%;padding:10px 14px;border:1.5px solid ${t.border};border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;background:${t.inputBg};color:${t.text};outline:none;transition:border-color 0.2s,background 0.4s,box-shadow 0.2s;}
    .inp:focus{border-color:${isDark?"#F0C38E":"#48426D"};box-shadow:0 0 0 3px ${t.glow};}
    .inp-err{border-color:#F1AA9B!important;}
    .err-txt{font-size:11px;color:#F1AA9B;margin-top:4px;}
    select.inp{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%23F0C38E' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:34px;}
    option{background:${t.surface};color:${t.text};}
    .lbl{font-size:11px;font-weight:700;color:${t.textSoft};letter-spacing:0.07em;text-transform:uppercase;margin-bottom:6px;display:block;}

    .btn{cursor:pointer;border:none;border-radius:9px;font-family:'DM Sans',sans-serif;font-weight:600;transition:all 0.18s;}
    .btn:active{transform:scale(0.97);}
    .btn-primary{background:linear-gradient(135deg,#48426D,#312C51);color:#F0C38E;padding:11px 22px;font-size:14px;box-shadow:0 4px 16px rgba(49,44,81,0.3);}
    .btn-primary:hover{box-shadow:0 6px 24px rgba(49,44,81,0.45);transform:translateY(-1px);}
    .btn-gold{background:linear-gradient(135deg,#F0C38E,#D4903A);color:#1A1428;padding:9px 18px;font-size:13px;font-weight:700;box-shadow:0 3px 12px rgba(240,195,142,0.25);}
    .btn-gold:hover{box-shadow:0 5px 18px rgba(240,195,142,0.38);transform:translateY(-1px);}
    .btn-ghost{background:transparent;color:${t.textSoft};border:1.5px solid ${t.border};padding:8px 15px;font-size:12px;}
    .btn-ghost:hover{border-color:${isDark?"#F0C38E":"#48426D"};color:${isDark?"#F0C38E":"#48426D"};}
    .btn-danger{background:rgba(241,170,155,0.12);color:${isDark?"#F1AA9B":"#9B3020"};border:1px solid rgba(241,170,155,0.28);padding:5px 10px;font-size:11px;border-radius:7px;}
    .btn-danger:hover{background:rgba(241,170,155,0.24);}
    .btn-sm{padding:5px 11px;font-size:12px;border-radius:7px;}
    .btn-approve{background:${isDark?"rgba(72,66,109,0.35)":"#ECEEFF"};color:${isDark?"#C4BAD8":"#2A2060"};border:1px solid ${isDark?"rgba(72,66,109,0.6)":"#C0B8E8"};}
    .btn-approve:hover{background:${isDark?"rgba(72,66,109,0.55)":"#DDD8F4"};}
    .btn-reject{background:${isDark?"rgba(241,170,155,0.12)":"#FFF0EE"};color:${isDark?"#F1AA9B":"#8B2E24"};border:1px solid ${isDark?"rgba(241,170,155,0.28)":"#F1C0B8"};}
    .btn-reject:hover{background:${isDark?"rgba(241,170,155,0.22)":"#FFE0DA"};}

    .card{background:${t.surface};border:1px solid ${t.border};border-radius:14px;transition:background 0.45s,border-color 0.35s;}
    .card-hover{transition:all 0.22s!important;}
    .card-hover:hover{transform:translateY(-2px);box-shadow:0 8px 28px ${t.glow};border-color:${isDark?"rgba(240,195,142,0.35)":"#9890D0"};}

    .nav-tab{cursor:pointer;background:none;border:none;padding:10px 15px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:rgba(240,195,142,0.45);border-bottom:2.5px solid transparent;transition:all 0.18s;white-space:nowrap;}
    .nav-tab.act{color:#F0C38E;border-bottom-color:#F0C38E;font-weight:700;}
    .nav-tab:hover:not(.act){color:rgba(240,195,142,0.8);}

    .pill{cursor:pointer;background:none;border:1.5px solid ${t.border};border-radius:20px;padding:4px 12px;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;color:${t.textSoft};transition:all 0.16s;}
    .pill.act{background:linear-gradient(135deg,#48426D,#312C51);color:#F0C38E;border-color:transparent;}
    .pill:hover:not(.act){border-color:${isDark?"#F0C38E":"#48426D"};color:${isDark?"#F0C38E":"#48426D"};}

    .co-pill{cursor:pointer;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:600;border:1.5px solid ${t.border};color:${t.textSoft};transition:all 0.16s;background:none;white-space:nowrap;}
    .co-pill.act{background:#312C51;color:#F0C38E;border-color:#312C51;}
    .co-pill:hover:not(.act){border-color:${isDark?"#F0C38E":"#48426D"};color:${isDark?"#F0C38E":"#48426D"};}

    table{width:100%;border-collapse:collapse;}
    th{padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:${t.textSoft};letter-spacing:0.09em;text-transform:uppercase;background:${t.surface2};border-bottom:2px solid ${t.border};white-space:nowrap;transition:background 0.4s;}
    td{padding:12px 14px;font-size:13px;color:${t.textMid};border-bottom:1px solid ${t.border};transition:background 0.12s,color 0.4s;}
    tr:hover td{background:${t.surface2};}

    .close-tab-btn{cursor:pointer;border:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.07);color:rgba(240,195,142,0.38);font-size:14px;font-weight:700;transition:all 0.2s;position:relative;flex-shrink:0;}
    .close-tab-btn:hover{background:rgba(220,50,50,0.22);color:#FF8080;transform:scale(1.14);}
    .close-tab-btn.armed{background:rgba(220,50,50,0.28);color:#FF6B6B;animation:armPulse 0.55s ease;box-shadow:0 0 0 3px rgba(220,50,50,0.18);}
    .close-tab-btn.armed:hover{background:rgba(220,50,50,0.52);color:#fff;transform:scale(1.17);}
    .close-tooltip{position:absolute;top:calc(100% + 10px);right:0;background:#1E0C0C;color:#FF9090;border:1px solid rgba(220,50,50,0.4);padding:6px 11px;border-radius:8px;font-size:11px;font-weight:600;white-space:nowrap;pointer-events:none;animation:fadeUp 0.18s ease both;box-shadow:0 4px 14px rgba(0,0,0,0.4);z-index:999;}
    .close-tooltip::before{content:'';position:absolute;top:-5px;right:10px;width:8px;height:8px;background:#1E0C0C;border-left:1px solid rgba(220,50,50,0.4);border-top:1px solid rgba(220,50,50,0.4);transform:rotate(45deg);}
    .divider-v{width:1px;height:26px;background:rgba(255,255,255,0.1);flex-shrink:0;}

    .theme-btn{cursor:pointer;border:none;padding:5px 10px;border-radius:7px;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:600;transition:all 0.16s;background:transparent;color:rgba(240,195,142,0.45);}
    .theme-btn.act{background:rgba(240,195,142,0.14);color:#F0C38E;}
    .theme-btn:hover:not(.act){color:rgba(240,195,142,0.8);}

    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(4px);animation:fadeUp 0.2s ease both;}
    .modal{background:${t.surface};border:1px solid ${t.border};border-radius:18px;padding:30px;width:100%;max-width:440px;box-shadow:0 24px 64px rgba(0,0,0,0.4);animation:fadeUp 0.25s ease both;}

    .badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;letter-spacing:0.04em;}
    .dot-pulse{width:6px;height:6px;border-radius:50%;display:inline-block;animation:pulse 1.5s ease-in-out infinite;}
    .dot-solid{width:6px;height:6px;border-radius:50%;display:inline-block;}
    .avatar{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;font-family:'Syne',sans-serif;flex-shrink:0;}
    .section-title{font-family:'Syne',sans-serif;font-size:22px;font-weight:800;color:${isDark?"#F0C38E":"#312C51"};letter-spacing:-0.01em;margin-bottom:4px;}
    .section-sub{font-size:13px;color:${t.textSoft};}
    ::-webkit-scrollbar{width:5px;height:5px;}
    ::-webkit-scrollbar-track{background:${t.surface2};}
    ::-webkit-scrollbar-thumb{background:${t.border};border-radius:3px;}
    .toast-wrap{position:fixed;bottom:24px;right:24px;z-index:9999;animation:slideUp 0.3s cubic-bezier(0.23,1,0.32,1) both;}
    .orb{position:fixed;border-radius:50%;pointer-events:none;transition:all 0.6s;}
  `;

  // ── Sub-components ──────────────────────────────────────────────────────────
  const Badge = ({ status }) => {
    const s = STATUS[status]||STATUS.pending;
    const c = isDark ? s.dark : s.light;
    return (
      <span className="badge" style={{ background:c.bg, color:c.color, border:`1px solid ${c.border}` }}>
        {s.pulse ? <span className="dot-pulse" style={{ background:c.dot }}/> : <span className="dot-solid" style={{ background:c.dot }}/>}
        {s.label}
      </span>
    );
  };

  const ThemeSwitcher = () => (
    <div style={{ display:"flex",gap:2,background:"rgba(0,0,0,0.14)",borderRadius:8,padding:3 }}>
      {[["light","☀️"],["system","⚙️"],["dark","🌙"]].map(([m,ic]) => (
        <button key={m} className={`theme-btn ${themeMode===m?"act":""}`} onClick={()=>{ setThemeMode(m); triggerFlow(); }}>
          {ic} {m.charAt(0).toUpperCase()+m.slice(1)}
        </button>
      ))}
    </div>
  );

  const StatsRow = ({ base, idx=0 }) => {
    const c = counts(base);
    return (
      <div style={{ display:"flex",gap:14,marginBottom:22,flexWrap:"wrap" }}>
        {[{l:"Total",v:c.all,ac:t.purple,ic:"📁"},{l:"Pending",v:c.pending,ac:"#B87A00",ic:"⏳"},{l:"Approved",v:c.approved,ac:isDark?"#B8B0E8":"#2A2060",ic:"✅"},{l:"Rejected",v:c.rejected,ac:"#B05050",ic:"❌"}].map((s,i)=>(
          <div key={s.l} className="card" style={{ flex:1,minWidth:120,padding:"16px 18px",...wf(idx+i) }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
              <div>
                <div style={{ fontFamily:"'Syne',sans-serif",fontSize:30,fontWeight:800,color:s.ac,lineHeight:1 }}>{s.v}</div>
                <div style={{ fontSize:10,fontWeight:700,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.08em",marginTop:3 }}>{s.l}</div>
              </div>
              <span style={{ fontSize:18 }}>{s.ic}</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const RecordsTable = ({ rows, showCompany=false, canAct=false, canCancel=false }) => {
    const visible = filtered(rows);
    return (
      <div className="card" style={{ overflow:"hidden" }}>
        <div style={{ padding:"14px 18px",borderBottom:`1px solid ${t.border}`,display:"flex",gap:10,alignItems:"center",flexWrap:"wrap" }}>
          <input className="inp" placeholder="Search name or leave type…" value={search} onChange={e=>setSearch(e.target.value)} style={{ maxWidth:230 }}/>
          <div style={{ display:"flex",gap:7,flex:1,flexWrap:"wrap" }}>
            {["all","pending","approved","rejected","cancelled"].map(f=>(
              <button key={f} className={`pill ${filter===f?"act":""}`} onClick={()=>setFilter(f)}>
                {f.charAt(0).toUpperCase()+f.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn btn-gold" onClick={()=>exportCSV(visible)} style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,padding:"8px 14px" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export
          </button>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table>
            <thead>
              <tr>
                {["ID", showCompany?"Company":null, "Employee","Type","Dates","Days","Status","Submitted",(canAct||canCancel)?"Actions":null]
                  .filter(Boolean).map(h=><th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {visible.length===0
                ? <tr><td colSpan={9} style={{ textAlign:"center",padding:"44px",color:t.textSoft }}>No records found</td></tr>
                : visible.map((r,i) => {
                    const s = STATUS[r.status]||STATUS.pending;
                    const sc = isDark ? s.dark : s.light;
                    return (
                      <tr key={r.id} style={{ borderLeft:`3px solid ${sc.border}`,...wf(4+i) }}>
                        <td style={{ fontFamily:"monospace",fontSize:10,color:t.textSoft }}>{r.id}</td>
                        {showCompany && <td style={{ fontWeight:600,color:isDark?"#F0C38E":t.purple,fontSize:12 }}>{companies.find(c=>c.id===r.companyId)?.name||"—"}</td>}
                        <td style={{ fontWeight:700,color:t.text }}>{r.employee}</td>
                        <td style={{ fontSize:12 }}>{r.type}</td>
                        <td style={{ whiteSpace:"nowrap",fontSize:12 }}>{fmt(r.start)}{r.start!==r.end?` – ${fmt(r.end)}`:""}</td>
                        <td style={{ textAlign:"center",fontWeight:700,color:isDark?"#F0C38E":t.purple }}>{r.days}</td>
                        <td><Badge status={r.status}/></td>
                        <td style={{ whiteSpace:"nowrap",fontSize:11,color:t.textSoft }}>{fmt(r.submitted)}</td>
                        {(canAct||canCancel) && (
                          <td>
                            {canAct && r.status==="pending" && (
                              <div style={{ display:"flex",gap:5 }}>
                                <button className="btn btn-sm btn-approve" onClick={()=>updateStatus(r.id,"approved")}>Approve</button>
                                <button className="btn btn-sm btn-reject"  onClick={()=>updateStatus(r.id,"rejected")}>Reject</button>
                              </div>
                            )}
                            {canCancel && r.status==="pending" && (
                              <button className="btn btn-danger" onClick={()=>updateStatus(r.id,"cancelled")}>Cancel</button>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })
              }
            </tbody>
          </table>
        </div>
        {visible.length>0 && (
          <div style={{ padding:"9px 18px",borderTop:`1px solid ${t.border}`,fontSize:11,color:t.textSoft }}>
            Showing {visible.length} of {rows.length} records
          </div>
        )}
      </div>
    );
  };

  // ─── LOGIN ─────────────────────────────────────────────────────────────────
  if (screen==="login") return (
    <div className="app" style={{ display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh",padding:20,overflow:"hidden",position:"relative" }}>
      <style>{css}</style>
      <div className="orb" style={{ width:480,height:480,top:"-20%",right:"-10%",background:`radial-gradient(circle,${isDark?"rgba(72,66,109,0.45)":"rgba(72,66,109,0.06)"} 0%,transparent 70%)` }}/>
      <div className="orb" style={{ width:320,height:320,bottom:"-16%",left:"-8%",background:`radial-gradient(circle,${isDark?"rgba(240,195,142,0.14)":"rgba(240,195,142,0.09)"} 0%,transparent 70%)` }}/>

      <div style={{ width:"100%",maxWidth:500,position:"relative",zIndex:1 }}>
        {/* Brand */}
        <div style={{ textAlign:"center",marginBottom:32,...wf(0) }}>
          <div style={{ width:60,height:60,background:"linear-gradient(135deg,#48426D,#312C51)",borderRadius:18,display:"inline-flex",alignItems:"center",justifyContent:"center",marginBottom:14,boxShadow:"0 8px 28px rgba(49,44,81,0.42)" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#F0C38E" strokeWidth="2.2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div style={{ fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:800,letterSpacing:"-0.02em",color:isDark?"#F0EBF8":t.purpleDk }}>Pealar</div>
          <div style={{ fontSize:11,fontWeight:600,color:t.textSoft,marginTop:4,letterSpacing:"0.12em",textTransform:"uppercase" }}>HR Management Platform</div>
        </div>

        <div className="card" style={{ padding:28,...wf(1) }}>
          {/* Role */}
          <div style={{ marginBottom:20 }}>
            <label className="lbl">I am a</label>
            <div style={{ display:"flex",gap:10 }}>
              {[["pealar","🛡️","Pealar Admin","Full platform access"],["hr","👔","Company HR","Manage your team"],["employee","👤","Employee","Submit & track leave"]].map(([r,ic,lbl,sub])=>(
                <div key={r} onClick={()=>{ setLRole(r); setLCoId(""); setLErr(""); }}
                  style={{ flex:1,cursor:"pointer",border:`2px solid ${lRole===r?isDark?"#F0C38E":"#48426D":t.border}`,borderRadius:12,padding:"13px 8px",background:lRole===r?(isDark?"rgba(240,195,142,0.08)":t.surface2):t.surface,transition:"all 0.18s",textAlign:"center" }}>
                  <div style={{ fontSize:20,marginBottom:5 }}>{ic}</div>
                  <div style={{ fontFamily:"'Syne',sans-serif",fontSize:12,fontWeight:700,color:lRole===r?(isDark?"#F0C38E":t.purpleDk):t.text,marginBottom:2 }}>{lbl}</div>
                  <div style={{ fontSize:10,color:t.textSoft,lineHeight:1.4 }}>{sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Company */}
          {lRole && lRole!=="pealar" && (
            <div style={{ marginBottom:16,animation:"fadeUp 0.22s ease both" }}>
              <label className="lbl">Company</label>
              <select className="inp" value={lCoId} onChange={e=>{ setLCoId(e.target.value); setLErr(""); }}>
                <option value="">— Select your company —</option>
                {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}

          {/* Name */}
          {lRole && (
            <div style={{ marginBottom:18,animation:"fadeUp 0.22s ease both" }}>
              <label className="lbl">Your Name</label>
              <input className={`inp ${lErr?"inp-err":""}`} placeholder="Enter your full name"
                value={lName} onChange={e=>{ setLName(e.target.value); setLErr(""); }}
                onKeyDown={e=>e.key==="Enter"&&handleLogin()}/>
            </div>
          )}

          {lErr && <div className="err-txt" style={{ marginBottom:12 }}>{lErr}</div>}
          <button className="btn btn-primary" onClick={handleLogin} style={{ width:"100%",padding:"12px",fontSize:15 }}>Sign In →</button>
        </div>

        <div style={{ display:"flex",justifyContent:"center",marginTop:18,...wf(2) }}>
          <ThemeSwitcher/>
        </div>
      </div>
    </div>
  );

  // ─── APP ────────────────────────────────────────────────────────────────────
  const allTabs = {
    pealar:   [["dashboard","📋 Records"],["companies","🏢 Companies"],["request","＋ New"]],
    hr:       [["dashboard","📋 Records"],["team","👥 Team"],["request","＋ New"]],
    employee: [["request","＋ New Request"],["my","📋 My Requests"]],
  };
  const myTabs = allTabs[role]||[];

  return (
    <div className="app">
      <style>{css}</style>
      <div className="orb" style={{ width:450,height:450,top:"-18%",right:"-10%",zIndex:0,background:`radial-gradient(circle,${isDark?"rgba(72,66,109,0.28)":"rgba(72,66,109,0.04)"} 0%,transparent 70%)` }}/>

      {/* ── Header ── */}
      <header style={{ background:t.hdrBg,padding:"0 22px",position:"sticky",top:0,zIndex:200,boxShadow:`0 2px 20px rgba(0,0,0,${isDark?0.5:0.18})`,...wf(0) }}>
        <div style={{ maxWidth:1300,margin:"0 auto",display:"flex",alignItems:"center",height:58,gap:14 }}>

          {/* Logo */}
          <div style={{ display:"flex",alignItems:"center",gap:9,flexShrink:0 }}>
            <div style={{ width:30,height:30,background:"rgba(240,195,142,0.15)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F0C38E" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>
            </div>
            <span style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:"#F0C38E",letterSpacing:"-0.01em" }}>Pealar</span>
            {!isPealar && currentCo && <span style={{ fontSize:11,color:"rgba(240,195,142,0.45)",marginLeft:4 }}>· {currentCo.name}</span>}
            <span style={{ background:"rgba(240,195,142,0.13)",color:"#F0C38E",fontSize:9,fontWeight:700,letterSpacing:"0.1em",padding:"2px 7px",borderRadius:4,textTransform:"uppercase" }}>
              {isPealar?"Admin":isHR?"HR":"Employee"}
            </span>
          </div>

          {/* Nav */}
          <nav style={{ display:"flex",height:"100%",gap:1,flex:1,overflow:"hidden" }}>
            {myTabs.map(([key,lbl])=>(
              <button key={key} className={`nav-tab ${tab===key?"act":""}`} onClick={()=>setTab(key)}>{lbl}</button>
            ))}
          </nav>

          {/* Right */}
          <div style={{ display:"flex",alignItems:"center",gap:10,flexShrink:0 }}>
            <ThemeSwitcher/>
            <div className="divider-v"/>
            <div style={{ display:"flex",alignItems:"center",gap:7 }}>
              <div className="avatar" style={{ background:"linear-gradient(135deg,#F0C38E,#F1AA9B)",color:"#312C51" }}>{initials(userName)}</div>
              <span style={{ fontSize:12,fontWeight:600,color:"rgba(240,195,142,0.8)",maxWidth:110,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{userName}</span>
            </div>
            <div className="divider-v"/>
            <div style={{ position:"relative" }}>
              <button className={`close-tab-btn ${closeArmed?"armed":""}`} onClick={handleClose}
                onMouseLeave={()=>{ if(!closeArmed){ if(closeRef.current) clearTimeout(closeRef.current); } }}
                title={closeArmed?"Click again to sign out":"Sign out"}>✕</button>
              {closeArmed && <div className="close-tooltip">Click again to sign out</div>}
            </div>
          </div>
        </div>
      </header>

      {/* ── Body ── */}
      <main style={{ maxWidth:1300,margin:"0 auto",padding:"26px 20px",position:"relative",zIndex:1 }}>

        {/* ══ PEALAR ADMIN: RECORDS ══ */}
        {isPealar && tab==="dashboard" && (
          <div className="fade-in">
            <div style={{ marginBottom:18 }}>
              <div className="section-title">Leave Records</div>
              <div className="section-sub">Viewing all client companies on the Pealar platform</div>
            </div>
            <div style={{ display:"flex",gap:8,marginBottom:18,flexWrap:"wrap" }}>
              <button className={`co-pill ${viewCoId==="all"?"act":""}`} onClick={()=>setViewCoId("all")}>All Companies</button>
              {companies.map(c=>(
                <button key={c.id} className={`co-pill ${viewCoId===c.id?"act":""}`} onClick={()=>setViewCoId(c.id)}>{c.name}</button>
              ))}
            </div>
            <StatsRow base={adminBase} idx={0}/>
            <RecordsTable rows={adminBase} showCompany={viewCoId==="all"} canAct={true}/>
          </div>
        )}

        {/* ══ PEALAR ADMIN: COMPANIES ══ */}
        {isPealar && tab==="companies" && (
          <div className="fade-in">
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22 }}>
              <div>
                <div className="section-title">Client Companies</div>
                <div className="section-sub">{companies.length} active client{companies.length!==1?"s":""} on Pealar</div>
              </div>
              <button className="btn btn-gold" onClick={()=>setAddCoOpen(true)} style={{ display:"flex",alignItems:"center",gap:6 }}>
                ＋ Add Company
              </button>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14 }}>
              {companies.map((co,i) => {
                const cr = coRecs(co.id); const cc = counts(cr); const ce = coEmps(co.id);
                return (
                  <div key={co.id} className="card card-hover" style={{ padding:"20px 22px",...wf(i+1) }}>
                    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14 }}>
                      <div>
                        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:800,color:t.text,marginBottom:2 }}>{co.name}</div>
                        <div style={{ fontSize:11,color:t.textSoft }}>{co.industry} · Client since {co.since}</div>
                      </div>
                      <div style={{ background:isDark?"rgba(240,195,142,0.1)":"#F8F4FF",borderRadius:8,padding:"5px 9px",textAlign:"center",border:`1px solid ${t.border}` }}>
                        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:isDark?"#F0C38E":t.purple }}>{ce.length}</div>
                        <div style={{ fontSize:8,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.06em" }}>Staff</div>
                      </div>
                    </div>
                    <div style={{ display:"flex",gap:8,marginBottom:14 }}>
                      {[{l:"Total",v:cc.all},{l:"Pending",v:cc.pending},{l:"Approved",v:cc.approved}].map(s=>(
                        <div key={s.l} style={{ flex:1,textAlign:"center",padding:"7px 4px",background:t.surface2,borderRadius:8,border:`1px solid ${t.border}` }}>
                          <div style={{ fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:700,color:t.textMid }}>{s.v}</div>
                          <div style={{ fontSize:9,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.06em" }}>{s.l}</div>
                        </div>
                      ))}
                    </div>
                    <button className="btn btn-ghost" onClick={()=>{ setViewCoId(co.id); setTab("dashboard"); }} style={{ width:"100%",fontSize:12,padding:"8px" }}>
                      View Records →
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══ PEALAR ADMIN: NEW REQUEST ══ */}
        {isPealar && tab==="request" && (
          <div className="fade-in" style={{ maxWidth:540 }}>
            <div className="card" style={{ padding:28,...wf(1) }}>
              <div style={{ marginBottom:22 }}>
                <div className="section-title">Submit Leave Request</div>
                <div className="section-sub">Submit on behalf of any employee across any client company.</div>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
                <div>
                  <label className="lbl">Company</label>
                  <select className="inp" value={leaveForm.coId} onChange={e=>setLeaveForm(f=>({...f,coId:e.target.value}))}>
                    <option value="">— Select company —</option>
                    {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="lbl">Employee Name</label>
                  <input className="inp" placeholder="Employee full name" value={leaveForm.empName}
                    onChange={e=>setLeaveForm(f=>({...f,empName:e.target.value}))}/>
                </div>
                <div>
                  <label className="lbl">Leave Type</label>
                  <select className="inp" value={leaveForm.type} onChange={e=>setLeaveForm(f=>({...f,type:e.target.value}))}>
                    {LEAVE_TYPES.map(lt=><option key={lt}>{lt}</option>)}
                  </select>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                  <div>
                    <label className="lbl">Start Date</label>
                    <input type="date" className={`inp ${leaveErr.start?"inp-err":""}`} value={leaveForm.start}
                      onChange={e=>{setLeaveForm(f=>({...f,start:e.target.value}));setLeaveErr(er=>({...er,start:""}));}}/>
                    {leaveErr.start&&<div className="err-txt">{leaveErr.start}</div>}
                  </div>
                  <div>
                    <label className="lbl">End Date</label>
                    <input type="date" className={`inp ${leaveErr.end?"inp-err":""}`} value={leaveForm.end}
                      onChange={e=>{setLeaveForm(f=>({...f,end:e.target.value}));setLeaveErr(er=>({...er,end:""}));}}/>
                    {leaveErr.end&&<div className="err-txt">{leaveErr.end}</div>}
                  </div>
                </div>
                {leaveForm.start&&leaveForm.end&&leaveForm.end>=leaveForm.start&&(
                  <div style={{ background:isDark?"rgba(240,195,142,0.08)":"#FFF8EE",border:`1px solid ${isDark?"rgba(240,195,142,0.2)":"#F0D8A8"}`,borderRadius:9,padding:"9px 13px",display:"flex",alignItems:"center",gap:7 }}>
                    <span>📅</span>
                    <span style={{ fontSize:13,color:isDark?"#F0C38E":t.purple,fontWeight:700 }}>{dBetween(leaveForm.start,leaveForm.end)} day{dBetween(leaveForm.start,leaveForm.end)!==1?"s":""}</span>
                    <span style={{ fontSize:12,color:t.textSoft }}>· {fmt(leaveForm.start)} → {fmt(leaveForm.end)}</span>
                  </div>
                )}
                <div>
                  <label className="lbl">Reason</label>
                  <textarea className={`inp ${leaveErr.reason?"inp-err":""}`} rows={3} placeholder="Brief reason…"
                    value={leaveForm.reason} onChange={e=>{setLeaveForm(f=>({...f,reason:e.target.value}));setLeaveErr(er=>({...er,reason:""}));}}
                    style={{ resize:"vertical",lineHeight:1.6 }}/>
                  {leaveErr.reason&&<div className="err-txt">{leaveErr.reason}</div>}
                </div>
                <button className="btn btn-primary" onClick={handleLeaveSubmit} style={{ padding:"12px",fontSize:15 }}>Submit Request →</button>
              </div>
            </div>
          </div>
        )}

        {/* ══ HR MANAGER: RECORDS ══ */}
        {isHR && tab==="dashboard" && (
          <div className="fade-in">
            <div style={{ marginBottom:18 }}>
              <div className="section-title">{currentCo?.name}</div>
              <div className="section-sub">Leave records for your company</div>
            </div>
            <StatsRow base={coRecs(userCoId)} idx={0}/>
            <RecordsTable rows={coRecs(userCoId)} canAct={true}/>
          </div>
        )}

        {/* ══ HR MANAGER: TEAM ══ */}
        {isHR && tab==="team" && (
          <div className="fade-in">
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22 }}>
              <div>
                <div className="section-title">Team Members</div>
                <div className="section-sub">{coEmps(userCoId).length} people at {currentCo?.name}</div>
              </div>
              <button className="btn btn-gold" onClick={()=>setAddEmpOpen(true)} style={{ display:"flex",alignItems:"center",gap:6 }}>
                ＋ Add Employee
              </button>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:12 }}>
              {coEmps(userCoId).map((emp,i) => {
                const er = records.filter(r=>r.employee===emp.name&&r.companyId===userCoId);
                const colors = [["#48426D,#312C51","#F0C38E"],["#F0C38E,#F1AA9B","#312C51"],["#312C51,#48426D","#F0C38E"]];
                const [grad,col] = colors[i%3];
                return (
                  <div key={emp.id} className="card" style={{ padding:"16px 18px",display:"flex",alignItems:"center",gap:12,...wf(i+1) }}>
                    <div className="avatar" style={{ background:`linear-gradient(135deg,${grad})`,color:col,width:38,height:38,fontSize:13 }}>{initials(emp.name)}</div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <div style={{ fontWeight:700,color:t.text,fontSize:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{emp.name}</div>
                      <div style={{ fontSize:11,color:t.textSoft,marginTop:2 }}>
                        {emp.role==="hr"?"HR Manager":"Employee"} · {er.length} request{er.length!==1?"s":""}
                      </div>
                    </div>
                    {emp.role!=="hr" && (
                      <button className="btn btn-danger" onClick={()=>handleRemoveEmployee(emp.id)} title="Remove">✕</button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ══ HR MANAGER: NEW REQUEST ══ */}
        {isHR && tab==="request" && (
          <div className="fade-in" style={{ maxWidth:540 }}>
            <div className="card" style={{ padding:28,...wf(1) }}>
              <div style={{ marginBottom:22 }}>
                <div className="section-title">New Leave Request</div>
                <div className="section-sub">Submit on behalf of a team member at {currentCo?.name}.</div>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
                <div>
                  <label className="lbl">Employee Name</label>
                  <select className="inp" value={leaveForm.empName} onChange={e=>setLeaveForm(f=>({...f,empName:e.target.value}))}>
                    <option value="">— Select employee —</option>
                    {coEmps(userCoId).map(e=><option key={e.id} value={e.name}>{e.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="lbl">Leave Type</label>
                  <select className="inp" value={leaveForm.type} onChange={e=>setLeaveForm(f=>({...f,type:e.target.value}))}>
                    {LEAVE_TYPES.map(lt=><option key={lt}>{lt}</option>)}
                  </select>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                  <div>
                    <label className="lbl">Start Date</label>
                    <input type="date" className={`inp ${leaveErr.start?"inp-err":""}`} value={leaveForm.start}
                      onChange={e=>{setLeaveForm(f=>({...f,start:e.target.value}));setLeaveErr(er=>({...er,start:""}));}}/>
                    {leaveErr.start&&<div className="err-txt">{leaveErr.start}</div>}
                  </div>
                  <div>
                    <label className="lbl">End Date</label>
                    <input type="date" className={`inp ${leaveErr.end?"inp-err":""}`} value={leaveForm.end}
                      onChange={e=>{setLeaveForm(f=>({...f,end:e.target.value}));setLeaveErr(er=>({...er,end:""}));}}/>
                    {leaveErr.end&&<div className="err-txt">{leaveErr.end}</div>}
                  </div>
                </div>
                {leaveForm.start&&leaveForm.end&&leaveForm.end>=leaveForm.start&&(
                  <div style={{ background:isDark?"rgba(240,195,142,0.08)":"#FFF8EE",border:`1px solid ${isDark?"rgba(240,195,142,0.2)":"#F0D8A8"}`,borderRadius:9,padding:"9px 13px",display:"flex",alignItems:"center",gap:7 }}>
                    <span>📅</span>
                    <span style={{ fontSize:13,color:isDark?"#F0C38E":t.purple,fontWeight:700 }}>{dBetween(leaveForm.start,leaveForm.end)} day{dBetween(leaveForm.start,leaveForm.end)!==1?"s":""}</span>
                    <span style={{ fontSize:12,color:t.textSoft }}>· {fmt(leaveForm.start)} → {fmt(leaveForm.end)}</span>
                  </div>
                )}
                <div>
                  <label className="lbl">Reason</label>
                  <textarea className={`inp ${leaveErr.reason?"inp-err":""}`} rows={3} placeholder="Brief reason for leave…"
                    value={leaveForm.reason} onChange={e=>{setLeaveForm(f=>({...f,reason:e.target.value}));setLeaveErr(er=>({...er,reason:""}));}}
                    style={{ resize:"vertical",lineHeight:1.6 }}/>
                  {leaveErr.reason&&<div className="err-txt">{leaveErr.reason}</div>}
                </div>
                <button className="btn btn-primary" onClick={handleLeaveSubmit} style={{ padding:"12px",fontSize:15 }}>Submit Request →</button>
              </div>
            </div>
          </div>
        )}

        {/* ══ EMPLOYEE: NEW REQUEST ══ */}
        {isEmp && tab==="request" && (
          <div className="fade-in" style={{ maxWidth:540 }}>
            <div style={{ display:"flex",gap:12,marginBottom:20 }}>
              {[{l:"Requests",v:myRecords.length,c:t.purple},{l:"Pending",v:myRecords.filter(r=>r.status==="pending").length,c:"#B87A00"},{l:"Approved",v:myRecords.filter(r=>r.status==="approved").length,c:isDark?"#B8B0E8":"#2A2060"}].map((s,i)=>(
                <div key={s.l} className="card" style={{ flex:1,padding:"13px 15px",...wf(i+1) }}>
                  <div style={{ fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,color:s.c }}>{s.v}</div>
                  <div style={{ fontSize:10,fontWeight:700,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.07em",marginTop:2 }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div className="card" style={{ padding:28,...wf(4) }}>
              <div style={{ marginBottom:22 }}>
                <div className="section-title">New Leave Request</div>
                <div className="section-sub">Your request at {currentCo?.name} goes to your HR manager for review.</div>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
                <div>
                  <label className="lbl">Leave Type</label>
                  <select className="inp" value={leaveForm.type} onChange={e=>setLeaveForm(f=>({...f,type:e.target.value}))}>
                    {LEAVE_TYPES.map(lt=><option key={lt}>{lt}</option>)}
                  </select>
                </div>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                  <div>
                    <label className="lbl">Start Date</label>
                    <input type="date" className={`inp ${leaveErr.start?"inp-err":""}`} value={leaveForm.start}
                      onChange={e=>{setLeaveForm(f=>({...f,start:e.target.value}));setLeaveErr(er=>({...er,start:""}));}}/>
                    {leaveErr.start&&<div className="err-txt">{leaveErr.start}</div>}
                  </div>
                  <div>
                    <label className="lbl">End Date</label>
                    <input type="date" className={`inp ${leaveErr.end?"inp-err":""}`} value={leaveForm.end}
                      onChange={e=>{setLeaveForm(f=>({...f,end:e.target.value}));setLeaveErr(er=>({...er,end:""}));}}/>
                    {leaveErr.end&&<div className="err-txt">{leaveErr.end}</div>}
                  </div>
                </div>
                {leaveForm.start&&leaveForm.end&&leaveForm.end>=leaveForm.start&&(
                  <div style={{ background:isDark?"rgba(240,195,142,0.08)":"#FFF8EE",border:`1px solid ${isDark?"rgba(240,195,142,0.2)":"#F0D8A8"}`,borderRadius:9,padding:"9px 13px",display:"flex",alignItems:"center",gap:7 }}>
                    <span>📅</span>
                    <span style={{ fontSize:13,color:isDark?"#F0C38E":t.purple,fontWeight:700 }}>{dBetween(leaveForm.start,leaveForm.end)} day{dBetween(leaveForm.start,leaveForm.end)!==1?"s":""}</span>
                    <span style={{ fontSize:12,color:t.textSoft }}>· {fmt(leaveForm.start)} → {fmt(leaveForm.end)}</span>
                  </div>
                )}
                <div>
                  <label className="lbl">Reason</label>
                  <textarea className={`inp ${leaveErr.reason?"inp-err":""}`} rows={3} placeholder="Brief reason for leave…"
                    value={leaveForm.reason} onChange={e=>{setLeaveForm(f=>({...f,reason:e.target.value}));setLeaveErr(er=>({...er,reason:""}));}}
                    style={{ resize:"vertical",lineHeight:1.6 }}/>
                  {leaveErr.reason&&<div className="err-txt">{leaveErr.reason}</div>}
                </div>
                <button className="btn btn-primary" onClick={handleLeaveSubmit} style={{ padding:"12px",fontSize:15 }}>Submit Request →</button>
              </div>
            </div>
          </div>
        )}

        {/* ══ EMPLOYEE: MY REQUESTS ══ */}
        {isEmp && tab==="my" && (
          <div className="fade-in">
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
              <div>
                <div className="section-title">My Leave History</div>
                <div className="section-sub">Your requests at {currentCo?.name}</div>
              </div>
              <button className="btn btn-primary" onClick={()=>setTab("request")} style={{ fontSize:13,padding:"9px 17px" }}>+ New Request</button>
            </div>
            {myRecords.length===0
              ? (
                <div className="card" style={{ padding:"56px 24px",textAlign:"center" }}>
                  <div style={{ fontSize:38,marginBottom:12 }}>📭</div>
                  <div style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:700,color:t.textSoft }}>No requests yet</div>
                  <div style={{ fontSize:13,color:t.textSoft,marginTop:6 }}>Submit your first leave request to get started.</div>
                  <button className="btn btn-primary" onClick={()=>setTab("request")} style={{ marginTop:18,padding:"11px 22px" }}>Submit Request</button>
                </div>
              )
              : myRecords.map((r,i) => {
                  const s = STATUS[r.status]||STATUS.pending;
                  const sc = isDark?s.dark:s.light;
                  return (
                    <div key={r.id} className="card" style={{ padding:"15px 18px",display:"flex",alignItems:"center",gap:16,flexWrap:"wrap",marginBottom:10,borderLeft:`4px solid ${sc.border}`,...wf(i+1) }}>
                      <div style={{ minWidth:60 }}>
                        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:800,color:t.purple,lineHeight:1 }}>{r.days}</div>
                        <div style={{ fontSize:9,fontWeight:700,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.07em" }}>days</div>
                      </div>
                      <div style={{ width:1,height:40,background:t.border }}/>
                      <div style={{ flex:1,minWidth:0 }}>
                        <div style={{ fontSize:14,fontWeight:700,color:t.text }}>{r.type}</div>
                        <div style={{ fontSize:12,color:t.textSoft,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{fmt(r.start)}{r.start!==r.end?` – ${fmt(r.end)}`:""} · {r.reason}</div>
                      </div>
                      <div style={{ textAlign:"right",display:"flex",flexDirection:"column",gap:5,alignItems:"flex-end" }}>
                        <Badge status={r.status}/>
                        {r.status==="pending" && <button className="btn btn-danger" style={{ fontSize:11 }} onClick={()=>updateStatus(r.id,"cancelled")}>Cancel</button>}
                        <div style={{ fontSize:10,color:t.textSoft }}>Submitted {fmt(r.submitted)}</div>
                      </div>
                    </div>
                  );
                })
            }
          </div>
        )}
      </main>

      {/* ── Add Company Modal ── */}
      {addCoOpen && (
        <div className="modal-overlay" onClick={()=>setAddCoOpen(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"'Syne',sans-serif",fontSize:19,fontWeight:800,color:isDark?"#F0C38E":t.purpleDk,marginBottom:5 }}>Add Client Company</div>
            <div style={{ fontSize:13,color:t.textSoft,marginBottom:22 }}>The company will appear immediately on the platform.</div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              <div>
                <label className="lbl">Company Name</label>
                <input className={`inp ${coErr.name?"inp-err":""}`} placeholder="e.g. Acme Corp Ltd" value={coForm.name}
                  onChange={e=>{setCoForm(f=>({...f,name:e.target.value}));setCoErr(er=>({...er,name:""}));}}/>
                {coErr.name&&<div className="err-txt">{coErr.name}</div>}
              </div>
              <div>
                <label className="lbl">Industry</label>
                <input className={`inp ${coErr.industry?"inp-err":""}`} placeholder="e.g. Technology, Finance, Retail" value={coForm.industry}
                  onChange={e=>{setCoForm(f=>({...f,industry:e.target.value}));setCoErr(er=>({...er,industry:""}));}}/>
                {coErr.industry&&<div className="err-txt">{coErr.industry}</div>}
              </div>
              <div style={{ display:"flex",gap:10,marginTop:4 }}>
                <button className="btn btn-ghost" onClick={()=>setAddCoOpen(false)} style={{ flex:1,padding:"11px" }}>Cancel</button>
                <button className="btn btn-primary" onClick={handleAddCompany} style={{ flex:2,padding:"11px" }}>Add Company →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Employee Modal ── */}
      {addEmpOpen && (
        <div className="modal-overlay" onClick={()=>setAddEmpOpen(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"'Syne',sans-serif",fontSize:19,fontWeight:800,color:isDark?"#F0C38E":t.purpleDk,marginBottom:5 }}>Add Team Member</div>
            <div style={{ fontSize:13,color:t.textSoft,marginBottom:22 }}>Adding to {currentCo?.name}</div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              <div>
                <label className="lbl">Full Name</label>
                <input className={`inp ${empErr.name?"inp-err":""}`} placeholder="Employee full name" value={empForm.name}
                  onChange={e=>{setEmpForm(f=>({...f,name:e.target.value}));setEmpErr(er=>({...er,name:""}));}}/>
                {empErr.name&&<div className="err-txt">{empErr.name}</div>}
              </div>
              <div>
                <label className="lbl">Role</label>
                <select className="inp" value={empForm.role} onChange={e=>setEmpForm(f=>({...f,role:e.target.value}))}>
                  <option value="employee">Employee</option>
                  <option value="hr">HR Manager</option>
                </select>
              </div>
              <div style={{ display:"flex",gap:10,marginTop:4 }}>
                <button className="btn btn-ghost" onClick={()=>setAddEmpOpen(false)} style={{ flex:1,padding:"11px" }}>Cancel</button>
                <button className="btn btn-primary" onClick={handleAddEmployee} style={{ flex:2,padding:"11px" }}>Add Member →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className="toast-wrap">
          <div style={{ background:toast.type==="err"?(isDark?"#2A1414":"#FFF0EE"):(isDark?"#1A1428":"#F5F0FF"),
            color:toast.type==="err"?(isDark?"#F1AA9B":"#8B2E24"):(isDark?"#F0C38E":"#48426D"),
            border:`1px solid ${toast.type==="err"?(isDark?"rgba(241,170,155,0.3)":"#F1C0B8"):(isDark?"rgba(240,195,142,0.25)":"#DDD8EC")}`,
            padding:"11px 18px",borderRadius:12,fontSize:14,fontWeight:500,
            boxShadow:"0 6px 28px rgba(0,0,0,0.2)",display:"flex",alignItems:"center",gap:8 }}>
            <span>{toast.type==="err"?"⚠️":"✓"}</span> {toast.msg}
          </div>
        </div>
      )}
    </div>
  );
>>>>>>> 6f2722425078d4713a1add556c51bf646a047afc
}