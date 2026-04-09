import { useState, useEffect, useCallback, useRef, useMemo } from "react";

// ─── Auth ─────────────────────────────────────────────────────────────────────
const hashPass = (p) => btoa(unescape(encodeURIComponent(p + "_pl_salt")));
const PEALAR_LOGO = "data:image/png;base64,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";

const ADMIN_ACCOUNT = { id:"pealar_admin", username:"pealar.admin", passwordHash:hashPass("Pealar@2026"), role:"pealar", name:"Pealar Admin", companyId:null };

// ─── Defaults ─────────────────────────────────────────────────────────────────
const DEFAULT_BALANCES = { "Annual Leave":21, "Sick Leave":10, "Personal Leave":3, "Study Leave":5, "Maternity / Paternity":90, "Compassionate Leave":3, "Unpaid Leave":999 };
const LEAVE_TYPES = Object.keys(DEFAULT_BALANCES);

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_COMPANIES = [
  { id:"co_pealar", name:"Pealar Consultancy", industry:"HR Consulting", since:"2026-04", balances:{ ...DEFAULT_BALANCES } },
];
const SEED_ACCOUNTS = [
  ADMIN_ACCOUNT,
  { id:"hr_acc_pealar", username:"hr.pealar", passwordHash:hashPass("PealarHR@2026"), role:"hr", name:"Pealar HR Manager", companyId:"co_pealar" },
];
const SEED_RECORDS = [];

// ─── Status ───────────────────────────────────────────────────────────────────
const STATUS = {
  pending:   { label:"Pending",   pulse:true,
    l:{ bg:"#FFF8E6",color:"#7A5000",dot:"#F0C38E",border:"#F0C38E",row:"rgba(240,195,142,0.07)",cal:"#F0C38E" },
    d:{ bg:"rgba(240,195,142,0.13)",color:"#F0C38E",dot:"#F0C38E",border:"rgba(240,195,142,0.5)",row:"rgba(240,195,142,0.05)",cal:"#C8960A" } },
  approved:  { label:"Approved",  pulse:false,
    l:{ bg:"#ECEEFF",color:"#2A2060",dot:"#48426D",border:"#9890D0",row:"rgba(72,66,109,0.04)",cal:"#48426D" },
    d:{ bg:"rgba(72,66,109,0.35)",color:"#C4BAD8",dot:"#B8B0E8",border:"rgba(184,176,232,0.4)",row:"rgba(72,66,109,0.1)",cal:"#8880C8" } },
  rejected:  { label:"Rejected",  pulse:false,
    l:{ bg:"#FFF0EE",color:"#8B2E24",dot:"#E87070",border:"#F1AA9B",row:"rgba(241,170,155,0.06)",cal:"#E87070" },
    d:{ bg:"rgba(241,170,155,0.13)",color:"#F1AA9B",dot:"#F1AA9B",border:"rgba(241,170,155,0.4)",row:"rgba(241,170,155,0.05)",cal:"#C05050" } },
  cancelled: { label:"Cancelled", pulse:false,
    l:{ bg:"#F2F2F2",color:"#777",dot:"#AAA",border:"#CCC",row:"rgba(0,0,0,0.01)",cal:"#AAA" },
    d:{ bg:"rgba(255,255,255,0.07)",color:"#888",dot:"#555",border:"rgba(255,255,255,0.15)",row:"rgba(255,255,255,0.02)",cal:"#555" } },
};

// ─── Tokens ───────────────────────────────────────────────────────────────────
const tk = (dark) => dark ? {
  bg:"#181428",surface:"#231E3A",surface2:"#2C2648",border:"#3D3660",
  purpleDk:"#312C51",purple:"#48426D",gold:"#F0C38E",blush:"#F1AA9B",
  text:"#F0EBF8",textMid:"#C4BAD8",textSoft:"#7A6FA0",
  hdrBg:"#1E1A2E",inputBg:"#2C2648",glow:"rgba(240,195,142,0.12)",
  calBg:"#231E3A",calToday:"rgba(240,195,142,0.15)",
} : {
  bg:"#F2EFF9",surface:"#FFFFFF",surface2:"#F8F5FF",border:"#E2D8F0",
  purpleDk:"#312C51",purple:"#48426D",gold:"#C8881A",blush:"#D87860",
  text:"#1A1428",textMid:"#48426D",textSoft:"#8A7FA8",
  hdrBg:"#312C51",inputBg:"#F8F5FF",glow:"rgba(240,195,142,0.08)",
  calBg:"#FFFFFF",calToday:"rgba(72,66,109,0.08)",
};

// ─── Utils ────────────────────────────────────────────────────────────────────
const genId      = (p="") => p + Math.random().toString(36).substring(2,9).toUpperCase();
const fmt        = (d) => { if(!d) return "—"; const [y,m,day]=d.split("-"); return `${day}/${m}/${y}`; };
const dBetween   = (s,e) => { if(!s||!e) return 0; return Math.max(1,Math.round((new Date(e)-new Date(s))/86400000)+1); };
const todayStr   = () => new Date().toISOString().split("T")[0];
const initials   = (n) => n.split(" ").map(w=>w[0]).join("").substring(0,2).toUpperCase();
const counts     = (arr) => ({ all:arr.length, pending:arr.filter(r=>r.status==="pending").length, approved:arr.filter(r=>r.status==="approved").length, rejected:arr.filter(r=>r.status==="rejected").length });
const usedDays   = (records, empName, companyId, type) => records.filter(r=>r.employee===empName&&r.companyId===companyId&&r.type===type&&(r.status==="approved"||r.status==="pending")).reduce((a,r)=>a+r.days,0);
const MONTHS     = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS       = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [themeMode,  setThemeMode]  = useState("light");
  const [sysDark,    setSysDark]    = useState(false);
  const [flowing,    setFlowing]    = useState(false);
  const [isMobile,   setIsMobile]   = useState(false);
  // Auth
  const [screen,     setScreen]     = useState("login");
  const [session,    setSession]    = useState(null);
  const [loginUser,  setLoginUser]  = useState("");
  const [loginPass,  setLoginPass]  = useState("");
  const [loginErr,   setLoginErr]   = useState("");
  const [showPass,   setShowPass]   = useState(false);
  // Data
  const [companies,  setCompanies]  = useState([]);
  const [accounts,   setAccounts]   = useState([]);
  const [records,    setRecords]    = useState([]);
  // Nav
  const [tab,        setTab]        = useState("dashboard");
  const [viewCoId,   setViewCoId]   = useState("all");
  const [filter,     setFilter]     = useState("all");
  const [search,     setSearch]     = useState("");
  const [calYear,    setCalYear]    = useState(new Date().getFullYear());
  const [calMonth,   setCalMonth]   = useState(new Date().getMonth());
  const [calDay,     setCalDay]     = useState(null);
  const [closeArmed, setCloseArmed] = useState(false);
  // Forms
  const [leaveForm,  setLeaveForm]  = useState({ type:LEAVE_TYPES[0],start:"",end:"",reason:"",empName:"",coId:"" });
  const [leaveErr,   setLeaveErr]   = useState({});
  const [addAccForm, setAddAccForm] = useState({ name:"",username:"",password:"",role:"employee" });
  const [addAccErr,  setAddAccErr]  = useState({});
  const [addCoForm,  setAddCoForm]  = useState({ name:"",industry:"" });
  const [addCoErr,   setAddCoErr]   = useState({});
  const [balForm,    setBalForm]    = useState(null);
  const [toast,      setToast]      = useState(null);
  // Modals
  const [modal, setModal] = useState(null); // "addAcc"|"addCo"|"balances"|"calDay"

  const toastRef = useRef(null);
  const flowRef  = useRef(null);
  const closeRef = useRef(null);

  const isDark    = themeMode==="system" ? sysDark : themeMode==="dark";
  const t         = tk(isDark);
  const isPealar  = session?.role==="pealar";
  const isHR      = session?.role==="hr";
  const isEmp     = session?.role==="employee";
  const currentCo = companies.find(c=>c.id===session?.companyId);

  // ── Boot ──
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSysDark(mq.matches);
    mq.addEventListener("change", e => setSysDark(e.matches));
    const mobileQ = window.matchMedia("(max-width: 640px)");
    setIsMobile(mobileQ.matches);
    mobileQ.addEventListener("change", e => setIsMobile(e.matches));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [co, ac, re] = await Promise.allSettled([
          window.storage.get("pl6_companies"),
          window.storage.get("pl6_accounts"),
          window.storage.get("pl6_records"),
        ]);
        setCompanies(co.status==="fulfilled"&&co.value ? JSON.parse(co.value.value) : SEED_COMPANIES);
        setAccounts (ac.status==="fulfilled"&&ac.value ? JSON.parse(ac.value.value) : SEED_ACCOUNTS);
        setRecords  (re.status==="fulfilled"&&re.value ? JSON.parse(re.value.value) : SEED_RECORDS);
      } catch {
        setCompanies(SEED_COMPANIES); setAccounts(SEED_ACCOUNTS); setRecords(SEED_RECORDS);
      }
    })();
  }, []);

  const persist = useCallback(async (co, ac, re) => {
    try {
      const tasks = [];
      if (co) tasks.push(window.storage.set("pl6_companies", JSON.stringify(co)));
      if (ac) tasks.push(window.storage.set("pl6_accounts",  JSON.stringify(ac)));
      if (re) tasks.push(window.storage.set("pl6_records",   JSON.stringify(re)));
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
  const wf = (i=0) => flowing ? { animation:`wfDrop 0.5s cubic-bezier(0.23,1,0.32,1) ${i*75}ms both` } : {};

  const showToast = (msg, type="ok") => {
    if (toastRef.current) clearTimeout(toastRef.current);
    setToast({ msg, type });
    toastRef.current = setTimeout(() => setToast(null), 3200);
  };

  // ── Login ──
  const handleLogin = () => {
    const acc = accounts.find(a => a.username===loginUser.trim() && a.passwordHash===hashPass(loginPass));
    if (!acc) { setLoginErr("Incorrect username or password"); return; }
    setSession(acc); setScreen("app"); setLoginErr("");
    setTab(acc.role==="employee" ? "request" : "dashboard");
    triggerFlow();
  };

  // ── Logout ──
  const handleClose = () => {
    if (!closeArmed) {
      setCloseArmed(true);
      if (closeRef.current) clearTimeout(closeRef.current);
      closeRef.current = setTimeout(() => setCloseArmed(false), 2800);
    } else {
      setCloseArmed(false); setSession(null); setScreen("login");
      setLoginUser(""); setLoginPass(""); triggerFlow();
    }
  };

  // ── Add Company (Pealar) ──
  const handleAddCompany = async () => {
    const e = {};
    if (!addCoForm.name.trim()) e.name="Required";
    if (!addCoForm.industry.trim()) e.industry="Required";
    setAddCoErr(e); if (Object.keys(e).length) return;
    const nc = { id:genId("co_"), name:addCoForm.name.trim(), industry:addCoForm.industry.trim(), since:todayStr().slice(0,7), balances:{...DEFAULT_BALANCES} };
    const updated = [...companies, nc];
    setCompanies(updated); await persist(updated, null, null);
    setAddCoForm({ name:"",industry:"" }); setModal(null);
    showToast(`${nc.name} added!`);
  };

  // ── Add Account ──
  const handleAddAccount = async () => {
    const e = {};
    if (!addAccForm.name.trim()) e.name="Required";
    if (!addAccForm.username.trim()) e.username="Required";
    if (!addAccForm.password.trim()) e.password="Required";
    if (addAccForm.password.length < 6) e.password="Min 6 characters";
    if (accounts.find(a=>a.username===addAccForm.username.trim())) e.username="Username already taken";
    setAddAccErr(e); if (Object.keys(e).length) return;
    const coId = isPealar ? addAccForm.coId : session.companyId;
    const na = { id:genId("acc_"), username:addAccForm.username.trim(), passwordHash:hashPass(addAccForm.password), role:addAccForm.role, name:addAccForm.name.trim(), companyId:coId };
    const updated = [...accounts, na];
    setAccounts(updated); await persist(null, updated, null);
    setAddAccForm({ name:"",username:"",password:"",role:"employee" }); setModal(null);
    showToast(`${na.name} added!`);
  };

  // ── Save Balances ──
  const handleSaveBalances = async () => {
    const updated = companies.map(c => c.id===session.companyId ? { ...c, balances:balForm } : c);
    setCompanies(updated); await persist(updated, null, null);
    setModal(null); showToast("Leave balances updated!");
  };

  // ── Submit Leave ──
  const handleLeaveSubmit = async () => {
    const e = {};
    if (!leaveForm.start) e.start="Required";
    if (!leaveForm.end)   e.end="Required";
    if (leaveForm.start && leaveForm.end && leaveForm.end < leaveForm.start) e.end="End must be after start";
    if (!leaveForm.reason.trim()) e.reason="Required";
    setLeaveErr(e); if (Object.keys(e).length) return;

    const empName = isEmp ? session.name : leaveForm.empName.trim();
    const coId    = isPealar ? leaveForm.coId : session.companyId;
    const co      = companies.find(c=>c.id===coId);
    const balance = co?.balances?.[leaveForm.type] ?? DEFAULT_BALANCES[leaveForm.type];
    const used    = usedDays(records, empName, coId, leaveForm.type);
    const days    = dBetween(leaveForm.start, leaveForm.end);

    if (leaveForm.type !== "Unpaid Leave" && used + days > balance) {
      setLeaveErr(er => ({...er, days:`Insufficient balance. ${balance - used} day(s) remaining for ${leaveForm.type}.`}));
      return;
    }

    const rec = { id:genId("LV-"), employee:empName, companyId:coId, type:leaveForm.type, start:leaveForm.start, end:leaveForm.end, days, reason:leaveForm.reason.trim(), status:"pending", submitted:todayStr() };
    const updated = [rec, ...records];
    setRecords(updated); await persist(null, null, updated);
    setLeaveForm({ type:LEAVE_TYPES[0],start:"",end:"",reason:"",empName:"",coId:"" }); setLeaveErr({});
    showToast("Leave request submitted!"); setTab(isEmp?"my":"dashboard");
  };

  // ── Update Status ──
  const updateStatus = async (id, status) => {
    const updated = records.map(r => r.id===id ? {...r,status} : r);
    setRecords(updated); await persist(null, null, updated);
    showToast({ approved:"Approved ✓", rejected:"Rejected", cancelled:"Cancelled" }[status]||"Updated", status==="approved"?"ok":"err");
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
  const myRecords    = records.filter(r => r.employee===session?.name && r.companyId===session?.companyId);
  const coRecs       = (cid) => records.filter(r => r.companyId===cid);
  const coAccs       = (cid) => accounts.filter(a => a.companyId===cid && a.role!=="pealar");
  const adminBase    = viewCoId==="all" ? records : records.filter(r=>r.companyId===viewCoId);
  const filtered     = (base) => base.filter(r =>
    (filter==="all"||r.status===filter) &&
    (!search || r.employee.toLowerCase().includes(search.toLowerCase()) || r.type.toLowerCase().includes(search.toLowerCase())));

  // ── Calendar data ──
  const calRecords = useMemo(() => {
    const base = isPealar ? (viewCoId==="all" ? records : records.filter(r=>r.companyId===viewCoId))
               : isHR     ? coRecs(session?.companyId)
               : myRecords;
    const daysMap = {};
    base.filter(r=>r.status==="approved"||r.status==="pending").forEach(r => {
      let cur = new Date(r.start);
      const end = new Date(r.end);
      while (cur <= end) {
        const key = cur.toISOString().split("T")[0];
        if (!daysMap[key]) daysMap[key] = [];
        daysMap[key].push(r);
        cur.setDate(cur.getDate()+1);
      }
    });
    return daysMap;
  }, [records, viewCoId, session, isPealar, isHR]);

  // ── CSS ───────────────────────────────────────────────────────────────────
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    body{background:${t.bg};}
    .app{min-height:100vh;background:${t.bg};color:${t.text};font-family:'DM Sans',sans-serif;transition:background 0.45s,color 0.35s;}
    @keyframes wfDrop{0%{opacity:0;transform:translateY(-18px) scaleY(0.95);filter:blur(3px);}55%{opacity:1;filter:blur(0);}100%{opacity:1;transform:none;}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
    @keyframes slideUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
    @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.38;}}
    @keyframes armPulse{0%{transform:scale(1);}40%{transform:scale(1.28);}70%{transform:scale(0.94);}100%{transform:scale(1);}}
    .fade-in{animation:fadeUp 0.28s ease both;}

    .inp{width:100%;padding:10px 14px;border:1.5px solid ${t.border};border-radius:10px;font-family:'DM Sans',sans-serif;font-size:14px;background:${t.inputBg};color:${t.text};outline:none;transition:border-color 0.2s,box-shadow 0.2s,background 0.4s;}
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
    .btn-gold{background:linear-gradient(135deg,#F0C38E,#D4903A);color:#1A1428;padding:9px 18px;font-size:13px;font-weight:700;}
    .btn-gold:hover{opacity:0.9;transform:translateY(-1px);}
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

    .mob-tab{cursor:pointer;background:none;border:none;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 12px;font-family:'DM Sans',sans-serif;font-size:10px;font-weight:600;color:${t.textSoft};transition:all 0.18s;flex:1;}
    .mob-tab.act{color:${isDark?"#F0C38E":"#312C51"};}
    .mob-tab .mob-icon{font-size:18px;}

    .pill{cursor:pointer;background:none;border:1.5px solid ${t.border};border-radius:20px;padding:4px 12px;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;color:${t.textSoft};transition:all 0.16s;}
    .pill.act{background:linear-gradient(135deg,#48426D,#312C51);color:#F0C38E;border-color:transparent;}
    .pill:hover:not(.act){border-color:${isDark?"#F0C38E":"#48426D"};color:${isDark?"#F0C38E":"#48426D"};}

    .co-pill{cursor:pointer;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:600;border:1.5px solid ${t.border};color:${t.textSoft};transition:all 0.16s;background:none;white-space:nowrap;}
    .co-pill.act{background:#312C51;color:#F0C38E;border-color:#312C51;}
    .co-pill:hover:not(.act){border-color:${isDark?"#F0C38E":"#48426D"};color:${isDark?"#F0C38E":"#48426D"};}

    table{width:100%;border-collapse:collapse;}
    th{padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:${t.textSoft};letter-spacing:0.09em;text-transform:uppercase;background:${t.surface2};border-bottom:2px solid ${t.border};white-space:nowrap;}
    td{padding:11px 14px;font-size:13px;color:${t.textMid};border-bottom:1px solid ${t.border};transition:background 0.12s;}
    tr:hover td{background:${t.surface2};}

    /* Mobile card rows */
    .rec-card{background:${t.surface};border:1px solid ${t.border};border-radius:12px;padding:14px 16px;margin-bottom:10px;}

    .close-tab-btn{cursor:pointer;border:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.07);color:rgba(240,195,142,0.38);font-size:14px;font-weight:700;transition:all 0.2s;position:relative;flex-shrink:0;}
    .close-tab-btn:hover{background:rgba(220,50,50,0.22);color:#FF8080;transform:scale(1.14);}
    .close-tab-btn.armed{background:rgba(220,50,50,0.28);color:#FF6B6B;animation:armPulse 0.55s ease;box-shadow:0 0 0 3px rgba(220,50,50,0.18);}
    .close-tab-btn.armed:hover{background:rgba(220,50,50,0.52);color:#fff;}
    .close-tooltip{position:absolute;top:calc(100% + 10px);right:0;background:#1E0C0C;color:#FF9090;border:1px solid rgba(220,50,50,0.4);padding:6px 11px;border-radius:8px;font-size:11px;font-weight:600;white-space:nowrap;pointer-events:none;animation:fadeUp 0.18s ease both;box-shadow:0 4px 14px rgba(0,0,0,0.4);z-index:999;}
    .close-tooltip::before{content:'';position:absolute;top:-5px;right:10px;width:8px;height:8px;background:#1E0C0C;border-left:1px solid rgba(220,50,50,0.4);border-top:1px solid rgba(220,50,50,0.4);transform:rotate(45deg);}

    .divider-v{width:1px;height:26px;background:rgba(255,255,255,0.1);flex-shrink:0;}
    .theme-btn{cursor:pointer;border:none;padding:5px 10px;border-radius:7px;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:600;transition:all 0.16s;background:transparent;color:rgba(240,195,142,0.45);}
    .theme-btn.act{background:rgba(240,195,142,0.14);color:#F0C38E;}
    .theme-btn:hover:not(.act){color:rgba(240,195,142,0.8);}

    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.58);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(4px);animation:fadeUp 0.2s ease both;}
    .modal{background:${t.surface};border:1px solid ${t.border};border-radius:18px;padding:28px;width:100%;max-width:460px;box-shadow:0 24px 64px rgba(0,0,0,0.4);animation:fadeUp 0.25s ease both;max-height:90vh;overflow-y:auto;}

    .badge{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;letter-spacing:0.04em;}
    .dot-pulse{width:6px;height:6px;border-radius:50%;display:inline-block;animation:pulse 1.5s ease-in-out infinite;}
    .dot-solid{width:6px;height:6px;border-radius:50%;display:inline-block;}
    .avatar{border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-family:'Syne',sans-serif;flex-shrink:0;}

    /* Calendar */
    .cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;}
    .cal-day{min-height:${isMobile?"48px":"72px"};padding:${isMobile?"4px":"6px"};border-radius:8px;cursor:pointer;transition:background 0.15s;position:relative;background:${t.surface2};border:1px solid ${t.border};}
    .cal-day:hover{background:${isDark?"rgba(72,66,109,0.4)":"rgba(72,66,109,0.08)"};}
    .cal-day.today{background:${t.calToday};border-color:${isDark?"#F0C38E":"#48426D"};}
    .cal-day.other-month{opacity:0.35;}
    .cal-dot{width:8px;height:8px;border-radius:50%;display:inline-block;margin:1px;}

    .bal-row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid ${t.border};}
    .bal-bar-bg{height:6px;border-radius:3px;background:${t.border};flex:1;margin:0 12px;overflow:hidden;}
    .bal-bar{height:6px;border-radius:3px;transition:width 0.4s;}

    .section-title{font-family:'Syne',sans-serif;font-size:${isMobile?"18px":"22px"};font-weight:800;color:${isDark?"#F0C38E":"#312C51"};letter-spacing:-0.01em;margin-bottom:4px;}
    .section-sub{font-size:13px;color:${t.textSoft};}

    ::-webkit-scrollbar{width:5px;height:5px;}
    ::-webkit-scrollbar-track{background:${t.surface2};}
    ::-webkit-scrollbar-thumb{background:${t.border};border-radius:3px;}
    .toast-wrap{position:fixed;bottom:${isMobile?"80px":"24px"};right:${isMobile?"12px":"24px"};z-index:9999;animation:slideUp 0.3s cubic-bezier(0.23,1,0.32,1) both;}
    .orb{position:fixed;border-radius:50%;pointer-events:none;transition:all 0.6s;}

    @media(max-width:640px){
      .hide-mobile{display:none!important;}
      .stack-mobile{flex-direction:column!important;}
    }
  `;

  // ── Sub-components ──────────────────────────────────────────────────────────
  const Badge = ({ status }) => {
    const s = STATUS[status]||STATUS.pending;
    const c = isDark ? s.d : s.l;
    return (
      <span className="badge" style={{ background:c.bg,color:c.color,border:`1px solid ${c.border}` }}>
        {s.pulse ? <span className="dot-pulse" style={{ background:c.dot }}/> : <span className="dot-solid" style={{ background:c.dot }}/>}
        {s.label}
      </span>
    );
  };

  const ThemeSwitcher = () => (
    <div style={{ display:"flex",gap:2,background:"rgba(0,0,0,0.14)",borderRadius:8,padding:3 }}>
      {[["light","☀️"],["system","⚙️"],["dark","🌙"]].map(([m,ic]) => (
        <button key={m} className={`theme-btn ${themeMode===m?"act":""}`} onClick={()=>{ setThemeMode(m); triggerFlow(); }}>
          {ic}{!isMobile&&` ${m.charAt(0).toUpperCase()+m.slice(1)}`}
        </button>
      ))}
    </div>
  );

  const StatsRow = ({ base, idx=0 }) => {
    const c = counts(base);
    return (
      <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr 1fr":"repeat(4,1fr)",gap:12,marginBottom:20 }}>
        {[{l:"Total",v:c.all,ac:isDark?"#B8B0E8":"#312C51",ic:"📁"},{l:"Pending",v:c.pending,ac:"#B87A00",ic:"⏳"},{l:"Approved",v:c.approved,ac:isDark?"#9890D0":"#48426D",ic:"✅"},{l:"Rejected",v:c.rejected,ac:"#B05050",ic:"❌"}].map((s,i)=>(
          <div key={s.l} className="card" style={{ padding:"14px 16px",...wf(idx+i) }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
              <div>
                <div style={{ fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:800,color:s.ac,lineHeight:1 }}>{s.v}</div>
                <div style={{ fontSize:10,fontWeight:700,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.08em",marginTop:3 }}>{s.l}</div>
              </div>
              <span style={{ fontSize:16 }}>{s.ic}</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ── Records Table / Cards ──
  const RecordsTable = ({ rows, showCompany=false, canAct=false, canCancel=false }) => {
    const visible = filtered(rows);
    return (
      <div className="card" style={{ overflow:"hidden" }}>
        <div style={{ padding:"14px 16px",borderBottom:`1px solid ${t.border}`,display:"flex",gap:8,alignItems:"center",flexWrap:"wrap" }}>
          <input className="inp" placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} style={{ maxWidth:isMobile?"100%":"220px",width:isMobile?"100%":"auto" }}/>
          <div style={{ display:"flex",gap:6,flex:1,flexWrap:"wrap" }}>
            {["all","pending","approved","rejected","cancelled"].map(f=>(
              <button key={f} className={`pill ${filter===f?"act":""}`} onClick={()=>setFilter(f)} style={{ fontSize:11,padding:"3px 10px" }}>
                {f.charAt(0).toUpperCase()+f.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn btn-gold" onClick={()=>exportCSV(visible)} style={{ fontSize:12,padding:"7px 13px",display:"flex",alignItems:"center",gap:5 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export
          </button>
        </div>
        {isMobile ? (
          <div style={{ padding:"12px" }}>
            {visible.length===0
              ? <div style={{ textAlign:"center",padding:"32px",color:t.textSoft }}>No records found</div>
              : visible.map((r,i) => {
                  const s = STATUS[r.status]||STATUS.pending;
                  const sc = isDark?s.d:s.l;
                  return (
                    <div key={r.id} style={{ background:t.surface2,borderRadius:12,padding:"14px",marginBottom:10,borderLeft:`4px solid ${sc.border}` }}>
                      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8 }}>
                        <div>
                          <div style={{ fontWeight:700,color:t.text,fontSize:14 }}>{r.employee}</div>
                          {showCompany && <div style={{ fontSize:11,color:isDark?"#F0C38E":t.purple,marginTop:1 }}>{companies.find(c=>c.id===r.companyId)?.name}</div>}
                          <div style={{ fontSize:12,color:t.textSoft,marginTop:2 }}>{r.type} · {r.days}d</div>
                        </div>
                        <Badge status={r.status}/>
                      </div>
                      <div style={{ fontSize:12,color:t.textSoft,marginBottom:canAct||canCancel?8:0 }}>{fmt(r.start)}{r.start!==r.end?` – ${fmt(r.end)}`:""} · {r.reason}</div>
                      {canAct && r.status==="pending" && (
                        <div style={{ display:"flex",gap:6 }}>
                          <button className="btn btn-sm btn-approve" style={{ flex:1 }} onClick={()=>updateStatus(r.id,"approved")}>Approve</button>
                          <button className="btn btn-sm btn-reject"  style={{ flex:1 }} onClick={()=>updateStatus(r.id,"rejected")}>Reject</button>
                        </div>
                      )}
                      {canCancel && r.status==="pending" && (
                        <button className="btn btn-danger" style={{ width:"100%" }} onClick={()=>updateStatus(r.id,"cancelled")}>Cancel Request</button>
                      )}
                    </div>
                  );
                })
            }
          </div>
        ) : (
          <div style={{ overflowX:"auto" }}>
            <table>
              <thead>
                <tr>
                  {["ID",showCompany?"Company":null,"Employee","Type","Dates","Days","Status","Submitted",(canAct||canCancel)?"Actions":null]
                    .filter(Boolean).map(h=><th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {visible.length===0
                  ? <tr><td colSpan={9} style={{ textAlign:"center",padding:"40px",color:t.textSoft }}>No records found</td></tr>
                  : visible.map((r,i) => {
                      const s = STATUS[r.status]||STATUS.pending;
                      const sc = isDark?s.d:s.l;
                      return (
                        <tr key={r.id} style={{ borderLeft:`3px solid ${sc.border}`,...wf(4+i) }}>
                          <td style={{ fontFamily:"monospace",fontSize:10,color:t.textSoft }}>{r.id}</td>
                          {showCompany && <td style={{ fontWeight:600,color:isDark?"#F0C38E":t.purple,fontSize:12 }}>{companies.find(c=>c.id===r.companyId)?.name||"—"}</td>}
                          <td style={{ fontWeight:700,color:t.text }}>{r.employee}</td>
                          <td style={{ fontSize:12 }}>{r.type}</td>
                          <td style={{ whiteSpace:"nowrap",fontSize:12 }}>{fmt(r.start)}{r.start!==r.end?` – ${fmt(r.end)}`:""}</td>
                          <td style={{ textAlign:"center",fontWeight:700,color:isDark?"#F0C38E":t.purple }}>{r.days}</td>
                          <td><Badge status={r.status}/></td>
                          <td style={{ fontSize:11,color:t.textSoft }}>{fmt(r.submitted)}</td>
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
        )}
        {visible.length>0 && (
          <div style={{ padding:"9px 16px",borderTop:`1px solid ${t.border}`,fontSize:11,color:t.textSoft }}>
            Showing {visible.length} of {rows.length}
          </div>
        )}
      </div>
    );
  };

  // ── Calendar ──
  const CalendarView = ({ title, sub }) => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth+1, 0).getDate();
    const daysInPrev = new Date(calYear, calMonth, 0).getDate();
    const today = todayStr();
    const cells = [];
    for (let i=0; i<firstDay; i++) cells.push({ day:daysInPrev-firstDay+i+1, cur:false });
    for (let i=1; i<=daysInMonth; i++) cells.push({ day:i, cur:true });
    const remaining = 42 - cells.length;
    for (let i=1; i<=remaining; i++) cells.push({ day:i, cur:false });

    return (
      <div className="fade-in">
        <div style={{ marginBottom:18 }}>
          <div className="section-title">{title}</div>
          <div className="section-sub">{sub}</div>
        </div>
        <div className="card" style={{ padding:isMobile?"14px":"20px" }}>
          {/* Month nav */}
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
            <button className="btn btn-ghost" style={{ padding:"7px 14px" }} onClick={()=>{ if(calMonth===0){setCalMonth(11);setCalYear(y=>y-1);}else setCalMonth(m=>m-1); }}>‹</button>
            <div style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:isDark?"#F0C38E":"#312C51" }}>{MONTHS[calMonth]} {calYear}</div>
            <button className="btn btn-ghost" style={{ padding:"7px 14px" }} onClick={()=>{ if(calMonth===11){setCalMonth(0);setCalYear(y=>y+1);}else setCalMonth(m=>m+1); }}>›</button>
          </div>
          {/* Day headers */}
          <div className="cal-grid" style={{ marginBottom:4 }}>
            {DAYS.map(d=><div key={d} style={{ textAlign:"center",fontSize:11,fontWeight:700,color:t.textSoft,padding:"4px 0",letterSpacing:"0.06em" }}>{d}</div>)}
          </div>
          {/* Cells */}
          <div className="cal-grid">
            {cells.map((cell,i) => {
              const dateStr = cell.cur ? `${calYear}-${String(calMonth+1).padStart(2,"0")}-${String(cell.day).padStart(2,"0")}` : null;
              const dayRecs = dateStr && calRecords[dateStr] ? calRecords[dateStr] : [];
              const isToday = dateStr===today;
              return (
                <div key={i} className={`cal-day${isToday?" today":""}${!cell.cur?" other-month":""}`}
                  onClick={()=>{ if(dayRecs.length>0){ setCalDay({ date:dateStr, recs:dayRecs }); setModal("calDay"); } }}>
                  <div style={{ fontSize:12,fontWeight:isToday?700:400,color:isToday?(isDark?"#F0C38E":"#312C51"):t.textSoft,marginBottom:3 }}>{cell.day}</div>
                  <div style={{ display:"flex",flexWrap:"wrap",gap:2 }}>
                    {dayRecs.slice(0,isMobile?2:4).map((r,ri) => {
                      const s = STATUS[r.status]||STATUS.pending;
                      const col = isDark?s.d.cal:s.l.cal;
                      return <span key={ri} className="cal-dot" style={{ background:col }}/>;
                    })}
                    {dayRecs.length>(isMobile?2:4) && <span style={{ fontSize:9,color:t.textSoft }}>+{dayRecs.length-(isMobile?2:4)}</span>}
                  </div>
                  {!isMobile && dayRecs.slice(0,2).map((r,ri)=>{
                    const s = STATUS[r.status]||STATUS.pending;
                    const col = isDark?s.d.cal:s.l.cal;
                    return <div key={ri} style={{ fontSize:9,color:col,marginTop:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{r.employee.split(" ")[0]}</div>;
                  })}
                </div>
              );
            })}
          </div>
          {/* Legend */}
          <div style={{ display:"flex",gap:14,marginTop:14,flexWrap:"wrap" }}>
            {[["approved",isDark?"#8880C8":"#48426D"],["pending","#C8960A"]].map(([st,col])=>(
              <div key={st} style={{ display:"flex",alignItems:"center",gap:5 }}>
                <span style={{ width:8,height:8,borderRadius:"50%",background:col,display:"inline-block" }}/>
                <span style={{ fontSize:11,color:t.textSoft,textTransform:"capitalize" }}>{st}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ── Leave Balance Card ──
  const BalanceCard = ({ empName, coId }) => {
    const co = companies.find(c=>c.id===coId);
    const balances = co?.balances || DEFAULT_BALANCES;
    return (
      <div className="card" style={{ padding:"18px 20px",marginBottom:20 }}>
        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:isDark?"#F0C38E":"#312C51",marginBottom:12 }}>Leave Balances</div>
        {LEAVE_TYPES.filter(lt=>lt!=="Unpaid Leave").map(lt => {
          const total = balances[lt]||0;
          const used  = usedDays(records, empName, coId, lt);
          const rem   = Math.max(0, total-used);
          const pct   = total>0 ? Math.min(100,(used/total)*100) : 0;
          const color = rem===0?"#E87070":rem<=3?"#F0C38E":isDark?"#9890D0":"#48426D";
          return (
            <div key={lt} className="bal-row">
              <div style={{ fontSize:12,color:t.textMid,minWidth:isMobile?"100px":"160px" }}>{lt}</div>
              <div className="bal-bar-bg">
                <div className="bal-bar" style={{ width:`${pct}%`,background:color }}/>
              </div>
              <div style={{ fontSize:12,fontWeight:700,color,minWidth:60,textAlign:"right" }}>{rem}/{total}d</div>
            </div>
          );
        })}
      </div>
    );
  };

  // ── Leave Form (shared) ──
  const LeaveForm = () => {
    const coId    = isEmp ? session.companyId : (isPealar ? leaveForm.coId : session.companyId);
    const co      = companies.find(c=>c.id===coId);
    const bal     = co?.balances?.[leaveForm.type] ?? DEFAULT_BALANCES[leaveForm.type];
    const used    = usedDays(records, isEmp?session.name:leaveForm.empName, coId, leaveForm.type);
    const rem     = Math.max(0, bal-used);
    const days    = dBetween(leaveForm.start, leaveForm.end);
    const hrEmps  = isHR ? coAccs(session.companyId).filter(a=>a.role==="employee") : [];

    return (
      <div className="fade-in" style={{ maxWidth:540 }}>
        {isEmp && <BalanceCard empName={session.name} coId={session.companyId}/>}
        <div className="card" style={{ padding:isMobile?"20px":"28px",...wf(1) }}>
          <div style={{ marginBottom:20 }}>
            <div className="section-title">New Leave Request</div>
            <div className="section-sub">{isEmp?`At ${currentCo?.name} — request goes to your HR manager.`:isHR?`Submit for a team member at ${currentCo?.name}.`:"Submit on behalf of any employee."}</div>
          </div>
          <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
            {isPealar && (
              <div>
                <label className="lbl">Company</label>
                <select className="inp" value={leaveForm.coId} onChange={e=>setLeaveForm(f=>({...f,coId:e.target.value,empName:""}))}>
                  <option value="">— Select company —</option>
                  {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            )}
            {!isEmp && (
              <div>
                <label className="lbl">Employee</label>
                {isHR ? (
                  <select className="inp" value={leaveForm.empName} onChange={e=>setLeaveForm(f=>({...f,empName:e.target.value}))}>
                    <option value="">— Select employee —</option>
                    {hrEmps.map(a=><option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                ) : (
                  <input className="inp" placeholder="Employee full name" value={leaveForm.empName}
                    onChange={e=>setLeaveForm(f=>({...f,empName:e.target.value}))}/>
                )}
              </div>
            )}
            <div>
              <label className="lbl">Leave Type</label>
              <select className="inp" value={leaveForm.type} onChange={e=>setLeaveForm(f=>({...f,type:e.target.value}))}>
                {LEAVE_TYPES.map(lt=><option key={lt}>{lt}</option>)}
              </select>
              {coId && leaveForm.type!=="Unpaid Leave" && (
                <div style={{ fontSize:11,color:rem<=3?"#F0C38E":t.textSoft,marginTop:4 }}>
                  {rem} day{rem!==1?"s":""} remaining of {bal} allocated
                </div>
              )}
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
              <div style={{ background:isDark?"rgba(240,195,142,0.08)":"#FFF8EE",border:`1px solid ${isDark?"rgba(240,195,142,0.2)":"#F0D8A8"}`,borderRadius:9,padding:"9px 13px",display:"flex",alignItems:"center",gap:8 }}>
                <span>📅</span>
                <span style={{ fontSize:13,color:isDark?"#F0C38E":t.purple,fontWeight:700 }}>{days} day{days!==1?"s":""}</span>
                <span style={{ fontSize:12,color:t.textSoft }}>· {fmt(leaveForm.start)} → {fmt(leaveForm.end)}</span>
              </div>
            )}
            {leaveErr.days && <div className="err-txt" style={{ background:isDark?"rgba(241,170,155,0.1)":"#FFF0EE",padding:"8px 12px",borderRadius:8,fontSize:12 }}>⚠️ {leaveErr.days}</div>}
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
    );
  };

  // ─── LOGIN ──────────────────────────────────────────────────────────────────
  if (screen==="login") return (
    <div className="app" style={{ display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh",padding:20,overflow:"hidden",position:"relative" }}>
      <style>{css}</style>
      <div className="orb" style={{ width:460,height:460,top:"-18%",right:"-10%",background:`radial-gradient(circle,${isDark?"rgba(72,66,109,0.45)":"rgba(72,66,109,0.06)"} 0%,transparent 70%)` }}/>
      <div className="orb" style={{ width:300,height:300,bottom:"-15%",left:"-7%",background:`radial-gradient(circle,${isDark?"rgba(240,195,142,0.14)":"rgba(240,195,142,0.09)"} 0%,transparent 70%)` }}/>

      <div style={{ width:"100%",maxWidth:420,position:"relative",zIndex:1 }}>
        <div style={{ textAlign:"center",marginBottom:28,...wf(0) }}>
          <div style={{ marginBottom:4, display:"inline-block", borderRadius:12, overflow:"hidden", padding:"8px 14px", background:isDark?"rgba(255,255,255,0.92)":"#FFFFFF", boxShadow:"0 8px 28px rgba(49,44,81,0.18)" }}>
            <img src={PEALAR_LOGO} alt="Pealar Consultancy" style={{ height:56, width:"auto", display:"block" }}/>
          </div>
          <div style={{ fontSize:11,fontWeight:600,color:t.textSoft,marginTop:8,letterSpacing:"0.12em",textTransform:"uppercase" }}>HR Management Platform</div>
        </div>

        <div className="card" style={{ padding:isMobile?"20px":"28px",...wf(1) }}>
          <div style={{ marginBottom:16 }}>
            <label className="lbl">Username</label>
            <input className={`inp ${loginErr?"inp-err":""}`} placeholder="Enter your username" value={loginUser}
              onChange={e=>{setLoginUser(e.target.value);setLoginErr("");}}
              onKeyDown={e=>e.key==="Enter"&&handleLogin()}/>
          </div>
          <div style={{ marginBottom:20 }}>
            <label className="lbl">Password</label>
            <div style={{ position:"relative" }}>
              <input type={showPass?"text":"password"} className={`inp ${loginErr?"inp-err":""}`} placeholder="Your password"
                value={loginPass} onChange={e=>{setLoginPass(e.target.value);setLoginErr("");}}
                onKeyDown={e=>e.key==="Enter"&&handleLogin()} style={{ paddingRight:44 }}/>
              <button onClick={()=>setShowPass(s=>!s)} style={{ position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:t.textSoft,fontSize:16 }}>
                {showPass?"🙈":"👁️"}
              </button>
            </div>
          </div>
          {loginErr && <div className="err-txt" style={{ marginBottom:12 }}>{loginErr}</div>}
          <button className="btn btn-primary" onClick={handleLogin} style={{ width:"100%",padding:"12px",fontSize:15 }}>Sign In →</button>

        </div>

        <div style={{ display:"flex",justifyContent:"center",marginTop:16,...wf(2) }}>
          <ThemeSwitcher/>
        </div>
      </div>
    </div>
  );

  // ─── APP ────────────────────────────────────────────────────────────────────
  const allTabs = {
    pealar:   [["dashboard","📋","Records"],["calendar","📅","Calendar"],["companies","🏢","Companies"],["request","＋","New"]],
    hr:       [["dashboard","📋","Records"],["calendar","📅","Calendar"],["team","👥","Team"],["request","＋","New"]],
    employee: [["request","＋","New Request"],["my","📋","My Requests"],["calendar","📅","Calendar"]],
  };
  const myTabs = allTabs[session?.role]||[];

  return (
    <div className="app">
      <style>{css}</style>
      <div className="orb" style={{ width:400,height:400,top:"-15%",right:"-8%",zIndex:0,background:`radial-gradient(circle,${isDark?"rgba(72,66,109,0.25)":"rgba(72,66,109,0.04)"} 0%,transparent 70%)` }}/>

      {/* ── Header ── */}
      <header style={{ background:t.hdrBg,padding:`0 ${isMobile?"14px":"22px"}`,position:"sticky",top:0,zIndex:200,boxShadow:`0 2px 20px rgba(0,0,0,${isDark?0.5:0.18})`,...wf(0) }}>
        <div style={{ maxWidth:1300,margin:"0 auto",display:"flex",alignItems:"center",height:56,gap:12 }}>
          {/* Logo */}
          <div style={{ display:"flex",alignItems:"center",gap:10,flexShrink:0 }}>
            <div style={{ background:"rgba(255,255,255,0.92)",borderRadius:7,padding:"3px 8px",display:"flex",alignItems:"center",justifyContent:"center" }}>
              <img src={PEALAR_LOGO} alt="Pealar Consultancy" style={{ height:30,width:"auto",display:"block" }}/>
            </div>
            {!isPealar && currentCo && !isMobile && <span style={{ fontSize:10,color:"rgba(240,195,142,0.4)" }}>· {currentCo.name}</span>}
            <span style={{ background:"rgba(240,195,142,0.13)",color:"#F0C38E",fontSize:9,fontWeight:700,letterSpacing:"0.1em",padding:"2px 6px",borderRadius:4,textTransform:"uppercase" }}>
              {isPealar?"Admin":isHR?"HR":"Emp"}
            </span>
          </div>

          {/* Desktop nav */}
          {!isMobile && (
            <nav style={{ display:"flex",height:"100%",gap:1,flex:1 }}>
              {myTabs.map(([key,,lbl])=>(
                <button key={key} className={`nav-tab ${tab===key?"act":""}`} onClick={()=>setTab(key)}>{lbl}</button>
              ))}
            </nav>
          )}

          {/* Right */}
          <div style={{ display:"flex",alignItems:"center",gap:10,marginLeft:"auto",flexShrink:0 }}>
            {!isMobile && <ThemeSwitcher/>}
            {!isMobile && <div className="divider-v"/>}
            <div style={{ display:"flex",alignItems:"center",gap:7 }}>
              <div className="avatar" style={{ width:28,height:28,fontSize:11,background:"linear-gradient(135deg,#F0C38E,#F1AA9B)",color:"#312C51" }}>{initials(session?.name||"")}</div>
              {!isMobile && <span style={{ fontSize:12,fontWeight:600,color:"rgba(240,195,142,0.8)",maxWidth:100,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{session?.name}</span>}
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
      <main style={{ maxWidth:1300,margin:"0 auto",padding:isMobile?"14px 12px 80px":"26px 20px",position:"relative",zIndex:1 }}>

        {/* ══ PEALAR ADMIN ══ */}
        {isPealar && tab==="dashboard" && (
          <div className="fade-in">
            <div style={{ marginBottom:14 }}>
              <div className="section-title">Leave Records</div>
              <div className="section-sub">All client companies on Pealar</div>
            </div>
            <div style={{ display:"flex",gap:7,marginBottom:16,flexWrap:"wrap" }}>
              <button className={`co-pill ${viewCoId==="all"?"act":""}`} onClick={()=>setViewCoId("all")}>All</button>
              {companies.map(c=><button key={c.id} className={`co-pill ${viewCoId===c.id?"act":""}`} onClick={()=>setViewCoId(c.id)}>{c.name}</button>)}
            </div>
            <StatsRow base={adminBase} idx={0}/>
            <RecordsTable rows={adminBase} showCompany={viewCoId==="all"} canAct={true}/>
          </div>
        )}

        {isPealar && tab==="calendar" && (
          <CalendarView title="Leave Calendar" sub={viewCoId==="all"?"All companies":"Filtered by company"}/>
        )}

        {isPealar && tab==="companies" && (
          <div className="fade-in">
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20 }}>
              <div>
                <div className="section-title">Client Companies</div>
                <div className="section-sub">{companies.length} active client{companies.length!==1?"s":""}</div>
              </div>
              <button className="btn btn-gold" onClick={()=>{ setAddCoErr({}); setModal("addCo"); }}>＋ Add Company</button>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"repeat(auto-fill,minmax(280px,1fr))",gap:14 }}>
              {companies.map((co,i) => {
                const cr = coRecs(co.id); const cc = counts(cr); const ce = coAccs(co.id);
                return (
                  <div key={co.id} className="card card-hover" style={{ padding:"18px 20px",...wf(i+1) }}>
                    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12 }}>
                      <div>
                        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:15,fontWeight:800,color:t.text }}>{co.name}</div>
                        <div style={{ fontSize:11,color:t.textSoft,marginTop:2 }}>{co.industry} · Since {co.since}</div>
                      </div>
                      <div style={{ background:isDark?"rgba(240,195,142,0.1)":"#F8F4FF",borderRadius:8,padding:"5px 9px",textAlign:"center",border:`1px solid ${t.border}` }}>
                        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:800,color:isDark?"#F0C38E":t.purple }}>{ce.length}</div>
                        <div style={{ fontSize:8,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.06em" }}>Staff</div>
                      </div>
                    </div>
                    <div style={{ display:"flex",gap:8,marginBottom:12 }}>
                      {[{l:"Total",v:cc.all},{l:"Pending",v:cc.pending},{l:"Approved",v:cc.approved}].map(s=>(
                        <div key={s.l} style={{ flex:1,textAlign:"center",padding:"6px 4px",background:t.surface2,borderRadius:8,border:`1px solid ${t.border}` }}>
                          <div style={{ fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:t.textMid }}>{s.v}</div>
                          <div style={{ fontSize:9,color:t.textSoft,textTransform:"uppercase",letterSpacing:"0.06em" }}>{s.l}</div>
                        </div>
                      ))}
                    </div>
                    <button className="btn btn-ghost" onClick={()=>{ setViewCoId(co.id); setTab("dashboard"); }} style={{ width:"100%",fontSize:12,padding:"7px" }}>
                      View Records →
                    </button>
                  </div>
                );
              })}
            </div>
            {/* Add HR account for Pealar */}
            <div style={{ marginTop:24 }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14 }}>
                <div className="section-title" style={{ fontSize:18 }}>HR Accounts</div>
                <button className="btn btn-gold" onClick={()=>{ setAddAccErr({}); setAddAccForm({name:"",username:"",password:"",role:"hr",coId:""}); setModal("addAcc"); }}>＋ Add HR Account</button>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"repeat(auto-fill,minmax(260px,1fr))",gap:12 }}>
                {accounts.filter(a=>a.role==="hr").map((a,i)=>(
                  <div key={a.id} className="card" style={{ padding:"14px 16px",display:"flex",alignItems:"center",gap:12,...wf(i+1) }}>
                    <div className="avatar" style={{ width:36,height:36,fontSize:12,background:"linear-gradient(135deg,#48426D,#312C51)",color:"#F0C38E" }}>{initials(a.name)}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:700,color:t.text,fontSize:13 }}>{a.name}</div>
                      <div style={{ fontSize:11,color:t.textSoft,marginTop:1 }}>{a.username} · {companies.find(c=>c.id===a.companyId)?.name||"—"}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {isPealar && tab==="request" && <LeaveForm/>}

        {/* ══ HR MANAGER ══ */}
        {isHR && tab==="dashboard" && (
          <div className="fade-in">
            <div style={{ marginBottom:14 }}>
              <div className="section-title">{currentCo?.name}</div>
              <div className="section-sub">Leave records for your company</div>
            </div>
            <StatsRow base={coRecs(session.companyId)} idx={0}/>
            <RecordsTable rows={coRecs(session.companyId)} canAct={true}/>
          </div>
        )}

        {isHR && tab==="calendar" && (
          <CalendarView title="Team Calendar" sub={`Leave overview for ${currentCo?.name}`}/>
        )}

        {isHR && tab==="team" && (
          <div className="fade-in">
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18,flexWrap:"wrap",gap:10 }}>
              <div>
                <div className="section-title">Team Members</div>
                <div className="section-sub">{coAccs(session.companyId).length} people at {currentCo?.name}</div>
              </div>
              <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
                <button className="btn btn-ghost" style={{ fontSize:12 }} onClick={()=>{ setBalForm({...currentCo?.balances||DEFAULT_BALANCES}); setModal("balances"); }}>⚙️ Leave Balances</button>
                <button className="btn btn-gold" onClick={()=>{ setAddAccErr({}); setAddAccForm({name:"",username:"",password:"",role:"employee"}); setModal("addAcc"); }}>＋ Add Employee</button>
              </div>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"repeat(auto-fill,minmax(250px,1fr))",gap:11 }}>
              {coAccs(session.companyId).map((a,i)=>{
                const er = records.filter(r=>r.employee===a.name&&r.companyId===session.companyId);
                const colors=[["#48426D,#312C51","#F0C38E"],["#F0C38E,#F1AA9B","#312C51"],["#312C51,#48426D","#F0C38E"]];
                const [gr,co2]=colors[i%3];
                return (
                  <div key={a.id} className="card" style={{ padding:"14px 16px",display:"flex",alignItems:"center",gap:12,...wf(i+1) }}>
                    <div className="avatar" style={{ width:36,height:36,fontSize:12,background:`linear-gradient(135deg,${gr})`,color:co2 }}>{initials(a.name)}</div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <div style={{ fontWeight:700,color:t.text,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{a.name}</div>
                      <div style={{ fontSize:11,color:t.textSoft,marginTop:1 }}>{a.username} · {er.length} request{er.length!==1?"s":""}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {isHR && tab==="request" && <LeaveForm/>}

        {/* ══ EMPLOYEE ══ */}
        {isEmp && tab==="request" && <LeaveForm/>}

        {isEmp && tab==="my" && (
          <div className="fade-in">
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18 }}>
              <div>
                <div className="section-title">My Leave</div>
                <div className="section-sub">Your requests at {currentCo?.name}</div>
              </div>
              <button className="btn btn-primary" onClick={()=>setTab("request")} style={{ fontSize:13,padding:"9px 16px" }}>+ New</button>
            </div>
            <BalanceCard empName={session.name} coId={session.companyId}/>
            {myRecords.length===0
              ? (
                <div className="card" style={{ padding:"48px 24px",textAlign:"center" }}>
                  <div style={{ fontSize:36,marginBottom:12 }}>📭</div>
                  <div style={{ fontFamily:"'Syne',sans-serif",fontSize:16,fontWeight:700,color:t.textSoft }}>No requests yet</div>
                  <button className="btn btn-primary" onClick={()=>setTab("request")} style={{ marginTop:16,padding:"10px 22px" }}>Submit Request</button>
                </div>
              )
              : myRecords.map((r,i) => {
                  const s = STATUS[r.status]||STATUS.pending;
                  const sc = isDark?s.d:s.l;
                  return (
                    <div key={r.id} className="card" style={{ padding:"14px 16px",display:"flex",alignItems:"center",gap:14,flexWrap:"wrap",marginBottom:10,borderLeft:`4px solid ${sc.border}`,...wf(i+1) }}>
                      <div style={{ minWidth:52 }}>
                        <div style={{ fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,color:t.purple,lineHeight:1 }}>{r.days}</div>
                        <div style={{ fontSize:9,fontWeight:700,color:t.textSoft,textTransform:"uppercase" }}>days</div>
                      </div>
                      <div style={{ width:1,height:38,background:t.border }}/>
                      <div style={{ flex:1,minWidth:0 }}>
                        <div style={{ fontSize:14,fontWeight:700,color:t.text }}>{r.type}</div>
                        <div style={{ fontSize:12,color:t.textSoft,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{fmt(r.start)}{r.start!==r.end?` – ${fmt(r.end)}`:""} · {r.reason}</div>
                      </div>
                      <div style={{ textAlign:"right",display:"flex",flexDirection:"column",gap:5,alignItems:"flex-end" }}>
                        <Badge status={r.status}/>
                        {r.status==="pending" && <button className="btn btn-danger" style={{ fontSize:11 }} onClick={()=>updateStatus(r.id,"cancelled")}>Cancel</button>}
                        <div style={{ fontSize:10,color:t.textSoft }}>{fmt(r.submitted)}</div>
                      </div>
                    </div>
                  );
                })
            }
          </div>
        )}

        {isEmp && tab==="calendar" && (
          <CalendarView title="My Calendar" sub="Your approved and pending leave"/>
        )}
      </main>

      {/* ── Mobile bottom nav ── */}
      {isMobile && (
        <nav style={{ position:"fixed",bottom:0,left:0,right:0,background:t.hdrBg,borderTop:`1px solid ${t.border}`,display:"flex",zIndex:200,boxShadow:"0 -4px 20px rgba(0,0,0,0.2)" }}>
          {myTabs.map(([key,icon,lbl])=>(
            <button key={key} className={`mob-tab ${tab===key?"act":""}`} onClick={()=>setTab(key)}>
              <span className="mob-icon">{icon}</span>
              {lbl}
            </button>
          ))}
          <button className="mob-tab" onClick={()=>setThemeMode(m=>m==="light"?"dark":m==="dark"?"system":"light")}>
            <span className="mob-icon">{themeMode==="light"?"☀️":themeMode==="dark"?"🌙":"⚙️"}</span>
            Theme
          </button>
        </nav>
      )}

      {/* ── Add Company Modal ── */}
      {modal==="addCo" && (
        <div className="modal-overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:isDark?"#F0C38E":"#312C51",marginBottom:5 }}>Add Client Company</div>
            <div style={{ fontSize:13,color:t.textSoft,marginBottom:20 }}>Appears on the platform immediately.</div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              <div>
                <label className="lbl">Company Name</label>
                <input className={`inp ${addCoErr.name?"inp-err":""}`} placeholder="e.g. Acme Corp Ltd" value={addCoForm.name}
                  onChange={e=>{setAddCoForm(f=>({...f,name:e.target.value}));setAddCoErr(er=>({...er,name:""}));}}/>
                {addCoErr.name&&<div className="err-txt">{addCoErr.name}</div>}
              </div>
              <div>
                <label className="lbl">Industry</label>
                <input className={`inp ${addCoErr.industry?"inp-err":""}`} placeholder="e.g. Technology, Finance" value={addCoForm.industry}
                  onChange={e=>{setAddCoForm(f=>({...f,industry:e.target.value}));setAddCoErr(er=>({...er,industry:""}));}}/>
                {addCoErr.industry&&<div className="err-txt">{addCoErr.industry}</div>}
              </div>
              <div style={{ display:"flex",gap:10,marginTop:4 }}>
                <button className="btn btn-ghost" onClick={()=>setModal(null)} style={{ flex:1,padding:"11px" }}>Cancel</button>
                <button className="btn btn-primary" onClick={handleAddCompany} style={{ flex:2,padding:"11px" }}>Add Company →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Account Modal ── */}
      {modal==="addAcc" && (
        <div className="modal-overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:isDark?"#F0C38E":"#312C51",marginBottom:5 }}>
              {isPealar ? "Add HR Account" : `Add Employee — ${currentCo?.name}`}
            </div>
            <div style={{ fontSize:13,color:t.textSoft,marginBottom:20 }}>They can log in with these credentials.</div>
            <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
              {isPealar && (
                <div>
                  <label className="lbl">Company</label>
                  <select className="inp" value={addAccForm.coId||""} onChange={e=>setAddAccForm(f=>({...f,coId:e.target.value}))}>
                    <option value="">— Select company —</option>
                    {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="lbl">Full Name</label>
                <input className={`inp ${addAccErr.name?"inp-err":""}`} placeholder="Full name" value={addAccForm.name}
                  onChange={e=>{setAddAccForm(f=>({...f,name:e.target.value}));setAddAccErr(er=>({...er,name:""}));}}/>
                {addAccErr.name&&<div className="err-txt">{addAccErr.name}</div>}
              </div>
              <div>
                <label className="lbl">Username</label>
                <input className={`inp ${addAccErr.username?"inp-err":""}`} placeholder="e.g. john.doe" value={addAccForm.username}
                  onChange={e=>{setAddAccForm(f=>({...f,username:e.target.value.toLowerCase().replace(/\s/g,".")}));setAddAccErr(er=>({...er,username:""}));}}/>
                {addAccErr.username&&<div className="err-txt">{addAccErr.username}</div>}
              </div>
              <div>
                <label className="lbl">Password</label>
                <input type="text" className={`inp ${addAccErr.password?"inp-err":""}`} placeholder="Min 6 characters" value={addAccForm.password}
                  onChange={e=>{setAddAccForm(f=>({...f,password:e.target.value}));setAddAccErr(er=>({...er,password:""}));}}/>
                {addAccErr.password&&<div className="err-txt">{addAccErr.password}</div>}
              </div>
              {isHR && (
                <div>
                  <label className="lbl">Role</label>
                  <select className="inp" value={addAccForm.role} onChange={e=>setAddAccForm(f=>({...f,role:e.target.value}))}>
                    <option value="employee">Employee</option>
                    <option value="hr">HR Manager</option>
                  </select>
                </div>
              )}
              <div style={{ display:"flex",gap:10,marginTop:4 }}>
                <button className="btn btn-ghost" onClick={()=>setModal(null)} style={{ flex:1,padding:"11px" }}>Cancel</button>
                <button className="btn btn-primary" onClick={handleAddAccount} style={{ flex:2,padding:"11px" }}>Add Account →</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Balances Modal ── */}
      {modal==="balances" && balForm && (
        <div className="modal-overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:isDark?"#F0C38E":"#312C51",marginBottom:5 }}>Leave Balances</div>
            <div style={{ fontSize:13,color:t.textSoft,marginBottom:20 }}>Set annual allowances for {currentCo?.name}</div>
            {LEAVE_TYPES.filter(lt=>lt!=="Unpaid Leave").map(lt=>(
              <div key={lt} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12 }}>
                <label style={{ fontSize:13,color:t.textMid,flex:1 }}>{lt}</label>
                <input type="number" min={0} max={365} value={balForm[lt]||0}
                  onChange={e=>setBalForm(f=>({...f,[lt]:parseInt(e.target.value)||0}))}
                  style={{ width:70,padding:"6px 10px",border:`1.5px solid ${t.border}`,borderRadius:8,background:t.inputBg,color:t.text,fontFamily:"'DM Sans',sans-serif",fontSize:14,textAlign:"center",outline:"none" }}/>
                <span style={{ fontSize:12,color:t.textSoft,marginLeft:8,minWidth:30 }}>days</span>
              </div>
            ))}
            <div style={{ display:"flex",gap:10,marginTop:16 }}>
              <button className="btn btn-ghost" onClick={()=>setModal(null)} style={{ flex:1,padding:"11px" }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveBalances} style={{ flex:2,padding:"11px" }}>Save Balances →</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Calendar Day Modal ── */}
      {modal==="calDay" && calDay && (
        <div className="modal-overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:isDark?"#F0C38E":"#312C51",marginBottom:5 }}>{fmt(calDay.date)}</div>
            <div style={{ fontSize:13,color:t.textSoft,marginBottom:18 }}>{calDay.recs.length} leave record{calDay.recs.length!==1?"s":""} on this day</div>
            {calDay.recs.map(r=>(
              <div key={r.id} style={{ padding:"12px 14px",background:t.surface2,borderRadius:10,marginBottom:10,borderLeft:`3px solid ${(isDark?STATUS[r.status]?.d:STATUS[r.status]?.l)?.border||"#888"}` }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4 }}>
                  <div style={{ fontWeight:700,color:t.text,fontSize:14 }}>{r.employee}</div>
                  <Badge status={r.status}/>
                </div>
                <div style={{ fontSize:12,color:t.textSoft }}>{r.type} · {fmt(r.start)}{r.start!==r.end?` – ${fmt(r.end)}`:""}</div>
                <div style={{ fontSize:12,color:t.textSoft,marginTop:2 }}>{r.reason}</div>
              </div>
            ))}
            <button className="btn btn-ghost" onClick={()=>setModal(null)} style={{ width:"100%",marginTop:4 }}>Close</button>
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
            {toast.type==="err"?"⚠️":"✓"} {toast.msg}
          </div>
        </div>
      )}
    </div>
  );
}