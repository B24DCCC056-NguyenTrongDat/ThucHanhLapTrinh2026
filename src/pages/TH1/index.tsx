/**
 * BookEase - Ứng dụng đặt lịch hẹn
 * Single file TSX - Redux Toolkit + LocalStorage
 *
 * Cách chạy:
 *   npx create-react-app bookease --template typescript
 *   npm install @reduxjs/toolkit react-redux
 *   Thay toàn bộ src/App.tsx bằng file này
 */

import React, { useState, useEffect } from "react";
import { configureStore, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Provider, useSelector, useDispatch } from "react-redux";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
interface Service {
  id: string; name: string; cat: string; dur: number; price: number;
}
interface Employee {
  id: string; name: string; avatar: string; role: string; phone: string;
  max: number; services: string[];
  schedule: Partial<Record<string, [string, string]>>;
}
interface Appointment {
  id: string; name: string; phone: string;
  svcId: string; empId: string; date: string; time: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  note: string; createdAt: string;
}
interface Review {
  id: string; apptId: string; empId: string; svcId: string;
  customer: string; rating: number; comment: string;
  reply: string; createdAt: string;
}
interface RootState {
  services: Service[]; employees: Employee[];
  appointments: Appointment[]; reviews: Review[];
}

// ─────────────────────────────────────────────
// INITIAL DATA
// ─────────────────────────────────────────────
const INIT_SERVICES: Service[] = [
  { id: "s1", name: "Cắt tóc nam",      cat: "Tóc",      dur: 30,  price: 80000  },
  { id: "s2", name: "Uốn tóc",           cat: "Tóc",      dur: 90,  price: 350000 },
  { id: "s3", name: "Nhuộm tóc",         cat: "Tóc",      dur: 120, price: 500000 },
  { id: "s4", name: "Chăm sóc da mặt",  cat: "Spa",      dur: 45,  price: 180000 },
  { id: "s5", name: "Massage toàn thân", cat: "Spa",      dur: 60,  price: 250000 },
  { id: "s6", name: "Khám tổng quát",   cat: "Y tế",     dur: 45,  price: 300000 },
  { id: "s7", name: "Sửa điện thoại",   cat: "Sửa chữa", dur: 60,  price: 150000 },
];
const INIT_EMPLOYEES: Employee[] = [
  { id: "e1", name: "Nguyễn Văn An",  avatar: "NVA", role: "Thợ tóc",         phone: "0912345678", max: 8,  services: ["s1","s2","s3"], schedule: { Mon:["09:00","18:00"], Tue:["09:00","18:00"], Wed:["09:00","18:00"], Thu:["09:00","18:00"], Fri:["09:00","18:00"] } },
  { id: "e2", name: "Trần Thị Bình",  avatar: "TTB", role: "Chuyên viên Spa",  phone: "0987654321", max: 6,  services: ["s4","s5"],       schedule: { Mon:["08:00","17:00"], Tue:["08:00","17:00"], Thu:["08:00","17:00"], Fri:["08:00","17:00"], Sat:["09:00","15:00"] } },
  { id: "e3", name: "Lê Minh Cường",  avatar: "LMC", role: "Bác sĩ",           phone: "0934567890", max: 10, services: ["s6"],             schedule: { Mon:["07:00","16:00"], Tue:["07:00","16:00"], Wed:["07:00","16:00"], Thu:["07:00","16:00"], Fri:["07:00","12:00"] } },
  { id: "e4", name: "Phạm Thị Dung",  avatar: "PTD", role: "Kỹ thuật viên",   phone: "0945678901", max: 7,  services: ["s7"],             schedule: { Mon:["08:00","18:00"], Tue:["08:00","18:00"], Wed:["08:00","18:00"], Thu:["08:00","18:00"], Sat:["09:00","17:00"] } },
];
const INIT_APPOINTMENTS: Appointment[] = [
  { id: "a1", name: "Hoàng Văn E", phone: "0901111111", svcId: "s1", empId: "e1", date: "2025-01-20", time: "10:00", status: "completed", note: "",               createdAt: "2025-01-18T08:00:00" },
  { id: "a2", name: "Vũ Thị F",    phone: "0902222222", svcId: "s4", empId: "e2", date: "2025-01-21", time: "14:00", status: "confirmed", note: "Phòng yên tĩnh", createdAt: "2025-01-19T09:00:00" },
  { id: "a3", name: "Đặng Văn G",  phone: "0903333333", svcId: "s6", empId: "e3", date: "2025-01-22", time: "09:00", status: "pending",   note: "",               createdAt: "2025-01-20T10:00:00" },
  { id: "a4", name: "Bùi Thị H",   phone: "0904444444", svcId: "s2", empId: "e1", date: "2025-01-20", time: "14:00", status: "completed", note: "",               createdAt: "2025-01-15T11:00:00" },
];
const INIT_REVIEWS: Review[] = [
  { id: "r1", apptId: "a1", empId: "e1", svcId: "s1", customer: "Hoàng Văn E", rating: 5, comment: "Rất hài lòng, thợ tay nghề cao!", reply: "Cảm ơn anh!",  createdAt: "2025-01-20T12:00:00" },
  { id: "r2", apptId: "a4", empId: "e1", svcId: "s2", customer: "Bùi Thị H",   rating: 4, comment: "Tóc đẹp nhưng hơi lâu.",          reply: "",             createdAt: "2025-01-20T16:00:00" },
];

// ─────────────────────────────────────────────
// LOCALSTORAGE HELPERS
// ─────────────────────────────────────────────
function loadLS<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
const lsMiddleware = (store: any) => (next: any) => (action: any) => {
  const r = next(action);
  const s: RootState = store.getState();
  localStorage.setItem("bk_services",     JSON.stringify(s.services));
  localStorage.setItem("bk_employees",    JSON.stringify(s.employees));
  localStorage.setItem("bk_appointments", JSON.stringify(s.appointments));
  localStorage.setItem("bk_reviews",      JSON.stringify(s.reviews));
  return r;
};

// ─────────────────────────────────────────────
// REDUX SLICES
// ─────────────────────────────────────────────
const servicesSlice = createSlice({
  name: "services", initialState: loadLS("bk_services", INIT_SERVICES),
  reducers: {
    addService:    (s, a: PayloadAction<Service>)    => { s.push(a.payload); },
    updateService: (s, a: PayloadAction<Service>)    => s.map(x => x.id === a.payload.id ? a.payload : x) as any,
    deleteService: (s, a: PayloadAction<string>)     => s.filter(x => x.id !== a.payload) as any,
  },
});
const employeesSlice = createSlice({
  name: "employees", initialState: loadLS("bk_employees", INIT_EMPLOYEES),
  reducers: {
    addEmployee:    (s, a: PayloadAction<Employee>)  => { s.push(a.payload); },
    updateEmployee: (s, a: PayloadAction<Employee>)  => s.map(x => x.id === a.payload.id ? a.payload : x) as any,
    deleteEmployee: (s, a: PayloadAction<string>)    => s.filter(x => x.id !== a.payload) as any,
  },
});
const appointmentsSlice = createSlice({
  name: "appointments", initialState: loadLS("bk_appointments", INIT_APPOINTMENTS),
  reducers: {
    addAppointment:    (s, a: PayloadAction<Appointment>)  => { s.push(a.payload); },
    updateAppointment: (s, a: PayloadAction<Appointment>)  => s.map(x => x.id === a.payload.id ? a.payload : x) as any,
    deleteAppointment: (s, a: PayloadAction<string>)       => s.filter(x => x.id !== a.payload) as any,
  },
});
const reviewsSlice = createSlice({
  name: "reviews", initialState: loadLS("bk_reviews", INIT_REVIEWS),
  reducers: {
    addReview:   (s, a: PayloadAction<Review>)                           => { s.push(a.payload); },
    replyReview: (s, a: PayloadAction<{ id: string; reply: string }>) => {
      const r = s.find(x => x.id === a.payload.id); if (r) r.reply = a.payload.reply;
    },
  },
});

const { addService, updateService, deleteService } = servicesSlice.actions;
const { addEmployee, updateEmployee, deleteEmployee } = employeesSlice.actions;
const { addAppointment, updateAppointment, deleteAppointment } = appointmentsSlice.actions;
const { addReview, replyReview } = reviewsSlice.actions;

const store = configureStore({
  reducer: {
    services:     servicesSlice.reducer,
    employees:    employeesSlice.reducer,
    appointments: appointmentsSlice.reducer,
    reviews:      reviewsSlice.reducer,
  },
  middleware: g => g().concat(lsMiddleware),
});

// ─────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────
const useAppDispatch = () => useDispatch<typeof store.dispatch>();
const useServices     = () => useSelector((s: RootState) => s.services);
const useEmployees    = () => useSelector((s: RootState) => s.employees);
const useAppointments = () => useSelector((s: RootState) => s.appointments);
const useReviews      = () => useSelector((s: RootState) => s.reviews);

// ─────────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────────
const uid = (p = "id") => p + Date.now() + Math.random().toString(36).slice(2, 5);
const fmtMoney = (n: number) => new Intl.NumberFormat("vi-VN").format(n) + "đ";
const todayStr = () => new Date().toISOString().slice(0, 10);
const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"] as const;
const DAY_VN: Record<string,string> = { Mon:"T2", Tue:"T3", Wed:"T4", Thu:"T5", Fri:"T6", Sat:"T7", Sun:"CN" };
const STATUS_CFG = {
  pending:   { label: "Chờ duyệt",  color: "#d97706", bg: "#fffbeb" },
  confirmed: { label: "Xác nhận",   color: "#2563eb", bg: "#eff6ff" },
  completed: { label: "Hoàn thành", color: "#16a34a", bg: "#f0fdf4" },
  cancelled: { label: "Đã hủy",     color: "#dc2626", bg: "#fef2f2" },
};
const RATING_LABELS = ["","Tệ","Không tốt","Bình thường","Tốt","Xuất sắc"];

function getAvgRating(empId: string, reviews: Review[]) {
  const r = reviews.filter(x => x.empId === empId);
  return r.length ? +(r.reduce((s, x) => s + x.rating, 0) / r.length).toFixed(1) : 0;
}
function getSlots(emp: Employee, date: string, dur: number, appointments: Appointment[]) {
  const dowMap: Record<number,string> = { 0:"Sun",1:"Mon",2:"Tue",3:"Wed",4:"Thu",5:"Fri",6:"Sat" };
  const dow = dowMap[new Date(date + "T12:00:00").getDay()];
  const sched = emp.schedule?.[dow];
  if (!sched) return [];
  const slots: { time: string; taken: boolean }[] = [];
  let [h, m] = sched[0].split(":").map(Number);
  const [eh, em] = sched[1].split(":").map(Number);
  while (h * 60 + m + dur <= eh * 60 + em) {
    const t = `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
    const taken = appointments.some(a => a.empId === emp.id && a.date === date && a.time === t && a.status !== "cancelled");
    slots.push({ time: t, taken });
    m += 30; if (m >= 60) { h++; m -= 60; }
  }
  return slots;
}

// ─────────────────────────────────────────────
// SMALL UI COMPONENTS
// ─────────────────────────────────────────────
const Badge: React.FC<{ status: Appointment["status"] }> = ({ status }) => {
  const c = STATUS_CFG[status];
  return <span style={{ padding:"2px 10px", borderRadius:20, fontSize:11, fontWeight:600, background:c.bg, color:c.color }}>{c.label}</span>;
};

const Stars: React.FC<{ rating: number; size?: number; interactive?: boolean; onChange?: (n:number)=>void }> = ({ rating, size=13, interactive, onChange }) => (
  <span>
    {[1,2,3,4,5].map(i => (
      <span key={i}
        onClick={() => interactive && onChange?.(i)}
        style={{ fontSize:size, color: i<=Math.round(rating) ? "#f59e0b" : "#d1d5db", cursor: interactive?"pointer":"default" }}>★</span>
    ))}
  </span>
);

const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:10, padding:16, ...style }}>{children}</div>
);

const Btn: React.FC<{
  children: React.ReactNode; onClick?: ()=>void; variant?: "primary"|"ghost"|"danger"|"success"; size?: "sm"|"md"; disabled?: boolean; style?: React.CSSProperties;
}> = ({ children, onClick, variant="primary", size="md", disabled, style }) => {
  const base: React.CSSProperties = { border:"none", borderRadius:8, cursor:disabled?"not-allowed":"pointer", fontFamily:"inherit", fontWeight:600, opacity:disabled?0.5:1, ...(size==="sm"?{padding:"4px 10px",fontSize:12}:{padding:"9px 18px",fontSize:13}) };
  const variants = {
    primary: { background:"#2563eb", color:"#fff" },
    ghost:   { background:"#f3f4f6", color:"#6b7280", border:"1px solid #e5e7eb" },
    danger:  { background:"#fef2f2", color:"#dc2626", border:"1px solid #fecaca" },
    success: { background:"#f0fdf4", color:"#16a34a", border:"1px solid #bbf7d0" },
  };
  return <button style={{ ...base, ...variants[variant], ...style }} onClick={onClick} disabled={disabled}>{children}</button>;
};

const Input: React.FC<{ label?: string } & React.InputHTMLAttributes<HTMLInputElement>> = ({ label, ...props }) => (
  <div style={{ marginBottom:12 }}>
    {label && <label style={{ display:"block", fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:4 }}>{label}</label>}
    <input {...props} style={{ width:"100%", padding:"8px 10px", border:"1px solid #d1d5db", borderRadius:8, fontSize:13, fontFamily:"inherit", outline:"none", ...props.style }} />
  </div>
);

const Select: React.FC<{ label?: string } & React.SelectHTMLAttributes<HTMLSelectElement>> = ({ label, children, ...props }) => (
  <div style={{ marginBottom:12 }}>
    {label && <label style={{ display:"block", fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:4 }}>{label}</label>}
    <select {...props} style={{ width:"100%", padding:"8px 10px", border:"1px solid #d1d5db", borderRadius:8, fontSize:13, fontFamily:"inherit", background:"#fff", ...props.style }}>
      {children}
    </select>
  </div>
);

const Modal: React.FC<{ title: string; onClose: ()=>void; children: React.ReactNode; width?: number }> = ({ title, onClose, children, width=480 }) => (
  <div onClick={e => e.target === e.currentTarget && onClose()}
    style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.4)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
    <div style={{ background:"#fff", borderRadius:12, width:"100%", maxWidth:width, maxHeight:"85vh", overflowY:"auto", boxShadow:"0 20px 60px rgba(0,0,0,0.15)" }}>
      <div style={{ padding:"14px 20px", borderBottom:"1px solid #e5e7eb", display:"flex", justifyContent:"space-between", alignItems:"center", fontWeight:700, fontSize:15, position:"sticky", top:0, background:"#fff" }}>
        <span>{title}</span>
        <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:"#9ca3af" }}>✕</button>
      </div>
      <div style={{ padding:20 }}>{children}</div>
    </div>
  </div>
);

// ─────────────────────────────────────────────
// PAGES
// ─────────────────────────────────────────────

// ── DASHBOARD ──
function Dashboard({ onNav }: { onNav: (p:string)=>void }) {
  const services = useServices(); const employees = useEmployees();
  const appointments = useAppointments(); const reviews = useReviews();
  const td = todayStr();
  const revenue = appointments.filter(a=>a.status==="completed").reduce((s,a)=>s+(services.find(sv=>sv.id===a.svcId)?.price||0),0);
  const recent = [...appointments].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,6);

  return (
    <div>
      <h2 style={{ fontSize:22, fontWeight:700, marginBottom:18 }}>Dashboard</h2>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
        {[
          { label:"📅 Hôm nay",    value: appointments.filter(a=>a.date===td).length,          color:"#2563eb" },
          { label:"⏳ Chờ duyệt", value: appointments.filter(a=>a.status==="pending").length,  color:"#d97706" },
          { label:"💰 Doanh thu", value: fmtMoney(revenue),                                    color:"#16a34a" },
        ].map(c => (
          <Card key={c.label} style={{ textAlign:"center" }}>
            <div style={{ fontSize:26, fontWeight:700, color:c.color }}>{c.value}</div>
            <div style={{ fontSize:12, color:"#6b7280", marginTop:4 }}>{c.label}</div>
          </Card>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1.5fr 1fr", gap:14 }}>
        <Card>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:12 }}>
            <span style={{ fontWeight:700 }}>Lịch hẹn gần đây</span>
            <button onClick={()=>onNav("appointments")} style={{ background:"none",border:"none",color:"#2563eb",cursor:"pointer",fontSize:13 }}>Xem tất cả →</button>
          </div>
          {recent.map(a => {
            const emp = employees.find(e=>e.id===a.empId); const svc = services.find(s=>s.id===a.svcId);
            return (
              <div key={a.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0", borderBottom:"1px solid #f3f4f6" }}>
                <div style={{ width:30,height:30,borderRadius:"50%",background:"#eff6ff",color:"#2563eb",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,flexShrink:0 }}>{emp?.avatar}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600,fontSize:13 }}>{a.name}</div>
                  <div style={{ fontSize:11,color:"#6b7280" }}>{svc?.name} · {emp?.name} · {a.date} {a.time}</div>
                </div>
                <Badge status={a.status} />
              </div>
            );
          })}
        </Card>
        <Card>
          <div style={{ fontWeight:700, marginBottom:12 }}>Top nhân viên</div>
          {employees.map(emp => (
            <div key={emp.id} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <div style={{ width:34,height:34,borderRadius:"50%",background:"#eff6ff",color:"#2563eb",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,flexShrink:0 }}>{emp.avatar}</div>
              <div>
                <div style={{ fontSize:13, fontWeight:600 }}>{emp.name}</div>
                <div style={{ fontSize:11, color:"#6b7280" }}>
                  {appointments.filter(a=>a.empId===emp.id&&a.status==="completed").length} lịch ·{" "}
                  <Stars rating={getAvgRating(emp.id,reviews)} size={11} /> {getAvgRating(emp.id,reviews)}
                </div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── BOOKING ──
function Booking() {
  const dispatch = useAppDispatch();
  const services = useServices(); const employees = useEmployees(); const appointments = useAppointments();
  const [form, setForm] = useState({ name:"", phone:"", svcId:"", empId:"", date:"", note:"" });
  const [selectedTime, setSelectedTime] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const eligibleEmps = form.svcId ? employees.filter(e=>e.services.includes(form.svcId)) : [];
  const selSvc = services.find(s=>s.id===form.svcId);
  const selEmp = employees.find(e=>e.id===form.empId);
  const slots = selEmp && form.date && selSvc ? getSlots(selEmp, form.date, selSvc.dur, appointments) : [];

  const set = (k: string, v: string) => setForm(f=>({...f,[k]:v}));

  function submit() {
    if (!form.name||!form.phone||!form.svcId||!form.empId||!form.date||!selectedTime) { setError("Vui lòng điền đầy đủ thông tin."); return; }
    const dayCount = appointments.filter(a=>a.empId===form.empId&&a.date===form.date&&a.status!=="cancelled").length;
    if (selEmp && dayCount >= selEmp.max) { setError(`Nhân viên đã đủ ${selEmp.max} khách/ngày.`); return; }
    dispatch(addAppointment({ id:uid("a"), ...form, time:selectedTime, status:"pending", createdAt:new Date().toISOString() }));
    setSuccess(true); setError(""); setForm({ name:"",phone:"",svcId:"",empId:"",date:"",note:"" }); setSelectedTime("");
    setTimeout(()=>setSuccess(false), 3000);
  }

  return (
    <div>
      <h2 style={{ fontSize:22, fontWeight:700, marginBottom:18 }}>Đặt lịch hẹn</h2>
      <Card style={{ maxWidth:580 }}>
        {success && <div style={{ padding:"10px 14px", borderRadius:8, background:"#f0fdf4", color:"#16a34a", border:"1px solid #bbf7d0", marginBottom:12, fontSize:13 }}>✓ Đặt lịch thành công! Đang chờ xác nhận.</div>}
        {error  && <div style={{ padding:"10px 14px", borderRadius:8, background:"#fef2f2", color:"#dc2626", border:"1px solid #fecaca", marginBottom:12, fontSize:13 }}>⚠ {error}</div>}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <Input label="Họ tên *" value={form.name}  onChange={e=>set("name",e.target.value)}  placeholder="Nguyễn Văn A" />
          <Input label="Số điện thoại *" value={form.phone} onChange={e=>set("phone",e.target.value)} placeholder="09xx..." />
        </div>
        <Select label="Dịch vụ *" value={form.svcId} onChange={e=>{ set("svcId",e.target.value); set("empId",""); setSelectedTime(""); }}>
          <option value="">-- Chọn dịch vụ --</option>
          {services.map(s=><option key={s.id} value={s.id}>{s.name} — {fmtMoney(s.price)} ({s.dur} phút)</option>)}
        </Select>
        <Select label="Nhân viên *" value={form.empId} onChange={e=>{ set("empId",e.target.value); setSelectedTime(""); }} disabled={!form.svcId}>
          <option value="">-- Chọn nhân viên --</option>
          {eligibleEmps.map(e=><option key={e.id} value={e.id}>{e.name} — {e.role}</option>)}
        </Select>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <Input label="Ngày *" type="date" value={form.date} min={todayStr()} onChange={e=>{ set("date",e.target.value); setSelectedTime(""); }} disabled={!form.empId} />
          <div style={{ marginBottom:12 }}>
            <label style={{ display:"block", fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:4 }}>Giờ *</label>
            {slots.length === 0
              ? <span style={{ fontSize:12, color:"#9ca3af" }}>{form.empId&&form.date ? "Nhân viên không làm ngày này" : "Chọn nhân viên & ngày trước"}</span>
              : <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                  {slots.map(sl => (
                    <button key={sl.time} onClick={()=>!sl.taken&&setSelectedTime(sl.time)}
                      style={{ padding:"5px 10px", borderRadius:6, fontSize:12, fontWeight:500, border:"1px solid", cursor:sl.taken?"not-allowed":"pointer",
                        borderColor: selectedTime===sl.time?"#2563eb": sl.taken?"#fecaca":"#e5e7eb",
                        background:  selectedTime===sl.time?"#2563eb": sl.taken?"#fef2f2":"#fff",
                        color:       selectedTime===sl.time?"#fff":    sl.taken?"#fca5a5":"#374151",
                        textDecoration: sl.taken?"line-through":"none",
                      }}>
                      {sl.time}
                    </button>
                  ))}
                </div>
            }
          </div>
        </div>
        <div style={{ marginBottom:12 }}>
          <label style={{ display:"block", fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:4 }}>Ghi chú</label>
          <textarea value={form.note} onChange={e=>set("note",e.target.value)} rows={2} placeholder="Yêu cầu đặc biệt..."
            style={{ width:"100%", padding:"8px 10px", border:"1px solid #d1d5db", borderRadius:8, fontSize:13, fontFamily:"inherit", resize:"vertical" }} />
        </div>
        <Btn onClick={submit} style={{ width:"100%" }}>Xác nhận đặt lịch</Btn>
      </Card>
    </div>
  );
}

// ── APPOINTMENTS ──
function Appointments() {
  const dispatch = useAppDispatch();
  const services = useServices(); const employees = useEmployees();
  const appointments = useAppointments(); const reviews = useReviews();
  const [filters, setFilters] = useState({ search:"", status:"", empId:"" });
  const [reviewAppt, setReviewAppt] = useState<Appointment|null>(null);

  const list = appointments.filter(a => {
    const q = filters.search.toLowerCase();
    if (filters.status && a.status !== filters.status) return false;
    if (filters.empId && a.empId !== filters.empId) return false;
    if (q && !a.name.toLowerCase().includes(q) && !a.phone.includes(q)) return false;
    return true;
  }).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));

  function setStatus(id: string, status: Appointment["status"]) {
    const a = appointments.find(x=>x.id===id)!;
    dispatch(updateAppointment({...a, status}));
    if (status==="completed" && !reviews.find(r=>r.apptId===id)) setReviewAppt(a);
  }

  return (
    <div>
      <h2 style={{ fontSize:22, fontWeight:700, marginBottom:18 }}>Lịch hẹn ({list.length})</h2>
      <Card style={{ padding:12, marginBottom:12 }}>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
          <input value={filters.search} onChange={e=>setFilters(f=>({...f,search:e.target.value}))} placeholder="🔍 Tìm tên, SĐT..."
            style={{ padding:"7px 10px", border:"1px solid #d1d5db", borderRadius:8, fontSize:13, width:180 }} />
          <select value={filters.status} onChange={e=>setFilters(f=>({...f,status:e.target.value}))}
            style={{ padding:"7px 10px", border:"1px solid #d1d5db", borderRadius:8, fontSize:13, background:"#fff" }}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_CFG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
          </select>
          <select value={filters.empId} onChange={e=>setFilters(f=>({...f,empId:e.target.value}))}
            style={{ padding:"7px 10px", border:"1px solid #d1d5db", borderRadius:8, fontSize:13, background:"#fff" }}>
            <option value="">Tất cả nhân viên</option>
            {employees.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
      </Card>
      <Card style={{ padding:0, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead><tr style={{ background:"#f9fafb" }}>
            {["Khách hàng","Dịch vụ","Nhân viên","Ngày / Giờ","Trạng thái","Thao tác"].map(h=>(
              <th key={h} style={{ padding:"10px 12px", textAlign:"left", fontSize:11, fontWeight:600, color:"#6b7280", borderBottom:"1px solid #e5e7eb" }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {list.length===0
              ? <tr><td colSpan={6} style={{ textAlign:"center", padding:32, color:"#9ca3af" }}>Không tìm thấy lịch hẹn nào</td></tr>
              : list.map(a => {
                  const emp = employees.find(e=>e.id===a.empId); const svc = services.find(s=>s.id===a.svcId);
                  return (
                    <tr key={a.id} style={{ borderBottom:"1px solid #f3f4f6" }}>
                      <td style={{ padding:"10px 12px" }}><div style={{ fontWeight:600 }}>{a.name}</div><div style={{ fontSize:11,color:"#9ca3af" }}>{a.phone}</div></td>
                      <td style={{ padding:"10px 12px" }}>{svc?.name}</td>
                      <td style={{ padding:"10px 12px" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                          <div style={{ width:24,height:24,borderRadius:"50%",background:"#eff6ff",color:"#2563eb",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700 }}>{emp?.avatar}</div>
                          {emp?.name}
                        </div>
                      </td>
                      <td style={{ padding:"10px 12px" }}><div>{a.date}</div><div style={{ fontSize:11,color:"#9ca3af" }}>⏰ {a.time}</div></td>
                      <td style={{ padding:"10px 12px" }}><Badge status={a.status} /></td>
                      <td style={{ padding:"10px 12px" }}>
                        <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
                          {a.status==="pending"    && <><Btn size="sm" variant="success" onClick={()=>setStatus(a.id,"confirmed")}>Duyệt</Btn><Btn size="sm" variant="danger" onClick={()=>setStatus(a.id,"cancelled")}>Hủy</Btn></>}
                          {a.status==="confirmed"  && <Btn size="sm" variant="success" onClick={()=>setStatus(a.id,"completed")}>Xong</Btn>}
                          <Btn size="sm" variant="danger" onClick={()=>dispatch(deleteAppointment(a.id))}>Xóa</Btn>
                        </div>
                      </td>
                    </tr>
                  );
                })
            }
          </tbody>
        </table>
      </Card>
      {reviewAppt && <ReviewModal appt={reviewAppt} onClose={()=>setReviewAppt(null)} />}
    </div>
  );
}

// ── EMPLOYEES ──
function Employees() {
  const dispatch = useAppDispatch();
  const employees = useEmployees(); const services = useServices();
  const appointments = useAppointments(); const reviews = useReviews();
  const [modal, setModal] = useState<Employee|"new"|null>(null);

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
        <h2 style={{ fontSize:22, fontWeight:700, margin:0 }}>Nhân viên ({employees.length})</h2>
        <Btn onClick={()=>setModal("new")}>+ Thêm nhân viên</Btn>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:14 }}>
        {employees.map(emp => {
          const avg = getAvgRating(emp.id, reviews);
          const done = appointments.filter(a=>a.empId===emp.id&&a.status==="completed").length;
          const svcs = services.filter(s=>emp.services.includes(s.id));
          return (
            <Card key={emp.id}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                  <div style={{ width:40,height:40,borderRadius:"50%",background:"#eff6ff",color:"#2563eb",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13,flexShrink:0 }}>{emp.avatar}</div>
                  <div>
                    <div style={{ fontWeight:700, fontSize:15 }}>{emp.name}</div>
                    <div style={{ fontSize:12, color:"#6b7280" }}>{emp.role} · {emp.phone}</div>
                    <div style={{ marginTop:2 }}><Stars rating={avg} size={12}/> <span style={{ fontSize:11,color:"#9ca3af" }}>{avg} ({reviews.filter(r=>r.empId===emp.id).length})</span></div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:6 }}>
                  <Btn size="sm" variant="ghost" onClick={()=>setModal(emp)}>Sửa</Btn>
                  <Btn size="sm" variant="danger" onClick={()=>dispatch(deleteEmployee(emp.id))}>Xóa</Btn>
                </div>
              </div>
              <div style={{ fontSize:12,color:"#6b7280",marginBottom:8 }}>Max <b>{emp.max}</b> khách/ngày · <b>{done}</b> lịch hoàn thành</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:4, marginBottom:8 }}>
                {svcs.map(s=><span key={s.id} style={{ fontSize:11,padding:"2px 8px",borderRadius:20,background:"#eff6ff",color:"#2563eb" }}>{s.name}</span>)}
              </div>
              <div style={{ fontSize:12,color:"#9ca3af" }}>
                📅 {Object.entries(emp.schedule||{}).map(([d,s])=>`${DAY_VN[d]}: ${s![0]}–${s![1]}`).join(" · ")}
              </div>
            </Card>
          );
        })}
      </div>
      {modal && <EmployeeModal emp={modal==="new"?null:modal} onClose={()=>setModal(null)} />}
    </div>
  );
}

function EmployeeModal({ emp, onClose }: { emp: Employee|null; onClose: ()=>void }) {
  const dispatch = useAppDispatch(); const services = useServices();
  const [form, setForm] = useState({ name:emp?.name||"", avatar:emp?.avatar||"", role:emp?.role||"", phone:emp?.phone||"", max:emp?.max||8 });
  const [selSvcs, setSelSvcs] = useState<string[]>(emp?.services||[]);
  const [sched, setSched] = useState<Record<string,[string,string]>>(emp?.schedule as any || { Mon:["09:00","18:00"],Tue:["09:00","18:00"],Wed:["09:00","18:00"],Thu:["09:00","18:00"],Fri:["09:00","18:00"] });

  function save() {
    if (!form.name) return;
    const data: Employee = { id:emp?.id||uid("e"), ...form, services:selSvcs, schedule:sched };
    emp ? dispatch(updateEmployee(data)) : dispatch(addEmployee(data));
    onClose();
  }
  function toggleSvc(id: string) { setSelSvcs(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]); }
  function toggleDay(d: string) { setSched(s=>{const n={...s}; n[d]?delete n[d]:((n as any)[d]=["09:00","18:00"]); return n;}); }

  return (
    <Modal title={emp?"Sửa nhân viên":"Thêm nhân viên"} onClose={onClose}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <Input label="Tên *" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Nguyễn Văn A" />
        <Input label="Viết tắt" value={form.avatar} onChange={e=>setForm(f=>({...f,avatar:e.target.value.slice(0,3).toUpperCase()}))} placeholder="NVA" />
        <Input label="Vai trò" value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))} placeholder="Thợ tóc" />
        <Input label="Số điện thoại" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="09xx..." />
        <Input label="Max khách/ngày" type="number" value={form.max} onChange={e=>setForm(f=>({...f,max:+e.target.value}))} />
      </div>
      <div style={{ marginBottom:12 }}>
        <div style={{ fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:6 }}>Dịch vụ phụ trách</div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
          {services.map(s=>(
            <button key={s.id} onClick={()=>toggleSvc(s.id)}
              style={{ padding:"4px 10px", borderRadius:20, fontSize:12, border:"1px solid", cursor:"pointer",
                borderColor:selSvcs.includes(s.id)?"#2563eb":"#e5e7eb",
                background:selSvcs.includes(s.id)?"#eff6ff":"#fff",
                color:selSvcs.includes(s.id)?"#2563eb":"#9ca3af" }}>
              {s.name}
            </button>
          ))}
        </div>
      </div>
      <div style={{ marginBottom:14 }}>
        <div style={{ fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:6 }}>Lịch làm việc</div>
        {DAYS.map(d=>(
          <div key={d} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
            <button onClick={()=>toggleDay(d)}
              style={{ width:40, padding:"3px 0", borderRadius:6, fontSize:11, fontWeight:600, border:"1px solid", cursor:"pointer",
                borderColor:sched[d]?"#2563eb":"#e5e7eb", background:sched[d]?"#eff6ff":"#fff", color:sched[d]?"#2563eb":"#9ca3af" }}>
              {DAY_VN[d]}
            </button>
            {sched[d] && <>
              <input type="time" value={sched[d][0]} onChange={e=>setSched(s=>({...s,[d]:[e.target.value,s[d][1]]}))}
                style={{ width:100, padding:"4px 8px", border:"1px solid #d1d5db", borderRadius:6, fontSize:12 }} />
              <span style={{ color:"#9ca3af", fontSize:12 }}>→</span>
              <input type="time" value={sched[d][1]} onChange={e=>setSched(s=>({...s,[d]:[s[d][0],e.target.value]}))}
                style={{ width:100, padding:"4px 8px", border:"1px solid #d1d5db", borderRadius:6, fontSize:12 }} />
            </>}
          </div>
        ))}
      </div>
      <div style={{ display:"flex", gap:10 }}>
        <Btn onClick={save}>Lưu</Btn>
        <Btn variant="ghost" onClick={onClose}>Hủy</Btn>
      </div>
    </Modal>
  );
}

// ── SERVICES ──
function Services() {
  const dispatch = useAppDispatch(); const services = useServices();
  const [modal, setModal] = useState<Service|"new"|null>(null);
  const cats = [...new Set(services.map(s=>s.cat))];

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
        <h2 style={{ fontSize:22, fontWeight:700, margin:0 }}>Dịch vụ ({services.length})</h2>
        <Btn onClick={()=>setModal("new")}>+ Thêm dịch vụ</Btn>
      </div>
      {cats.map(cat=>(
        <div key={cat} style={{ marginBottom:20 }}>
          <div style={{ fontSize:11, fontWeight:700, color:"#9ca3af", textTransform:"uppercase", letterSpacing:1, marginBottom:8 }}>{cat}</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:12 }}>
            {services.filter(s=>s.cat===cat).map(s=>(
              <Card key={s.id} style={{ padding:14 }}>
                <div style={{ fontWeight:700, marginBottom:6 }}>{s.name}</div>
                <div style={{ fontSize:12, color:"#6b7280", marginBottom:10 }}>⏱ {s.dur} phút · 💰 {fmtMoney(s.price)}</div>
                <div style={{ display:"flex", gap:6 }}>
                  <Btn size="sm" variant="ghost" onClick={()=>setModal(s)}>Sửa</Btn>
                  <Btn size="sm" variant="danger" onClick={()=>dispatch(deleteService(s.id))}>Xóa</Btn>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
      {modal && <ServiceModal svc={modal==="new"?null:modal} onClose={()=>setModal(null)} />}
    </div>
  );
}

function ServiceModal({ svc, onClose }: { svc: Service|null; onClose: ()=>void }) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({ name:svc?.name||"", cat:svc?.cat||"", dur:svc?.dur||30, price:svc?.price||100000 });
  function save() {
    if (!form.name) return;
    const data: Service = { id:svc?.id||uid("s"), ...form };
    svc ? dispatch(updateService(data)) : dispatch(addService(data));
    onClose();
  }
  return (
    <Modal title={svc?"Sửa dịch vụ":"Thêm dịch vụ"} onClose={onClose} width={420}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        <Input label="Tên dịch vụ *" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Cắt tóc nam" />
        <Input label="Danh mục" value={form.cat} onChange={e=>setForm(f=>({...f,cat:e.target.value}))} placeholder="Tóc, Spa..." />
        <Input label="Thời gian (phút)" type="number" value={form.dur} onChange={e=>setForm(f=>({...f,dur:+e.target.value}))} />
        <Input label="Giá (đồng)" type="number" value={form.price} onChange={e=>setForm(f=>({...f,price:+e.target.value}))} />
      </div>
      <div style={{ display:"flex", gap:10, marginTop:4 }}>
        <Btn onClick={save}>Lưu</Btn>
        <Btn variant="ghost" onClick={onClose}>Hủy</Btn>
      </div>
    </Modal>
  );
}

// ── REVIEWS ──
function ReviewModal({ appt, onClose }: { appt: Appointment; onClose: ()=>void }) {
  const dispatch = useAppDispatch(); const services = useServices(); const employees = useEmployees();
  const [rating, setRating] = useState(5); const [comment, setComment] = useState("");
  function submit() {
    dispatch(addReview({ id:uid("r"), apptId:appt.id, empId:appt.empId, svcId:appt.svcId, customer:appt.name, rating, comment, reply:"", createdAt:new Date().toISOString() }));
    onClose();
  }
  return (
    <Modal title="Đánh giá dịch vụ" onClose={onClose} width={420}>
      <div style={{ textAlign:"center", marginBottom:16 }}>
        <div style={{ fontSize:13, color:"#6b7280", marginBottom:8 }}>{services.find(s=>s.id===appt.svcId)?.name} với {employees.find(e=>e.id===appt.empId)?.name}</div>
        <Stars rating={rating} size={32} interactive onChange={setRating} />
        <div style={{ fontSize:12, color:"#f59e0b", marginTop:4, fontWeight:600 }}>{RATING_LABELS[rating]}</div>
      </div>
      <div style={{ marginBottom:12 }}>
        <label style={{ display:"block", fontSize:12, fontWeight:500, color:"#6b7280", marginBottom:4 }}>Nhận xét</label>
        <textarea value={comment} onChange={e=>setComment(e.target.value)} rows={3} placeholder="Chia sẻ trải nghiệm..."
          style={{ width:"100%", padding:"8px 10px", border:"1px solid #d1d5db", borderRadius:8, fontSize:13, fontFamily:"inherit", resize:"vertical" }} />
      </div>
      <div style={{ display:"flex", gap:10 }}>
        <Btn onClick={submit}>Gửi đánh giá</Btn>
        <Btn variant="ghost" onClick={onClose}>Hủy</Btn>
      </div>
    </Modal>
  );
}

function Reviews() {
  const dispatch = useAppDispatch();
  const reviews = useReviews(); const employees = useEmployees();
  const services = useServices(); const appointments = useAppointments();
  const [replyId, setReplyId] = useState<string|null>(null);
  const [replyText, setReplyText] = useState("");
  const [reviewAppt, setReviewAppt] = useState<Appointment|null>(null);

  const noReview = appointments.filter(a=>a.status==="completed" && !reviews.find(r=>r.apptId===a.id));

  return (
    <div>
      <h2 style={{ fontSize:22, fontWeight:700, marginBottom:18 }}>Đánh giá ({reviews.length})</h2>
      {noReview.length > 0 && (
        <Card style={{ borderColor:"#fde68a", background:"#fffbeb", marginBottom:16 }}>
          <div style={{ fontWeight:700, color:"#d97706", marginBottom:8 }}>⏳ Lịch hẹn chờ đánh giá ({noReview.length})</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {noReview.slice(0,5).map(a=>(
              <div key={a.id} style={{ fontSize:12, background:"#fff", padding:"5px 10px", borderRadius:8, border:"1px solid #e5e7eb" }}>
                {a.name} · {services.find(s=>s.id===a.svcId)?.name}
                <button onClick={()=>setReviewAppt(a)} style={{ marginLeft:8, padding:"2px 8px", background:"#fffbeb", color:"#d97706", border:"1px solid #fde68a", borderRadius:6, cursor:"pointer", fontSize:11, fontWeight:600 }}>⭐ Đánh giá</button>
              </div>
            ))}
          </div>
        </Card>
      )}
      {[...reviews].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(r=>{
        const emp = employees.find(e=>e.id===r.empId); const svc = services.find(s=>s.id===r.svcId);
        return (
          <Card key={r.id} style={{ marginBottom:12 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <div style={{ width:34,height:34,borderRadius:"50%",background:"#f3f4f6",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700 }}>{r.customer[0]}</div>
                <div>
                  <div style={{ fontWeight:600 }}>{r.customer}</div>
                  <div style={{ fontSize:12,color:"#9ca3af" }}>{svc?.name} · {emp?.name}</div>
                </div>
              </div>
              <Stars rating={r.rating} size={15} />
            </div>
            <div style={{ marginTop:10, fontSize:13 }}>{r.comment}</div>
            {r.reply
              ? <div style={{ marginTop:10, padding:"8px 12px", background:"#eff6ff", borderRadius:8, borderLeft:"3px solid #2563eb", fontSize:12 }}>
                  <span style={{ color:"#2563eb", fontWeight:600 }}>Phản hồi từ {emp?.name}: </span>{r.reply}
                </div>
              : replyId===r.id
                ? <div style={{ marginTop:10, display:"flex", gap:8 }}>
                    <input value={replyText} onChange={e=>setReplyText(e.target.value)} placeholder="Nhập phản hồi..." style={{ flex:1,padding:"7px 10px",border:"1px solid #d1d5db",borderRadius:8,fontSize:13 }} />
                    <Btn size="sm" onClick={()=>{dispatch(replyReview({id:r.id,reply:replyText}));setReplyId(null);}}>Gửi</Btn>
                    <Btn size="sm" variant="ghost" onClick={()=>setReplyId(null)}>Hủy</Btn>
                  </div>
                : <button onClick={()=>{setReplyId(r.id);setReplyText("");}} style={{ marginTop:10,background:"none",border:"1px solid #e5e7eb",padding:"4px 12px",borderRadius:6,cursor:"pointer",fontSize:12,color:"#6b7280" }}>💬 Phản hồi</button>
            }
          </Card>
        );
      })}
      {reviewAppt && <ReviewModal appt={reviewAppt} onClose={()=>setReviewAppt(null)} />}
    </div>
  );
}

// ── STATS ──
function Stats() {
  const services = useServices(); const employees = useEmployees();
  const appointments = useAppointments();
  const completed = appointments.filter(a=>a.status==="completed");
  const revenue = completed.reduce((s,a)=>s+(services.find(sv=>sv.id===a.svcId)?.price||0),0);
  const bySvc = services.map(s=>{ const d=completed.filter(a=>a.svcId===s.id); return{name:s.name,count:d.length,rev:d.length*s.price}; }).sort((a,b)=>b.rev-a.rev);
  const byEmp = employees.map(e=>{ const d=completed.filter(a=>a.empId===e.id); const rev=d.reduce((s,a)=>s+(services.find(sv=>sv.id===a.svcId)?.price||0),0); return{...e,count:d.length,rev}; }).sort((a,b)=>b.rev-a.rev);
  const maxSvc = Math.max(...bySvc.map(s=>s.rev), 1);
  const maxEmp = Math.max(...byEmp.map(e=>e.rev), 1);

  const Bar = ({ pct, color="#2563eb" }: { pct:number; color?:string }) => (
    <div style={{ height:6, background:"#f3f4f6", borderRadius:4, overflow:"hidden", marginTop:4 }}>
      <div style={{ height:"100%", width:`${pct}%`, background:color, borderRadius:4, transition:"width .5s" }} />
    </div>
  );

  return (
    <div>
      <h2 style={{ fontSize:22, fontWeight:700, marginBottom:18 }}>Thống kê</h2>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:16 }}>
        {[
          { label:"Tổng lịch hẹn",  value:appointments.length,  color:"#2563eb" },
          { label:"Hoàn thành",      value:completed.length,     color:"#16a34a" },
          { label:"Tổng doanh thu",  value:fmtMoney(revenue),    color:"#d97706" },
        ].map(c=>(
          <Card key={c.label} style={{ textAlign:"center" }}>
            <div style={{ fontSize:26, fontWeight:700, color:c.color }}>{c.value}</div>
            <div style={{ fontSize:12, color:"#6b7280", marginTop:4 }}>{c.label}</div>
          </Card>
        ))}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
        <Card>
          <div style={{ fontWeight:700, marginBottom:12 }}>Theo trạng thái</div>
          {Object.entries(STATUS_CFG).map(([k,v])=>{ const c=appointments.filter(a=>a.status===k).length; return(
            <div key={k} style={{ marginBottom:10 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:2 }}><span>{v.label}</span><b>{c}</b></div>
              <Bar pct={appointments.length?c/appointments.length*100:0} color={v.color} />
            </div>
          );})}
        </Card>
        <Card>
          <div style={{ fontWeight:700, marginBottom:12 }}>Doanh thu theo dịch vụ</div>
          {bySvc.map(s=>(
            <div key={s.name} style={{ marginBottom:10 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:2 }}><span>{s.name}</span><b style={{ color:"#16a34a" }}>{fmtMoney(s.rev)}</b></div>
              <Bar pct={s.rev/maxSvc*100} color="#16a34a" />
            </div>
          ))}
        </Card>
      </div>
      <Card>
        <div style={{ fontWeight:700, marginBottom:12 }}>Hiệu suất nhân viên</div>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead><tr style={{ borderBottom:"1px solid #e5e7eb" }}>
            {["Nhân viên","Lịch xong","Doanh thu","Tỉ lệ"].map(h=><th key={h} style={{ padding:"6px 10px", textAlign:"left", fontSize:11, fontWeight:600, color:"#9ca3af" }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {byEmp.map((e,i)=>(
              <tr key={e.id} style={{ borderBottom:"1px solid #f3f4f6" }}>
                <td style={{ padding:"10px 10px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ width:26,height:26,borderRadius:"50%",background:"#eff6ff",color:"#2563eb",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700 }}>{e.avatar}</div>
                    {e.name} {i===0&&<span style={{ color:"#f59e0b" }}>👑</span>}
                  </div>
                </td>
                <td style={{ padding:"10px" }}>{e.count}</td>
                <td style={{ padding:"10px", fontWeight:700, color:"#16a34a" }}>{fmtMoney(e.rev)}</td>
                <td style={{ padding:"10px", width:160 }}><Bar pct={e.rev/maxEmp*100} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// APP SHELL (simple tab-based routing, no react-router needed)
// ─────────────────────────────────────────────
const NAV_ITEMS = [
  { id:"dashboard",    icon:"⚡", label:"Dashboard"  },
  { id:"booking",      icon:"➕", label:"Đặt lịch"   },
  { id:"appointments", icon:"📋", label:"Lịch hẹn"   },
  { id:"employees",    icon:"👤", label:"Nhân viên"  },
  { id:"services",     icon:"✂️", label:"Dịch vụ"    },
  { id:"reviews",      icon:"⭐", label:"Đánh giá"   },
  { id:"stats",        icon:"📊", label:"Thống kê"   },
];

function AppShell() {
  const [page, setPage] = useState("dashboard");
  const pages: Record<string, React.ReactNode> = {
    dashboard:    <Dashboard onNav={setPage} />,
    booking:      <Booking />,
    appointments: <Appointments />,
    employees:    <Employees />,
    services:     <Services />,
    reviews:      <Reviews />,
    stats:        <Stats />,
  };
  return (
    <div style={{ display:"flex", minHeight:"100vh", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", background:"#f5f7fa", fontSize:14 }}>
      {/* Sidebar */}
      <aside style={{ width:185, background:"#fff", borderRight:"1px solid #e5e7eb", position:"fixed", top:0, bottom:0, left:0, display:"flex", flexDirection:"column" }}>
        <div style={{ padding:"16px 16px 14px", borderBottom:"1px solid #e5e7eb" }}>
          <div style={{ fontSize:17, fontWeight:700, color:"#2563eb" }}>📅 BookEase</div>
          <div style={{ fontSize:11, color:"#9ca3af", marginTop:2 }}>Quản lý lịch hẹn</div>
        </div>
        <nav style={{ flex:1, padding:"8px 0" }}>
          {NAV_ITEMS.map(n=>(
            <button key={n.id} onClick={()=>setPage(n.id)} style={{
              width:"100%", textAlign:"left", padding:"9px 16px", border:"none", cursor:"pointer", fontSize:13, display:"flex", alignItems:"center", gap:8,
              borderLeft:`3px solid ${page===n.id?"#2563eb":"transparent"}`,
              background: page===n.id?"#eff6ff":"transparent",
              color:      page===n.id?"#2563eb":"#6b7280",
              fontWeight: page===n.id?600:400,
            }}>
              {n.icon} {n.label}
            </button>
          ))}
        </nav>
        <div style={{ padding:"10px 16px", borderTop:"1px solid #e5e7eb", fontSize:10, color:"#9ca3af" }}>
          Redux + LocalStorage
        </div>
      </aside>
      {/* Main */}
      <main style={{ marginLeft:185, flex:1, padding:28 }}>
        {pages[page]}
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────
// EXPORT
// ─────────────────────────────────────────────
export default function App() {
  return (
    <Provider store={store}>
      <AppShell />
    </Provider>
  );
}
