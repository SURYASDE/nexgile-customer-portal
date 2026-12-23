import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { LayoutDashboard, FolderKanban, Database, Bell, Plug, Search, Download, Menu, Activity, ShieldCheck, Plus, RefreshCw } from "lucide-react";
import "./style.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const nav = [{id:"overview",label:"Overview",icon:LayoutDashboard},{id:"records",label:"Programs & Records",icon:FolderKanban},{id:"integrations",label:"Integrations",icon:Plug},{id:"alerts",label:"Alerts",icon:Bell}];
function App(){
 const [page,setPage]=useState("overview"),[summary,setSummary]=useState({}),[records,setRecords]=useState([]),[alerts,setAlerts]=useState([]),[integrations,setIntegrations]=useState([]),[search,setSearch]=useState(""),[kind,setKind]=useState("All"),[status,setStatus]=useState("All"),[role,setRole]=useState("Admin"),[error,setError]=useState(""),[showForm,setShowForm]=useState(false),[form,setForm]=useState({kind:"Project",name:"",customer:"Acme Manufacturing",status:"In Progress",site:"Plant A",owner:"Portal Admin",due_date:"",details:""});
 const [profileOpen, setProfileOpen] = useState(false);
 async function load(){try{setError("");const [s,r,a,i]=await Promise.all([fetch(`${API}/api/summary`),fetch(`${API}/api/records?q=${encodeURIComponent(search)}&kind=${encodeURIComponent(kind)}&status=${encodeURIComponent(status)}`,{headers:{"X-Role":role}}),fetch(`${API}/api/alerts`),fetch(`${API}/api/integrations`)]);if(!s.ok||!r.ok||!a.ok||!i.ok)throw new Error("API request failed");setSummary(await s.json());setRecords(await r.json());setAlerts(await a.json());setIntegrations(await i.json())}catch(e){setError("Cannot connect to backend. Start FastAPI in the backend terminal, then refresh.");}}
 useEffect(()=>{load()},[search,kind,status,role]);
 const exportCSV=()=>{const rows=[["Type","Name","Customer","Status","Site","Owner","Due date"],...records.map(r=>[r.kind,r.name,r.customer,r.status,r.site,r.owner,r.due_date])];const csv=rows.map(row=>row.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download="nexgile-records.csv";a.click();URL.revokeObjectURL(url)};
 const addRecord=async(e)=>{e.preventDefault();try{const res=await fetch(`${API}/api/records`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});if(!res.ok)throw new Error();setShowForm(false);setForm({...form,name:"",details:""});load()}catch{setError("Could not save record. Check the backend.")}};
 const markRead=async(id)=>{await fetch(`${API}/api/alerts/${id}/read`,{method:"POST"});load()};
 return <div className="app"><aside className="sidebar"><div className="brand"><div className="brandmark">N</div><div><b>NEXGILE</b><small>Customer Portal</small></div></div><div className="workspace">WORKSPACE <span>ACME MANUFACTURING</span></div><nav>{nav.map(n=><button className={page===n.id?"active":""} onClick={()=>setPage(n.id)} key={n.id}><n.icon size={18}/>{n.label}</button>)}</nav><div className="side-bottom"><ShieldCheck size={17}/> Secure customer workspace</div></aside>
 <main className="main"><header><div><div className="eyebrow">CUSTOMER WORKSPACE / {page.toUpperCase()}</div><h1>{page==="overview"?"Portfolio overview":page==="records"?"Programs & records":page==="integrations"?"Integrations & data sources":"Notifications & alerts"}</h1></div><div className="header-actions"><label className="role">View as <select value={role} onChange={e=>setRole(e.target.value)}><option>Admin</option><option>Customer</option></select></label><button className="iconbtn" onClick={load} title="Refresh"><RefreshCw size={17}/></button><div className="profile-menu">
  <button
    className="avatar"
    onClick={() => setProfileOpen(!profileOpen)}
  >
    SP
  </button>

  {profileOpen && (
    <div className="profile-dropdown">
      <h3>Surya Prakash</h3>
      <p>Administrator</p>
      <hr />

      <button onClick={() => setPage("profile")}>
        My Profile
      </button>

      <button onClick={() => setPage("settings")}>
        Account Settings
      </button>

      <button onClick={() => setPage("password")}>
        Change Password
      </button>

      <hr />

      <button className="logout-btn" onClick={() => alert("Logout functionality will be connected next.")}>
        Logout
      </button>
    </div>
  )}
</div></div></header>
 {error&&<div className="error">{error}</div>}
 {page==="overview"&&<><section className="welcome"><div><span className="pill">● LIVE PORTFOLIO SNAPSHOT</span><h2>Good morning, Surya.</h2><p>Here's the latest view of program delivery, quality and operations.</p></div><div className="welcome-icon"><Activity size={35}/></div></section><section className="stats"><Stat label="Active programs" value={summary.programs??"—"} note="Across customer sites"/><Stat label="Projects" value={summary.projects??"—"} note="Tracked in workspace"/><Stat label="Open work orders" value={summary.open_work_orders??"—"} note="Require execution updates"/><Stat label="Delayed shipments" value={summary.delayed_shipments??"—"} note="Need attention" alert/></section><div className="section-head"><div><h2>Delivery & operations</h2><p>Recent work and customer-facing records</p></div><button className="outline" onClick={()=>setPage("records")}>View all records →</button></div><RecordsTable records={records.slice(0,6)}/><div className="lower-grid"><div className="panel"><h3>Risk signals</h3><div className="riskline"><span className="dot red"/> {summary.at_risk||0} projects currently at risk</div><div className="riskline"><span className="dot amber"/> {summary.quality_issues||0} open quality issues</div></div><div className="panel"><h3>Latest alerts</h3>{alerts.slice(0,2).map(a=><div className="alert-mini" key={a.id}><b>{a.title}</b><small>{a.message}</small></div>)}</div></div></>}
 {page==="records"&&<><div className="toolbar"><div className="search"><Search size={17}/><input placeholder="Search projects, customers, artifacts..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={kind} onChange={e=>setKind(e.target.value)}><option>All</option>{["Program","Project","Work Order","Milestone","Shipment","Supplier","Inventory Item/Lot","NCR","BOM","Document/Artifact"].map(x=><option>{x}</option>)}</select><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option>{["On Track","At Risk","In Progress","Completed","Delayed","Open","Approved","Review","Active","Low Stock"].map(x=><option>{x}</option>)}</select><button className="outline" onClick={exportCSV}><Download size={16}/> Export CSV</button><button className="primary" onClick={()=>setShowForm(true)}><Plus size={16}/> Add record</button></div><RecordsTable records={records}/></>}
 {page==="integrations"&&<div className="integration-grid">{integrations.map((x,i)=><div className="panel integration" key={x.system}><div className="integration-icon">{["ERP","MES","PLM","QMS","WMS"][i]}</div><div><h3>{x.system}</h3><p>{x.data}</p><span className="demo-status">● {x.status}</span></div></div>)}</div>}
 {page==="alerts"&&<div className="alerts-list">{alerts.map(a=><div className="panel alert-card" key={a.id}><div><span className={`severity ${a.severity.toLowerCase()}`}>{a.severity}</span><h3>{a.title}</h3><p>{a.message}</p><small>{new Date(a.created_at).toLocaleString()}</small></div><button className="outline" disabled={a.read===1} onClick={()=>markRead(a.id)}>{a.read?"Read":"Mark as read"}</button></div>)}</div>}
 <footer>© 2026 Nexgile Portal <span>Demo environment · Data shown is sample data</span></footer></main>
 {showForm&&<div className="modal-backdrop"><form className="modal" onSubmit={addRecord}><div className="modal-head"><h2>Add portal record</h2><button type="button" className="iconbtn" onClick={()=>setShowForm(false)}>×</button></div><label>Record type<select value={form.kind} onChange={e=>setForm({...form,kind:e.target.value})}>{["Program","Project","Work Order","Milestone","Shipment","Supplier","Inventory Item/Lot","NCR","BOM","Document/Artifact"].map(x=><option>{x}</option>)}</select></label><label>Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Customer<input value={form.customer} onChange={e=>setForm({...form,customer:e.target.value})}/></label><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{["On Track","At Risk","In Progress","Completed","Delayed","Open","Approved","Review","Active","Low Stock"].map(x=><option>{x}</option>)}</select></label><label>Site<input value={form.site} onChange={e=>setForm({...form,site:e.target.value})}/></label><label>Owner<input value={form.owner} onChange={e=>setForm({...form,owner:e.target.value})}/></label><label>Due date<input type="date" value={form.due_date} onChange={e=>setForm({...form,due_date:e.target.value})}/></label><label>Details<textarea value={form.details} onChange={e=>setForm({...form,details:e.target.value})}/></label><button className="primary" type="submit">Save record</button></form></div>}
 </div>
}
function Stat({label,value,note,alert}){return <div className="stat"><div className="stat-top">{label}<span className={alert?"stat-alert":"stat-symbol"}>↗</span></div><strong>{value}</strong><small>{note}</small></div>}
function RecordsTable({records}){return <div className="table-wrap"><table><thead><tr><th>RECORD</th><th>CUSTOMER / SITE</th><th>OWNER</th><th>STATUS</th><th>DUE DATE</th></tr></thead><tbody>{records.map(r=><tr key={r.id}><td><b>{r.name}</b><small>{r.kind}</small></td><td>{r.customer}<small>{r.site}</small></td><td>{r.owner}</td><td><span className={`status ${r.status.toLowerCase().replaceAll(" ","-")}`}>{r.status}</span></td><td>{r.due_date||"—"}</td></tr>)}{records.length===0&&<tr><td colSpan="5" className="empty">No matching records found.</td></tr>}</tbody></table></div>}
createRoot(document.getElementById("root")).render(<App/>);
