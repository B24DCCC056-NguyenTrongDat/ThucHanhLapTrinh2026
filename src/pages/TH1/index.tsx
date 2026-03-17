import { useState, useMemo } from "react";

// ── Types ──────────────────────────────────────────────
interface Service {
  id: string; name: string; category: string; price: number; duration: number;
}
interface Employee {
  id: string; name: string; role: string; maxPerDay: number;
  schedule: Record<string, { start: string; end: string } | null>;
  serviceIds: string[];
}
type Status = "pending" | "confirmed" | "completed" | "cancelled";
interface Appointment {
  id: string; customerName: string; customerPhone: string;
  employeeId: string; serviceId: string; date: string; time: string;
  status: Status; notes: string;
}
interface Review {
  id: string; appointmentId: string; employeeId: string;
  customerName: string; rating: number; comment: string; reply?: string;
}

// ── Seed data ──────────────────────────────────────────
const SEED_SERVICES: Service[] = [
  { id: "s1", name: "Cắt tóc nam", category: "Tóc", price: 80000, duration: 30 },
  { id: "s2", name: "Uốn tóc", category: "Tóc", price: 350000, duration: 120 },
  { id: "s3", name: "Massage thư giãn", category: "Spa", price: 250000, duration: 60 },
  { id: "s4", name: "Chăm sóc da mặt", category: "Spa", price: 300000, duration: 90 },
  { id: "s5", name: "Khám tổng quát", category: "Y tế", price: 200000, duration: 45 },
  { id: "s6", name: "Làm móng tay", category: "Làm đẹp", price: 120000, duration: 45 },
];
const SEED_EMPLOYEES: Employee[] = [
  { id: "e1", name: "Nguyễn Minh Tuấn", role: "Stylist", maxPerDay: 8, serviceIds: ["s1","s2"],
    schedule: { mon:{start:"09:00",end:"17:00"}, tue:{start:"09:00",end:"17:00"}, wed:{start:"09:00",end:"17:00"}, thu:{start:"09:00",end:"17:00"}, fri:{start:"09:00",end:"17:00"}, sat:null, sun:null } },
  { id: "e2", name: "Trần Thị Lan", role: "Spa Therapist", maxPerDay: 6, serviceIds: ["s3","s4","s6"],
    schedule: { mon:{start:"10:00",end:"18:00"}, tue:null, wed:{start:"10:00",end:"18:00"}, thu:{start:"10:00",end:"18:00"}, fri:{start:"10:00",end:"18:00"}, sat:{start:"09:00",end:"15:00"}, sun:null } },
  { id: "e3", name: "Lê Hoàng Nam", role: "Bác sĩ", maxPerDay: 10, serviceIds: ["s5"],
    schedule: { mon:{start:"08:00",end:"16:00"}, tue:{start:"08:00",end:"16:00"}, wed:null, thu:{start:"08:00",end:"16:00"}, fri:{start:"08:00",end:"16:00"}, sat:null, sun:null } },
];
const SEED_APPOINTMENTS: Appointment[] = [
  { id: "a1", customerName: "Hoàng Văn An", customerPhone: "0901234567", employeeId: "e1", serviceId: "s1", date: "2025-06-10", time: "09:00", status: "completed", notes: "" },
  { id: "a2", customerName: "Nguyễn Thị Bình", customerPhone: "0912345678", employeeId: "e2", serviceId: "s3", date: "2025-06-10", time: "10:00", status: "confirmed", notes: "Dị ứng tinh dầu" },
  { id: "a3", customerName: "Lê Minh Cường", customerPhone: "0923456789", employeeId: "e3", serviceId: "s5", date: "2025-06-11", time: "08:00", status: "pending", notes: "" },
  { id: "a4", customerName: "Phạm Thị Dung", customerPhone: "0934567890", employeeId: "e1", serviceId: "s2", date: "2025-06-11", time: "14:00", status: "confirmed", notes: "" },
];
const SEED_REVIEWS: Review[] = [
  { id: "r1", appointmentId: "a1", employeeId: "e1", customerName: "Hoàng Văn An", rating: 5, comment: "Cắt rất đẹp, nhân viên tận tình!", reply: "Cảm ơn bạn nhiều!" },
];

const DAY_KEYS = ["mon","tue","wed","thu","fri","sat","sun"];
const DAY_LABELS = ["T2","T3","T4","T5","T6","T7","CN"];
const fmt = (n: number) => n.toLocaleString("vi-VN") + "đ";
const fmtDate = (s: string) => { const [y,m,d] = s.split("-"); return `${d}/${m}/${y}`; };
const getDK = (dateStr: string) => ["sun","mon","tue","wed","thu","fri","sat"][new Date(dateStr).getDay()];

const STATUS: Record<Status, { label: string; dot: string }> = {
  pending:   { label: "Chờ duyệt",  dot: "#f59e0b" },
  confirmed: { label: "Xác nhận",   dot: "#3b82f6" },
  completed: { label: "Hoàn thành", dot: "#10b981" },
  cancelled: { label: "Đã hủy",     dot: "#ef4444" },
};

// ── App ────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState<"appt"|"staff"|"svc"|"reviews"|"stats">("appt");
  const [employees, setEmployees] = useState(SEED_EMPLOYEES);
  const [services, setServices] = useState(SEED_SERVICES);
  const [appointments, setAppointments] = useState(SEED_APPOINTMENTS);
  const [reviews, setReviews] = useState(SEED_REVIEWS);

  const [modal, setModal] = useState<"book"|"emp"|"svc"|"review"|null>(null);
  const [editEmp, setEditEmp] = useState<Employee|null>(null);
  const [editSvc, setEditSvc] = useState<Service|null>(null);
  const [reviewAppt, setReviewAppt] = useState<Appointment|null>(null);

  const setStatus = (id: string, status: Status) =>
    setAppointments(p => p.map(a => a.id === id ? {...a, status} : a));

  const tabs = [
    { k: "appt",    label: "Lịch hẹn" },
    { k: "staff",   label: "Nhân viên" },
    { k: "svc",     label: "Dịch vụ" },
    { k: "reviews", label: "Đánh giá" },
    { k: "stats",   label: "Thống kê" },
  ];

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif", background: "#f5f4f0", minHeight: "100vh", color: "#1a1a1a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input, select, textarea { font-family: inherit; font-size: 14px; width: 100%; padding: 9px 12px; border: 1.5px solid #e2e0db; border-radius: 8px; background: #fff; color: #1a1a1a; outline: none; transition: border-color .15s; }
        input:focus, select:focus, textarea:focus { border-color: #1a1a1a; }
        input::placeholder, textarea::placeholder { color: #bbb; }
        label { font-size: 12px; font-weight: 600; color: #666; text-transform: uppercase; letter-spacing: .06em; display: block; margin-bottom: 5px; }
        button { font-family: inherit; cursor: pointer; }
        .card { background: #fff; border-radius: 12px; border: 1.5px solid #e8e6e0; }
        .btn { padding: 9px 18px; border-radius: 8px; font-size: 13px; font-weight: 600; border: none; transition: opacity .15s, transform .1s; }
        .btn:hover { opacity: .82; }
        .btn-dark { background: #1a1a1a; color: #fff; }
        .btn-outline { background: transparent; border: 1.5px solid #e2e0db; color: #555; }
        .btn-outline:hover { border-color: #1a1a1a; color: #1a1a1a; opacity: 1; }
        .btn-sm { padding: 6px 12px; font-size: 12px; border-radius: 6px; }
        .btn-red { background: #fee2e2; color: #dc2626; border: 1.5px solid #fecaca; }
        .overlay { position:fixed; inset:0; background:rgba(0,0,0,.35); z-index:100; display:flex; align-items:center; justify-content:center; padding:20px; }
        .modal { background:#fff; border-radius:16px; padding:28px; width:100%; max-width:520px; max-height:90vh; overflow-y:auto; }
        .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
        @media(max-width:540px){ .grid2 { grid-template-columns:1fr; } }
        ::-webkit-scrollbar { width:5px; } ::-webkit-scrollbar-thumb { background:#ddd; border-radius:3px; }
        .row { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
        .badge { display:inline-flex; align-items:center; gap:5px; padding:3px 9px; border-radius:20px; font-size:12px; font-weight:500; background:#f0ede8; color:#555; }
        .progress { height:5px; background:#eee; border-radius:3px; overflow:hidden; margin-top:5px; }
        .progress-fill { height:100%; background:#1a1a1a; border-radius:3px; transition:width .5s; }
        .tag { padding:2px 8px; border-radius:5px; font-size:11px; font-weight:600; background:#f0ede8; color:#555; }
        hr { border:none; border-top:1.5px solid #f0ede8; margin:14px 0; }
        .dot { width:7px; height:7px; border-radius:50%; display:inline-block; flex-shrink:0; }
      `}</style>

      {/* Header */}
      <div style={{ background: "#fff", borderBottom: "1.5px solid #e8e6e0", padding: "0 24px", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", gap: 32 }}>
          <div style={{ padding: "16px 0", fontWeight: 700, fontSize: 17, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>BookEase</div>
          <div style={{ display: "flex", overflowX: "auto" }}>
            {tabs.map(t => (
              <button key={t.k} onClick={() => setTab(t.k as any)}
                style={{ padding: "18px 18px", background: "none", border: "none", borderBottom: `2px solid ${tab === t.k ? "#1a1a1a" : "transparent"}`, color: tab === t.k ? "#1a1a1a" : "#999", fontSize: 14, fontWeight: tab === t.k ? 600 : 400, cursor: "pointer", whiteSpace: "nowrap", transition: "color .15s" }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px" }}>
        {tab === "appt" && <ApptTab appointments={appointments} employees={employees} services={services} reviews={reviews} onStatus={setStatus} onNew={() => setModal("book")} onReview={a => { setReviewAppt(a); setModal("review"); }} />}
        {tab === "staff" && <StaffTab employees={employees} services={services} appointments={appointments} reviews={reviews} onAdd={() => { setEditEmp(null); setModal("emp"); }} onEdit={e => { setEditEmp(e); setModal("emp"); }} onDelete={id => setEmployees(p => p.filter(e => e.id !== id))} />}
        {tab === "svc" && <SvcTab services={services} appointments={appointments} onAdd={() => { setEditSvc(null); setModal("svc"); }} onEdit={s => { setEditSvc(s); setModal("svc"); }} onDelete={id => setServices(p => p.filter(s => s.id !== id))} />}
        {tab === "reviews" && <ReviewsTab reviews={reviews} employees={employees} onReply={(rid: string, reply: string) => setReviews(p => p.map(r => r.id === rid ? {...r, reply} : r))} />}
        {tab === "stats" && <StatsTab appointments={appointments} services={services} employees={employees} />}
      </div>

      {modal === "book" && <BookModal employees={employees} services={services} appointments={appointments} onClose={() => setModal(null)} onSave={(a: Appointment) => { setAppointments(p => [...p, a]); setModal(null); }} />}
      {modal === "emp" && <EmpModal services={services} editing={editEmp} onClose={() => setModal(null)} onSave={(e: Employee) => { editEmp ? setEmployees(p => p.map(x => x.id === e.id ? e : x)) : setEmployees(p => [...p, e]); setModal(null); }} />}
      {modal === "svc" && <SvcModal editing={editSvc} onClose={() => setModal(null)} onSave={(s: Service) => { editSvc ? setServices(p => p.map(x => x.id === s.id ? s : x)) : setServices(p => [...p, s]); setModal(null); }} />}
      {modal === "review" && reviewAppt && <ReviewModal appt={reviewAppt} employees={employees} services={services} onClose={() => setModal(null)} onSave={(r: Review) => { setReviews(p => [...p, r]); setModal(null); }} />}
    </div>
  );
}

// ── Appointments Tab ───────────────────────────────────
function ApptTab({ appointments, employees, services, reviews, onStatus, onNew, onReview }: any) {
  const [sf, setSf] = useState<Status|"all">("all");
  const [df, setDf] = useState(""); const [ef, setEf] = useState("");
  const list = appointments.filter((a: Appointment) => (sf==="all"||a.status===sf) && (!df||a.date===df) && (!ef||a.employeeId===ef));
  return (
    <div>
      <div className="row" style={{ justifyContent:"space-between", marginBottom:20 }}>
        <div>
          <h2 style={{ fontSize:20, fontWeight:700 }}>Lịch hẹn</h2>
          <p style={{ fontSize:13, color:"#888", marginTop:2 }}>{appointments.length} lịch hẹn</p>
        </div>
        <button className="btn btn-dark" onClick={onNew}>+ Đặt lịch</button>
      </div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:14 }}>
        {(["all","pending","confirmed","completed","cancelled"] as const).map(s => {
          const cnt = s==="all" ? appointments.length : appointments.filter((a:Appointment)=>a.status===s).length;
          return <button key={s} onClick={()=>setSf(s)} style={{ padding:"5px 14px", borderRadius:20, fontSize:12, fontWeight:500, border:`1.5px solid ${sf===s?"#1a1a1a":"#e2e0db"}`, background:sf===s?"#1a1a1a":"#fff", color:sf===s?"#fff":"#666", cursor:"pointer", transition:"all .15s" }}>{s==="all"?"Tất cả":STATUS[s].label} ({cnt})</button>;
        })}
      </div>
      <div className="row" style={{ marginBottom:16, gap:8 }}>
        <input type="date" value={df} onChange={e=>setDf(e.target.value)} style={{ width:160 }} />
        <select value={ef} onChange={e=>setEf(e.target.value)} style={{ width:180 }}>
          <option value="">Tất cả nhân viên</option>
          {employees.map((e:Employee)=><option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        {(df||ef) && <button className="btn btn-outline btn-sm" onClick={()=>{setDf("");setEf("");}}>Xóa lọc</button>}
        <span style={{ fontSize:13, color:"#aaa", marginLeft:"auto" }}>{list.length} kết quả</span>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {list.length===0 && <div className="card" style={{ padding:40, textAlign:"center", color:"#ccc", fontSize:14 }}>Không có lịch hẹn nào</div>}
        {list.map((a:Appointment) => {
          const emp = employees.find((e:Employee)=>e.id===a.employeeId);
          const svc = services.find((s:Service)=>s.id===a.serviceId);
          const hasRev = reviews.some((r:Review)=>r.appointmentId===a.id);
          const st = STATUS[a.status];
          return (
            <div key={a.id} className="card" style={{ padding:"14px 18px", display:"flex", alignItems:"center", gap:14, flexWrap:"wrap" }}>
              <div style={{ flex:1, minWidth:150 }}>
                <div style={{ fontWeight:600, fontSize:14 }}>{a.customerName}</div>
                <div style={{ fontSize:12, color:"#999", marginTop:1 }}>{a.customerPhone}</div>
              </div>
              <div style={{ minWidth:130 }}>
                <div style={{ fontSize:13, fontWeight:500 }}>{svc?.name}</div>
                <div style={{ fontSize:12, color:"#999", marginTop:1 }}>{emp?.name}</div>
              </div>
              <div style={{ minWidth:100, fontSize:13 }}>
                <div style={{ fontWeight:500 }}>{fmtDate(a.date)}</div>
                <div style={{ color:"#999", marginTop:1 }}>{a.time} · {svc?.duration}p</div>
              </div>
              <div style={{ fontWeight:700, fontSize:14 }}>{svc?fmt(svc.price):""}</div>
              <div className="row" style={{ gap:6 }}>
                <span className="badge"><span className="dot" style={{ background:st.dot }}/>{st.label}</span>
                {a.status==="pending"&&<><button className="btn btn-outline btn-sm" onClick={()=>onStatus(a.id,"confirmed")}>Duyệt</button><button className="btn btn-red btn-sm" onClick={()=>onStatus(a.id,"cancelled")}>Hủy</button></>}
                {a.status==="confirmed"&&<button className="btn btn-outline btn-sm" onClick={()=>onStatus(a.id,"completed")}>Hoàn thành</button>}
                {a.status==="completed"&&!hasRev&&<button className="btn btn-outline btn-sm" onClick={()=>onReview(a)}>Đánh giá</button>}
              </div>
              {a.notes&&<div style={{ width:"100%", fontSize:12, color:"#999", background:"#f8f7f4", padding:"5px 10px", borderRadius:6 }}>📝 {a.notes}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Staff Tab ──────────────────────────────────────────
function StaffTab({ employees, services, appointments, reviews, onAdd, onEdit, onDelete }: any) {
  return (
    <div>
      <div className="row" style={{ justifyContent:"space-between", marginBottom:20 }}>
        <div><h2 style={{ fontSize:20, fontWeight:700 }}>Nhân viên</h2><p style={{ fontSize:13, color:"#888", marginTop:2 }}>{employees.length} nhân viên</p></div>
        <button className="btn btn-dark" onClick={onAdd}>+ Thêm</button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(290px, 1fr))", gap:12 }}>
        {employees.map((emp:Employee) => {
          const er = reviews.filter((r:Review)=>r.employeeId===emp.id);
          const avg = er.length?(er.reduce((s:number,r:Review)=>s+r.rating,0)/er.length).toFixed(1):"–";
          const todayCnt = appointments.filter((a:Appointment)=>a.employeeId===emp.id&&a.date===new Date().toISOString().split("T")[0]&&a.status!=="cancelled").length;
          return (
            <div key={emp.id} className="card" style={{ padding:20 }}>
              <div className="row" style={{ justifyContent:"space-between", alignItems:"flex-start" }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:15 }}>{emp.name}</div>
                  <div style={{ fontSize:12, color:"#888", marginTop:2 }}>{emp.role}</div>
                  <div style={{ fontSize:12, color:"#888", marginTop:3 }}>⭐ {avg} · Hôm nay: {todayCnt}/{emp.maxPerDay}</div>
                </div>
                <div className="row" style={{ gap:5 }}>
                  <button className="btn btn-outline btn-sm" onClick={()=>onEdit(emp)}>Sửa</button>
                  <button className="btn btn-red btn-sm" onClick={()=>onDelete(emp.id)}>Xóa</button>
                </div>
              </div>
              <hr/>
              <div style={{ marginBottom:10 }}>
                <div style={{ fontSize:11, fontWeight:700, color:"#bbb", textTransform:"uppercase", letterSpacing:".06em", marginBottom:6 }}>Lịch làm việc</div>
                <div className="row" style={{ gap:4 }}>
                  {DAY_KEYS.map((dk,i)=><span key={dk} style={{ fontSize:11, fontWeight:700, padding:"3px 7px", borderRadius:5, background:emp.schedule[dk]?"#1a1a1a":"#f0ede8", color:emp.schedule[dk]?"#fff":"#ccc" }}>{DAY_LABELS[i]}</span>)}
                </div>
              </div>
              <div>
                <div style={{ fontSize:11, fontWeight:700, color:"#bbb", textTransform:"uppercase", letterSpacing:".06em", marginBottom:6 }}>Dịch vụ</div>
                <div className="row" style={{ gap:4, flexWrap:"wrap" }}>
                  {emp.serviceIds.map((sid:string)=><span key={sid} className="tag">{services.find((s:Service)=>s.id===sid)?.name}</span>)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Services Tab ───────────────────────────────────────
function SvcTab({ services, appointments, onAdd, onEdit, onDelete }: any) {
  return (
    <div>
      <div className="row" style={{ justifyContent:"space-between", marginBottom:20 }}>
        <div><h2 style={{ fontSize:20, fontWeight:700 }}>Dịch vụ</h2><p style={{ fontSize:13, color:"#888", marginTop:2 }}>{services.length} dịch vụ</p></div>
        <button className="btn btn-dark" onClick={onAdd}>+ Thêm</button>
      </div>
      <div className="card" style={{ overflow:"hidden" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 90px 100px 70px 70px 90px", gap:12, padding:"10px 18px", fontSize:11, fontWeight:700, color:"#bbb", textTransform:"uppercase", letterSpacing:".06em", borderBottom:"1.5px solid #f0ede8" }}>
          <span>Tên dịch vụ</span><span>Danh mục</span><span>Giá</span><span>Phút</span><span>Lịch hẹn</span><span></span>
        </div>
        {services.map((svc:Service, i:number) => {
          const cnt = appointments.filter((a:Appointment)=>a.serviceId===svc.id&&a.status!=="cancelled").length;
          return (
            <div key={svc.id} style={{ display:"grid", gridTemplateColumns:"1fr 90px 100px 70px 70px 90px", gap:12, padding:"13px 18px", alignItems:"center", borderBottom:i<services.length-1?"1.5px solid #f8f7f4":"none", background:"#fff" }}>
              <span style={{ fontWeight:600, fontSize:14 }}>{svc.name}</span>
              <span className="tag" style={{ width:"fit-content" }}>{svc.category}</span>
              <span style={{ fontWeight:600, fontSize:14 }}>{fmt(svc.price)}</span>
              <span style={{ fontSize:13, color:"#888" }}>{svc.duration}</span>
              <span style={{ fontSize:13, color:"#888" }}>{cnt}</span>
              <div className="row" style={{ gap:5 }}>
                <button className="btn btn-outline btn-sm" onClick={()=>onEdit(svc)}>Sửa</button>
                <button className="btn btn-red btn-sm" onClick={()=>onDelete(svc.id)}>Xóa</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Reviews Tab ────────────────────────────────────────
function ReviewsTab({ reviews, employees, onReply }: any) {
  const [replyId, setReplyId] = useState<string|null>(null);
  const [replyText, setReplyText] = useState("");
  return (
    <div>
      <h2 style={{ fontSize:20, fontWeight:700, marginBottom:4 }}>Đánh giá</h2>
      <p style={{ fontSize:13, color:"#888", marginBottom:20 }}>{reviews.length} đánh giá</p>
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:22 }}>
        {employees.map((emp:Employee) => {
          const er = reviews.filter((r:Review)=>r.employeeId===emp.id);
          const avg = er.length?(er.reduce((s:number,r:Review)=>s+r.rating,0)/er.length).toFixed(1):"–";
          return (
            <div key={emp.id} className="card" style={{ padding:"12px 16px" }}>
              <div style={{ fontWeight:600, fontSize:13 }}>{emp.name}</div>
              <div style={{ fontSize:14, color:"#f59e0b", fontWeight:700, marginTop:2 }}>★ {avg} <span style={{ fontSize:11, color:"#bbb", fontWeight:400 }}>({er.length})</span></div>
            </div>
          );
        })}
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {reviews.length===0&&<div className="card" style={{ padding:40, textAlign:"center", color:"#ccc", fontSize:14 }}>Chưa có đánh giá</div>}
        {reviews.map((r:Review) => {
          const emp = employees.find((e:Employee)=>e.id===r.employeeId);
          return (
            <div key={r.id} className="card" style={{ padding:18 }}>
              <div className="row" style={{ justifyContent:"space-between", flexWrap:"wrap", gap:8 }}>
                <div>
                  <div style={{ fontWeight:600 }}>{r.customerName}</div>
                  <div style={{ fontSize:12, color:"#999", marginTop:1 }}>→ {emp?.name}</div>
                </div>
                <div style={{ color:"#f59e0b", fontSize:15, letterSpacing:2 }}>{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</div>
              </div>
              {r.comment&&<p style={{ fontSize:14, color:"#555", marginTop:10, lineHeight:1.6 }}>{r.comment}</p>}
              {r.reply&&(
                <div style={{ marginTop:10, padding:"10px 14px", background:"#f8f7f4", borderRadius:8, borderLeft:"3px solid #e2e0db" }}>
                  <div style={{ fontSize:11, fontWeight:700, color:"#bbb", textTransform:"uppercase", letterSpacing:".06em", marginBottom:3 }}>Phản hồi từ {emp?.name}</div>
                  <p style={{ fontSize:13, color:"#555" }}>{r.reply}</p>
                </div>
              )}
              {!r.reply&&(
                replyId===r.id ? (
                  <div style={{ marginTop:12 }}>
                    <textarea value={replyText} onChange={e=>setReplyText(e.target.value)} rows={2} placeholder="Nhập phản hồi..."/>
                    <div className="row" style={{ gap:8, marginTop:8, justifyContent:"flex-end" }}>
                      <button className="btn btn-outline btn-sm" onClick={()=>{setReplyId(null);setReplyText("");}}>Hủy</button>
                      <button className="btn btn-dark btn-sm" onClick={()=>{if(replyText){onReply(r.id,replyText);setReplyId(null);setReplyText("");}}}>Gửi</button>
                    </div>
                  </div>
                ) : <button onClick={()=>setReplyId(r.id)} style={{ background:"none", border:"none", color:"#888", fontSize:12, fontWeight:500, cursor:"pointer", marginTop:10, textDecoration:"underline" }}>Phản hồi</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Stats Tab ──────────────────────────────────────────
function StatsTab({ appointments, services, employees }: any) {
  const [month, setMonth] = useState("2025-06");
  const ma = appointments.filter((a:Appointment)=>a.date.startsWith(month));
  const comp = appointments.filter((a:Appointment)=>a.status==="completed");
  const totalRev = comp.reduce((s:number,a:Appointment)=>s+(services.find((sv:Service)=>sv.id===a.serviceId)?.price||0),0);
  const monthRev = ma.filter((a:Appointment)=>a.status==="completed").reduce((s:number,a:Appointment)=>s+(services.find((sv:Service)=>sv.id===a.serviceId)?.price||0),0);
  const revBySvc = services.map((s:Service)=>({ name:s.name, rev:ma.filter((a:Appointment)=>a.serviceId===s.id&&a.status==="completed").length*s.price })).filter((x:any)=>x.rev>0).sort((a:any,b:any)=>b.rev-a.rev);
  const revByEmp = employees.map((e:Employee)=>({ name:e.name, rev:ma.filter((a:Appointment)=>a.employeeId===e.id&&a.status==="completed").reduce((s:number,a:Appointment)=>s+(services.find((sv:Service)=>sv.id===a.serviceId)?.price||0),0) })).filter((x:any)=>x.rev>0).sort((a:any,b:any)=>b.rev-a.rev);
  const maxS=Math.max(1,...revBySvc.map((x:any)=>x.rev)); const maxE=Math.max(1,...revByEmp.map((x:any)=>x.rev));
  return (
    <div>
      <div className="row" style={{ justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:12 }}>
        <div><h2 style={{ fontSize:20, fontWeight:700 }}>Thống kê</h2><p style={{ fontSize:13, color:"#888", marginTop:2 }}>Báo cáo kinh doanh</p></div>
        <div className="row" style={{ gap:8 }}><label style={{ margin:0, fontSize:12, color:"#888" }}>Tháng</label><input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={{ width:150 }}/></div>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(160px,1fr))", gap:10, marginBottom:22 }}>
        {[["Lịch hẹn tháng",ma.length],["Doanh thu tháng",fmt(monthRev)],["Tổng hoàn thành",comp.length],["Tổng doanh thu",fmt(totalRev)]].map(([l,v],i)=>(
          <div key={i} className="card" style={{ padding:"16px 18px" }}>
            <div style={{ fontSize:22, fontWeight:700 }}>{v}</div>
            <div style={{ fontSize:12, color:"#888", marginTop:3 }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <div className="card" style={{ padding:20 }}>
          <div style={{ fontWeight:700, fontSize:14, marginBottom:16 }}>Doanh thu theo dịch vụ</div>
          {revBySvc.length===0?<p style={{ fontSize:13, color:"#bbb" }}>Không có dữ liệu</p>:revBySvc.map((x:any)=>(
            <div key={x.name} style={{ marginBottom:12 }}>
              <div className="row" style={{ justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:13 }}>{x.name}</span><span style={{ fontSize:13, fontWeight:600 }}>{fmt(x.rev)}</span>
              </div>
              <div className="progress"><div className="progress-fill" style={{ width:(x.rev/maxS*100)+"%" }}/></div>
            </div>
          ))}
        </div>
        <div className="card" style={{ padding:20 }}>
          <div style={{ fontWeight:700, fontSize:14, marginBottom:16 }}>Doanh thu theo nhân viên</div>
          {revByEmp.length===0?<p style={{ fontSize:13, color:"#bbb" }}>Không có dữ liệu</p>:revByEmp.map((x:any)=>(
            <div key={x.name} style={{ marginBottom:12 }}>
              <div className="row" style={{ justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:13 }}>{x.name}</span><span style={{ fontSize:13, fontWeight:600 }}>{fmt(x.rev)}</span>
              </div>
              <div className="progress"><div className="progress-fill" style={{ width:(x.rev/maxE*100)+"%" }}/></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Book Modal ─────────────────────────────────────────
function BookModal({ employees, services, appointments, onClose, onSave }: any) {
  const [f, setF] = useState({ customerName:"", customerPhone:"", serviceId:"", employeeId:"", date:"", time:"", notes:"" });
  const [err, setErr] = useState("");
  const F = (k: string, v: string) => setF(p => ({...p, [k]: v}));
  const avail = useMemo(() => !f.serviceId?employees:employees.filter((e:Employee)=>e.serviceIds.includes(f.serviceId)), [f.serviceId, employees]);
  const slots = useMemo(() => {
    if (!f.employeeId||!f.date) return [];
    const emp = employees.find((e:Employee)=>e.id===f.employeeId);
    const sc = emp?.schedule[getDK(f.date)];
    if (!sc) return [];
    const taken = appointments.filter((a:Appointment)=>a.employeeId===f.employeeId&&a.date===f.date&&a.status!=="cancelled").map((a:Appointment)=>a.time);
    if (taken.length>=emp.maxPerDay) return [];
    const res: string[] = [];
    let [sh,sm] = sc.start.split(":").map(Number);
    const [eh,em] = sc.end.split(":").map(Number);
    while (sh*60+sm+30<=eh*60+em) { const t=`${String(sh).padStart(2,"0")}:${String(sm).padStart(2,"0")}`; if(!taken.includes(t))res.push(t); sm+=30; if(sm>=60){sh++;sm-=60;} }
    return res;
  }, [f.employeeId, f.date, appointments, employees]);
  const submit = () => {
    if (!f.customerName||!f.customerPhone||!f.serviceId||!f.employeeId||!f.date||!f.time) { setErr("Vui lòng điền đầy đủ thông tin"); return; }
    if (appointments.find((a:Appointment)=>a.employeeId===f.employeeId&&a.date===f.date&&a.time===f.time&&a.status!=="cancelled")) { setErr("Khung giờ đã có người đặt"); return; }
    onSave({ id:"a"+Date.now(), ...f, status:"pending" });
  };
  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="row" style={{ justifyContent:"space-between", marginBottom:20 }}>
          <h3 style={{ fontSize:18, fontWeight:700 }}>Đặt lịch hẹn</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, color:"#aaa", cursor:"pointer" }}>×</button>
        </div>
        {err&&<div style={{ background:"#fee2e2", border:"1px solid #fecaca", borderRadius:8, padding:"9px 12px", fontSize:13, color:"#dc2626", marginBottom:14 }}>{err}</div>}
        <div className="grid2">
          <div><label>Họ tên *</label><input value={f.customerName} onChange={e=>F("customerName",e.target.value)} placeholder="Nguyễn Văn A"/></div>
          <div><label>Điện thoại *</label><input value={f.customerPhone} onChange={e=>F("customerPhone",e.target.value)} placeholder="0901234567"/></div>
        </div>
        <div style={{ marginTop:14 }}><label>Dịch vụ *</label>
          <select value={f.serviceId} onChange={e=>{F("serviceId",e.target.value);F("employeeId","");F("time","");}}>
            <option value="">-- Chọn dịch vụ --</option>
            {services.map((s:Service)=><option key={s.id} value={s.id}>{s.name} — {fmt(s.price)} ({s.duration}p)</option>)}
          </select>
        </div>
        <div style={{ marginTop:14 }}><label>Nhân viên *</label>
          <select value={f.employeeId} onChange={e=>{F("employeeId",e.target.value);F("time","");}} disabled={!f.serviceId}>
            <option value="">-- Chọn nhân viên --</option>
            {avail.map((e:Employee)=><option key={e.id} value={e.id}>{e.name} — {e.role}</option>)}
          </select>
        </div>
        <div className="grid2" style={{ marginTop:14 }}>
          <div><label>Ngày hẹn *</label><input type="date" value={f.date} onChange={e=>{F("date",e.target.value);F("time","");}}/></div>
          <div><label>Giờ hẹn *</label>
            {f.employeeId&&f.date ? (slots.length ? <select value={f.time} onChange={e=>F("time",e.target.value)}><option value="">-- Chọn giờ --</option>{slots.map((t:string)=><option key={t} value={t}>{t}</option>)}</select> : <div style={{ padding:"9px 12px", fontSize:13, color:"#dc2626", background:"#fee2e2", borderRadius:8 }}>Không còn chỗ</div>) : <input disabled placeholder="Chọn nhân viên & ngày"/>}
          </div>
        </div>
        <div style={{ marginTop:14 }}><label>Ghi chú</label><textarea value={f.notes} onChange={e=>F("notes",e.target.value)} rows={2} placeholder="Yêu cầu đặc biệt..."/></div>
        <div className="row" style={{ justifyContent:"flex-end", gap:8, marginTop:20 }}>
          <button className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button className="btn btn-dark" onClick={submit}>Xác nhận</button>
        </div>
      </div>
    </div>
  );
}

// ── Employee Modal ─────────────────────────────────────
function EmpModal({ services, editing, onClose, onSave }: any) {
  const [f, setF] = useState<Employee>(editing||{ id:"e"+Date.now(), name:"", role:"", maxPerDay:8, serviceIds:[], schedule:{mon:null,tue:null,wed:null,thu:null,fri:null,sat:null,sun:null} });
  const toggleDay = (dk:string) => setF(p=>({...p, schedule:{...p.schedule,[dk]:p.schedule[dk]?null:{start:"09:00",end:"17:00"}}}));
  const toggleSvc = (id:string) => setF(p=>({...p, serviceIds:p.serviceIds.includes(id)?p.serviceIds.filter(s=>s!==id):[...p.serviceIds,id]}));
  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal" style={{ maxWidth:580 }}>
        <div className="row" style={{ justifyContent:"space-between", marginBottom:20 }}>
          <h3 style={{ fontSize:18, fontWeight:700 }}>{editing?"Sửa nhân viên":"Thêm nhân viên"}</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, color:"#aaa", cursor:"pointer" }}>×</button>
        </div>
        <div className="grid2">
          <div><label>Họ tên *</label><input value={f.name} onChange={e=>setF(p=>({...p,name:e.target.value}))}/></div>
          <div><label>Chuyên môn</label><input value={f.role} onChange={e=>setF(p=>({...p,role:e.target.value}))}/></div>
        </div>
        <div style={{ marginTop:14 }}><label>Tối đa khách/ngày</label><input type="number" min={1} value={f.maxPerDay} onChange={e=>setF(p=>({...p,maxPerDay:+e.target.value}))}/></div>
        <div style={{ marginTop:16 }}>
          <label style={{ marginBottom:8 }}>Lịch làm việc</label>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {DAY_KEYS.map((dk,i)=>(
              <div key={dk} className="row" style={{ gap:10 }}>
                <button onClick={()=>toggleDay(dk)} style={{ width:34, padding:"5px 0", borderRadius:6, border:`1.5px solid ${f.schedule[dk]?"#1a1a1a":"#e2e0db"}`, background:f.schedule[dk]?"#1a1a1a":"#fff", color:f.schedule[dk]?"#fff":"#ccc", fontSize:11, fontWeight:700, cursor:"pointer", flexShrink:0 }}>{DAY_LABELS[i]}</button>
                {f.schedule[dk]&&<><input type="time" value={f.schedule[dk]!.start} onChange={e=>setF(p=>({...p,schedule:{...p.schedule,[dk]:{...p.schedule[dk]!,start:e.target.value}}}))} style={{ width:110 }}/><span style={{ color:"#bbb" }}>–</span><input type="time" value={f.schedule[dk]!.end} onChange={e=>setF(p=>({...p,schedule:{...p.schedule,[dk]:{...p.schedule[dk]!,end:e.target.value}}}))} style={{ width:110 }}/></>}
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop:16 }}>
          <label style={{ marginBottom:8 }}>Dịch vụ phụ trách</label>
          <div className="row" style={{ gap:6, flexWrap:"wrap" }}>
            {services.map((s:Service)=><button key={s.id} onClick={()=>toggleSvc(s.id)} style={{ padding:"5px 12px", borderRadius:20, fontSize:12, fontWeight:500, border:`1.5px solid ${f.serviceIds.includes(s.id)?"#1a1a1a":"#e2e0db"}`, background:f.serviceIds.includes(s.id)?"#1a1a1a":"#fff", color:f.serviceIds.includes(s.id)?"#fff":"#666", cursor:"pointer" }}>{s.name}</button>)}
          </div>
        </div>
        <div className="row" style={{ justifyContent:"flex-end", gap:8, marginTop:20 }}>
          <button className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button className="btn btn-dark" onClick={()=>f.name&&onSave(f)}>Lưu</button>
        </div>
      </div>
    </div>
  );
}

// ── Service Modal ──────────────────────────────────────
function SvcModal({ editing, onClose, onSave }: any) {
  const [f, setF] = useState<Service>(editing||{ id:"s"+Date.now(), name:"", category:"Tóc", price:0, duration:30 });
  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="row" style={{ justifyContent:"space-between", marginBottom:20 }}>
          <h3 style={{ fontSize:18, fontWeight:700 }}>{editing?"Sửa dịch vụ":"Thêm dịch vụ"}</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, color:"#aaa", cursor:"pointer" }}>×</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div><label>Tên dịch vụ *</label><input value={f.name} onChange={e=>setF(p=>({...p,name:e.target.value}))}/></div>
          <div><label>Danh mục</label><select value={f.category} onChange={e=>setF(p=>({...p,category:e.target.value}))}>{["Tóc","Spa","Y tế","Làm đẹp","Sửa chữa"].map(c=><option key={c} value={c}>{c}</option>)}</select></div>
          <div className="grid2">
            <div><label>Giá (VNĐ)</label><input type="number" min={0} value={f.price} onChange={e=>setF(p=>({...p,price:+e.target.value}))}/></div>
            <div><label>Thời gian (phút)</label><input type="number" min={15} step={15} value={f.duration} onChange={e=>setF(p=>({...p,duration:+e.target.value}))}/></div>
          </div>
        </div>
        <div className="row" style={{ justifyContent:"flex-end", gap:8, marginTop:20 }}>
          <button className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button className="btn btn-dark" onClick={()=>f.name&&onSave(f)}>Lưu</button>
        </div>
      </div>
    </div>
  );
}

// ── Review Modal ───────────────────────────────────────
function ReviewModal({ appt, employees, services, onClose, onSave }: any) {
  const [rating, setRating] = useState(5); const [hover, setHover] = useState(0); const [comment, setComment] = useState("");
  const emp = employees.find((e:Employee)=>e.id===appt.employeeId);
  const svc = services.find((s:Service)=>s.id===appt.serviceId);
  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="row" style={{ justifyContent:"space-between", marginBottom:20 }}>
          <h3 style={{ fontSize:18, fontWeight:700 }}>Đánh giá dịch vụ</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, color:"#aaa", cursor:"pointer" }}>×</button>
        </div>
        <div style={{ padding:"12px 14px", background:"#f8f7f4", borderRadius:8, marginBottom:20 }}>
          <div style={{ fontWeight:600 }}>{svc?.name}</div>
          <div style={{ fontSize:12, color:"#999", marginTop:2 }}>{emp?.name} · {fmtDate(appt.date)} {appt.time}</div>
        </div>
        <div style={{ textAlign:"center", marginBottom:20 }}>
          <div style={{ fontSize:11, fontWeight:700, color:"#bbb", textTransform:"uppercase", letterSpacing:".06em", marginBottom:10 }}>Số sao</div>
          <div style={{ display:"flex", gap:6, justifyContent:"center" }}>
            {[1,2,3,4,5].map(s=><button key={s} onMouseEnter={()=>setHover(s)} onMouseLeave={()=>setHover(0)} onClick={()=>setRating(s)} style={{ background:"none", border:"none", fontSize:28, cursor:"pointer", color:s<=(hover||rating)?"#f59e0b":"#ddd", transition:"all .1s", transform:s<=(hover||rating)?"scale(1.15)":"scale(1)" }}>★</button>)}
          </div>
          <div style={{ fontSize:13, color:"#888", marginTop:6 }}>{["","Tệ","Không tốt","Bình thường","Tốt","Xuất sắc"][rating]}</div>
        </div>
        <div><label>Nhận xét</label><textarea value={comment} onChange={e=>setComment(e.target.value)} rows={3} placeholder="Chia sẻ trải nghiệm..."/></div>
        <div className="row" style={{ justifyContent:"flex-end", gap:8, marginTop:20 }}>
          <button className="btn btn-outline" onClick={onClose}>Hủy</button>
          <button className="btn btn-dark" onClick={()=>onSave({ id:"r"+Date.now(), appointmentId:appt.id, employeeId:appt.employeeId, customerName:appt.customerName, rating, comment })}>Gửi đánh giá</button>
        </div>
      </div>
    </div>
  );
}