import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowUpRight, ArrowRight, Wallet, Clock, Receipt, FolderOpen, Plus, FileText, Users, ChartNoAxesCombined, AlertCircle } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { apiGet } from "@/lib/api";
import { pill } from "@/lib/ds";
import { useTheme } from "@/hooks/useTheme";

type Invoice = {id:number; amount:number; status:string; clientName?:string; clientId?:number; issueDate?:string; dueDate?:string};
type Project = {id:number; name:string; status:string; deadline?:string; client?:{name:string}};
type Client = {id:number; name:string; email?:string};
type Expense = {id:number; name:string; amount:number; date?:string};
type Workspace = {clients:Client[]; projects:Project[]; invoices:Invoice[]; expenses:Expense[]};
const money = (value:number) => "₹" + value.toLocaleString("en-IN",{maximumFractionDigits:2});
const sum = (items:{amount:number}[]) => items.reduce((total,item)=>total+Number(item.amount),0);
const dateLabel = (value?:string) => value ? new Date(value+"T00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}) : "No date";
const today = () => new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});

function Panel({title,to,children}:{title:string;to:string;children:ReactNode}) {
    return <section className="fos-card">
        <div className="fos-between mb-3"><h3>{title}</h3><Link className="fos-link" to={to} aria-label={"View all "+title.toLowerCase()}>View all <ArrowRight size={14}/></Link></div>
        {children}
    </section>;
}

function Chart({invoices,expenses}:Pick<Workspace,"invoices"|"expenses">) {
    const [months,setMonths] = useState(6);
    const now = new Date();
    const data = Array.from({length:months},(_,i)=>{
        const d = new Date(now.getFullYear(),now.getMonth()-months+1+i,1);
        const key = d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
        return {
            month:d.toLocaleDateString("en",{month:"short"}),
            Revenue:sum(invoices.filter(inv=>inv.status==="PAID" && inv.dueDate?.startsWith(key))),
            Expenses:sum(expenses.filter(e=>e.date?.startsWith(key))),
        };
    });
    return <section className="fos-card">
        <div className="fos-between">
            <h3>Revenue & expenses</h3>
            <select aria-label="Chart period" value={months} onChange={e=>setMonths(Number(e.target.value))}>
                {[3,6,12].map(n=><option key={n} value={n}>Last {n} months</option>)}
            </select>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 my-4 fos-sub">
            <span><span className="text-[#ed7044]">●</span> Revenue</span>
            <span><span className="text-[#32ad99]">●</span> Expenses</span>
        </div>
        {data.some(d=>d.Revenue || d.Expenses) ?
            <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{left:0,right:12,top:6,bottom:0}}>
                        <defs><linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                            <stop stopColor="#ef6936" stopOpacity=".32"/><stop offset="1" stopColor="#ef6936" stopOpacity="0"/>
                        </linearGradient></defs>
                        <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5"/>
                        <XAxis dataKey="month" axisLine={false} tickLine={false} stroke="var(--sub)" fontSize={12} minTickGap={12}/>
                        <YAxis width={55} tickFormatter={v=>"₹"+Intl.NumberFormat("en-IN",{notation:"compact"}).format(v)} axisLine={false} tickLine={false} stroke="var(--sub)" fontSize={11}/>
                        <Tooltip formatter={v=>money(Number(v))} contentStyle={{background:"var(--panel)",border:"1px solid var(--line)",borderRadius:10}}/>
                        <Area dataKey="Revenue" type="monotone" stroke="#ed7044" strokeWidth={3} fill="url(#income)"/>
                        <Area dataKey="Expenses" type="monotone" stroke="#32ad99" strokeWidth={2} fill="none"/>
                    </AreaChart>
                </ResponsiveContainer>
            </div> :
            <div className="fos-empty"><ChartNoAxesCombined size={32}/>No paid invoices or expenses for this period.
                <Link className="fos-link" to="/expenses">View expenses <ArrowRight size={14}/></Link>
            </div>}
        <small className="fos-sub">Paid invoices grouped by due date.</small>
    </section>;
}

export default function Index() {
    const dark=useTheme().theme==="dark";
    const [data,setData]=useState<Workspace>();
    const [error,setError]=useState(false);
    const [attempt,setAttempt]=useState(0);
    useEffect(()=>{
        let active=true;
        Promise.all([
            apiGet<Client[]>("/api/clients"),apiGet<Project[]>("/api/projects"),
            apiGet<Invoice[]>("/api/clients/invoices"),apiGet<Expense[]>("/api/expenses"),
        ]).then(([clients,projects,invoices,expenses])=>{
            if(active) setData({clients,projects,invoices,expenses});
        }).catch(()=>{if(active) setError(true);});
        return ()=>{active=false;};
    },[attempt]);

    if(!data) return <DashboardLayout title="Dashboard">
        {error ? <div className="fos-card fos-empty" role="alert">Couldn't load your workspace.
            <button className="fos-cta" onClick={()=>{setError(false);setAttempt(attempt+1);}}>Try again</button>
        </div> : <div className="fos-card" role="status">Loading your workspace…</div>}
    </DashboardLayout>;

    const {invoices,clients,projects,expenses}=data;
    const paid=invoices.filter(i=>i.status==="PAID");
    const unpaid=invoices.filter(i=>["PENDING","OVERDUE"].includes(i.status));
    const overdue=unpaid.filter(i=>i.status==="OVERDUE");
    const active=projects.filter(p=>p.status==="ACTIVE").sort((a,b)=>(a.deadline||"z").localeCompare(b.deadline||"z"));
    const name=localStorage.getItem("userDisplayName")?.split(" ")[0];
    const metrics = [
        ["Collected",money(sum(paid)),paid.length+" paid",Wallet,"/invoices","#37b49d"],
        ["Outstanding",money(sum(unpaid)),overdue.length+" overdue",Clock,"/invoices","#e9a23b"],
        ["Expenses",money(sum(expenses)),expenses.length+" recorded",Receipt,"/expenses","#ec7246"],
        ["Active projects",active.length,projects.length+" total",FolderOpen,"/projects","#9985ec"],
    ] as const;
    const clientName=(inv:Invoice)=>inv.clientName || clients.find(c=>c.id===inv.clientId)?.name || "Client";
    return <DashboardLayout title="Dashboard" subtitle={today()}>
        <div className="fos-grid">
            <div className="fos-hero">
                <div><div className="fos-kicker">All time</div>
                    <h2>{name ? "Welcome back, "+name : "Overview"}</h2></div>
                <div className="flex flex-wrap gap-2">
                {clients.length > 0 && <Link className="fos-secondary" to="/clients?new=1"><Users size={15}/>Add client</Link>}
                <Link className="fos-cta" to={clients.length?"/invoices?new=1":"/clients?new=1"}>
                    <Plus size={17}/>{clients.length?"New invoice":"Add client"}
                </Link></div>
            </div>
            <div className="fos-metrics fos-grid">
                {metrics.map(([title,value,detail,Icon,to,color])=><Link to={to} className="fos-card" key={title}>
                    <div className="fos-between"><span className="font-medium">{title}</span>
                        <span className="fos-icon" style={{background:color+"19",color}}><Icon size={18}/></span>
                    </div>
                    <div className="fos-value">{value}</div>
                    <div className="fos-between fos-sub">{detail}<ArrowUpRight size={15}/></div>
                </Link>)}
            </div>
            <div className="fos-grid fos-duo">
                <Chart invoices={invoices} expenses={expenses}/>
                {!invoices.length ? <section className="fos-card fos-start">
                    <h3>{clients.length?"Send your first invoice":"Start with a client"}</h3>
                    <p>{clients.length?"Choose a client, add the amount and set a due date.":"Add a client to start a project or send your first invoice."}</p>
                    <Link to={clients.length?"/invoices?new=1":"/clients?new=1"}>{clients.length?"Create invoice":"Add first client"} →</Link>
                </section> :
                <Panel title="Payment follow-up" to="/invoices">
                    {unpaid.length===0 && <div className="fos-empty">All invoices are settled.</div>}
                    {[...unpaid].sort((a,b)=>(a.dueDate||"z").localeCompare(b.dueDate||"z")).slice(0,4).map(inv=>
                        <Link className="fos-row" key={inv.id} to="/invoices">
                            {inv.status==="OVERDUE"?<AlertCircle size={18} color="#ef7658"/>:<Clock size={18}/>}
                            <div><strong className="fos-truncate">{clientName(inv)}</strong><small className="fos-sub">{inv.status==="OVERDUE"?"Overdue":"Due"} · {dateLabel(inv.dueDate)}</small></div>
                            {money(inv.amount)}
                        </Link>)}
                </Panel>}
            </div>
            <div className="fos-grid fos-duo">
                <Panel title="Recent invoices" to="/invoices">
                    {!invoices.length && <div className="fos-empty"><FileText/>Your invoices will appear here.</div>}
                    {[...invoices].sort((a,b)=>b.id-a.id).slice(0,5).map(inv=>{
                        const colors=pill(inv.status.toLowerCase() as Parameters<typeof pill>[0],dark) || pill("draft",dark);
                        return <Link className="fos-row" key={inv.id} to="/invoices">
                            <div><strong className="fos-truncate">{clientName(inv)}</strong><small className="fos-sub">INV-{inv.id}</small></div>
                            <span className="rounded-full px-2 py-1 text-xs capitalize" style={{background:colors.bg,color:colors.text}}>{inv.status.toLowerCase()}</span>
                            {money(inv.amount)}
                        </Link>;
                    })}
                </Panel>
                <Panel title="Active projects" to="/projects">
                    {active.length===0 && <div className="fos-empty"><FolderOpen/>No active projects.
                        <Link className="fos-link" to={clients.length?"/projects?new=1":"/clients?new=1"}>{clients.length?"Create project":"Add a client"} <ArrowRight size={14}/></Link></div>}
                    {active.slice(0,5).map(p=><Link className="fos-row" key={p.id} to="/projects">
                        <div><strong className="fos-truncate">{p.name}</strong><small className="fos-sub">{p.client?.name}</small></div>{dateLabel(p.deadline)}
                    </Link>)}
                </Panel>
                <Panel title="Clients" to="/clients">
                    {!clients.length && <div className="fos-empty"><Users/>No clients yet.</div>}
                    {clients.slice(0,4).map(c=><Link className="fos-row" key={c.id} to={"/clients/"+c.id}>
                        <span className="fos-icon">{c.name?.slice(0,2).toUpperCase()}</span>
                        <div><strong className="fos-truncate">{c.name}</strong><small className="fos-truncate fos-sub">{c.email}</small></div><ArrowRight size={15}/>
                    </Link>)}
                </Panel>
                <Panel title="Recent expenses" to="/expenses">
                    {!expenses.length && <div className="fos-empty"><Receipt/>No expenses recorded.</div>}
                    {[...expenses].sort((a,b)=>b.id-a.id).slice(0,4).map(e=><Link className="fos-row" key={e.id} to="/expenses">
                        <div><strong className="fos-truncate">{e.name}</strong><small className="fos-sub">{dateLabel(e.date)}</small></div>{money(e.amount)}
                    </Link>)}
                </Panel>
            </div>
        </div>
    </DashboardLayout>;
}
