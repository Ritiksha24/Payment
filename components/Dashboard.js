"use client";

import { useMemo, useState } from "react";
import {
  LayoutDashboard, ReceiptText, Wallet, Target, ChartNoAxesCombined, Sparkles,
  Plus, ArrowDownLeft, ArrowUpRight, ShoppingBag, House, Utensils, Bus,
  GraduationCap, Heart, MoreHorizontal, Search, X, Pencil, Trash2, Menu
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import { useFinance } from "../context/FinanceContext";

const currency = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);
const navItems = [
  { id: "Overview", icon: LayoutDashboard }, { id: "Transactions", icon: ReceiptText },
  { id: "Budgets", icon: Wallet }, { id: "Savings goals", icon: Target },
  { id: "Analytics", icon: ChartNoAxesCombined }, { id: "AI assistant", icon: Sparkles },
];
const categoryIcons = { Food: Utensils, Housing: House, Transport: Bus, Shopping: ShoppingBag, Education: GraduationCap, Health: Heart, Income: Wallet, Entertainment: MoreHorizontal, Other: MoreHorizontal };
const colors = ["#82a68b", "#b5cbb8", "#d6e3d7", "#e6d7bd", "#9aafa0", "#c4d0c6"];

function StatCard({ title, value, note, icon: Icon }) {
  return <div className="card stat-card"><div className="stat-top"><span>{title}</span><span className="stat-icon"><Icon size={15}/></span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div className="modal"><div className="modal-head"><h2>{title}</h2><button className="close-btn" onClick={onClose} aria-label="Close"><X size={16}/></button></div>{children}</div></div>;
}

function TransactionForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || { title: "", category: "Food", type: "expense", amount: "", date: new Date().toISOString().slice(0,10), note: "" });
  const [error, setError] = useState("");
  const change = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  function submit(e) {
    e.preventDefault();
    if (!form.title.trim() || Number(form.amount) <= 0) { setError("Enter a description and an amount greater than zero."); return; }
    onSave({ ...form, amount: Number(form.amount) }); onClose();
  }
  return <form onSubmit={submit} className="form-grid">
    <div className="field full"><label className="field-label">Description</label><input className="input" value={form.title} onChange={e=>change("title",e.target.value)} placeholder="e.g. Groceries" required/></div>
    <div className="field"><label className="field-label">Type</label><select className="select" value={form.type} onChange={e=>change("type",e.target.value)}><option value="expense">Expense</option><option value="income">Income</option></select></div>
    <div className="field"><label className="field-label">Category</label><select className="select" value={form.category} onChange={e=>change("category",e.target.value)}>{["Food","Housing","Transport","Shopping","Education","Health","Entertainment","Income","Other"].map(c=><option key={c}>{c}</option>)}</select></div>
    <div className="field"><label className="field-label">Amount (₹)</label><input className="input" type="number" min="1" step="1" value={form.amount} onChange={e=>change("amount",e.target.value)} placeholder="0" required/></div>
    <div className="field"><label className="field-label">Date</label><input className="input" type="date" value={form.date} onChange={e=>change("date",e.target.value)} required/></div>
    <div className="field full"><label className="field-label">Note (optional)</label><input className="input" value={form.note} onChange={e=>change("note",e.target.value)} placeholder="Add a short note"/></div>
    {error && <p className="field full" style={{color:"#b65d4e",fontSize:11,margin:0}}>{error}</p>}
    <div className="field full" style={{display:"flex",justifyContent:"flex-end",gap:9}}><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" type="submit">Save transaction</button></div>
  </form>;
}

function BudgetForm({ onSave, onClose }) {
  const [category,setCategory]=useState("Food"); const [limit,setLimit]=useState("");
  return <form className="form-grid" onSubmit={e=>{e.preventDefault(); if(Number(limit)>0){onSave({category,limit:Number(limit)});onClose();}}}>
    <div className="field full"><label className="field-label">Category</label><select className="select" value={category} onChange={e=>setCategory(e.target.value)}>{["Food","Housing","Transport","Shopping","Education","Health","Entertainment","Other"].map(x=><option key={x}>{x}</option>)}</select></div>
    <div className="field full"><label className="field-label">Monthly limit (₹)</label><input className="input" type="number" min="1" value={limit} onChange={e=>setLimit(e.target.value)} required placeholder="e.g. 2500"/></div>
    <div className="field full" style={{display:"flex",justifyContent:"flex-end",gap:9}}><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary">Create budget</button></div>
  </form>;
}

function GoalForm({ onSave, onClose }) {
  const [name,setName]=useState(""); const [target,setTarget]=useState(""); const [saved,setSaved]=useState("0"); const [deadline,setDeadline]=useState("");
  return <form className="form-grid" onSubmit={e=>{e.preventDefault();if(Number(target)>0){onSave({name,target:Number(target),saved:Number(saved),deadline});onClose();}}}>
    <div className="field full"><label className="field-label">Goal name</label><input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Emergency fund" required/></div>
    <div className="field"><label className="field-label">Target amount (₹)</label><input className="input" type="number" min="1" value={target} onChange={e=>setTarget(e.target.value)} required/></div>
    <div className="field"><label className="field-label">Already saved (₹)</label><input className="input" type="number" min="0" value={saved} onChange={e=>setSaved(e.target.value)}/></div>
    <div className="field full"><label className="field-label">Target date</label><input className="input" type="date" value={deadline} onChange={e=>setDeadline(e.target.value)}/></div>
    <div className="field full" style={{display:"flex",justifyContent:"flex-end",gap:9}}><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary">Add goal</button></div>
  </form>;
}

export default function Dashboard() {
  const { transactions, budgets, goals, addTransaction, updateTransaction, deleteTransaction, addBudget, deleteBudget, addGoal, updateGoal, deleteGoal } = useFinance();
  const [page,setPage]=useState("Overview");
  const [modal,setModal]=useState("");
  const [editing,setEditing]=useState(null);
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState("all");
  const [mobileOpen,setMobileOpen]=useState(false);

  const income=transactions.filter(t=>t.type==="income").reduce((s,t)=>s+Number(t.amount),0);
  const expenses=transactions.filter(t=>t.type==="expense").reduce((s,t)=>s+Number(t.amount),0);
  const balance=income-expenses;
  const spentByCategory=useMemo(()=>transactions.filter(t=>t.type==="expense").reduce((acc,t)=>({...acc,[t.category]:(acc[t.category]||0)+Number(t.amount)}),{}),[transactions]);
  const filtered=transactions.filter(t=>(filter==="all"||t.type===filter)&&(`${t.title} ${t.category}`.toLowerCase().includes(query.toLowerCase()))).sort((a,b)=>b.date.localeCompare(a.date));
  const monthlyChart=useMemo(()=>{const months=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;const monthTx=transactions.filter(t=>t.date?.startsWith(key));months.push({month:d.toLocaleString("en-IN",{month:"short"}),income:monthTx.filter(t=>t.type==="income").reduce((s,t)=>s+Number(t.amount),0),expenses:monthTx.filter(t=>t.type==="expense").reduce((s,t)=>s+Number(t.amount),0)});}return months;},[transactions]);
  const pieData=Object.entries(spentByCategory).map(([name,value])=>({name,value}));
  const currentDate=new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});

  const openEdit=(item)=>{setEditing(item);setModal("transaction");};
  const saveTransaction=(data)=>{if(editing)updateTransaction(editing.id,data);else addTransaction(data);setEditing(null);};
  const openModal=(name)=>{setEditing(null);setModal(name);};
  const monthExpenses=transactions.filter(t=>t.type==="expense"&&t.date?.startsWith(new Date().toISOString().slice(0,7))).reduce((s,t)=>s+Number(t.amount),0);

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">p</div><div><div className="brand-name">PennyWise</div><div className="brand-sub">Personal finance, simplified</div></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="nav-list">{navItems.map(({id,icon:Icon})=><button key={id} className={`nav-item ${page===id?"active":""}`} onClick={()=>setPage(id)}><Icon size={17}/><span>{id}</span></button>)}</nav>
      <div className="sidebar-bottom"><p>A little progress adds up.</p><span>Small, mindful money choices can make a big difference over time.</span></div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div><p className="eyebrow">YOUR FINANCIAL SPACE</p><h1 className="page-title">{page==="Overview"?"Good to see you":page}</h1></div>
        <div className="top-actions"><div className="date-chip">{currentDate}</div><div className="avatar">PW</div></div>
      </header>

      {page==="Overview" && <div>
        <div className="stats-grid">
          <StatCard title="Total balance" value={currency(balance)} note="Income minus expenses" icon={Wallet}/>
          <StatCard title="Total income" value={currency(income)} note="Across your transactions" icon={ArrowDownLeft}/>
          <StatCard title="Total expenses" value={currency(expenses)} note="Keep an eye on your spending" icon={ArrowUpRight}/>
          <StatCard title="Savings rate" value={`${income>0?Math.max(0,Math.round((balance/income)*100)):0}%`} note="Based on recorded income" icon={Target}/>
        </div>
        <div className="content-grid">
          <div className="page-panel">
            <section className="card"><div className="section-heading"><div><h2>Cash flow</h2><p>Your income and expenses over the last six months</p></div><span className="pill">6 months</span></div>
              <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthlyChart} margin={{top:8,right:8,left:-18,bottom:0}}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#82a68b" stopOpacity={.25}/><stop offset="100%" stopColor="#82a68b" stopOpacity={0}/></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d7c6a9" stopOpacity={.3}/><stop offset="100%" stopColor="#d7c6a9" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf1ed" vertical={false}/><XAxis dataKey="month" tickLine={false} axisLine={false} tick={{fontSize:10,fill:"#9aa49d"}}/><YAxis tickLine={false} axisLine={false} tick={{fontSize:9,fill:"#9aa49d"}}/><Tooltip formatter={(v)=>currency(v)} contentStyle={{border:"1px solid #e9eee9",borderRadius:10,fontSize:11}}/><Area type="monotone" dataKey="income" stroke="#6e9878" strokeWidth={2} fill="url(#incomeFill)"/><Area type="monotone" dataKey="expenses" stroke="#c8ad83" strokeWidth={2} fill="url(#expenseFill)"/></AreaChart></ResponsiveContainer></div>
              <div style={{display:"flex",gap:18,justifyContent:"center",fontSize:10,color:"#89958c"}}><span>● Income</span><span style={{color:"#c8ad83"}}>● Expenses</span></div>
            </section>
            <section className="card"><div className="section-heading"><div><h2>Recent transactions</h2><p>Your latest money movements</p></div><button className="text-button" onClick={()=>setPage("Transactions")}>View all →</button></div><TransactionList items={transactions.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5)}/></section>
          </div>
          <div className="page-panel">
            <section className="card"><div className="section-heading"><div><h2>Spending breakdown</h2><p>Where your money goes</p></div></div>
              {pieData.length?<><div style={{height:150}}><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={43} outerRadius={65} paddingAngle={3}>{pieData.map((entry,i)=><Cell key={entry.name} fill={colors[i%colors.length]}/>)}</Pie><Tooltip formatter={(v)=>currency(v)}/></PieChart></ResponsiveContainer></div><div className="category-list">{pieData.sort((a,b)=>b.value-a.value).slice(0,5).map((item,i)=><div className="category-row" key={item.name}><span>{item.name}</span><strong>{currency(item.value)}</strong><div className="progress-track"><div className="progress-fill" style={{width:`${expenses?Math.min(100,item.value/expenses*100):0}%`,background:colors[i%colors.length]}}/></div></div>)}</div></>:<div className="empty-state">Add expenses to see your breakdown.</div>}
            </section>
            <section className="card"><div className="section-heading"><div><h2>Monthly budgets</h2><p>Track your spending limits</p></div><button className="text-button" onClick={()=>setPage("Budgets")}>Manage →</button></div><BudgetProgress budgets={budgets} spent={spentByCategory}/></section>
            <section className="card" style={{background:"#edf4ee",border:0}}><div style={{display:"flex",gap:10,alignItems:"center"}}><Sparkles size={18} color="#527c64"/><strong style={{fontSize:13}}>A mindful money tip</strong></div><p style={{fontSize:11,lineHeight:1.7,color:"#64776a",margin:"10px 0 0"}}>{expenses>0?"Review your largest spending category this week. Even a small adjustment can help your savings grow.":"Start by recording a few transactions. Your money picture gets clearer with every entry."}</p><button className="text-button" style={{padding:"12px 0 0"}} onClick={()=>setPage("AI assistant")}>Ask your AI assistant →</button></section>
          </div>
        </div>
      </div>}

      {page==="Transactions" && <section className="card"><div className="section-heading"><div><h2>All transactions</h2><p>Review and manage your income and expenses</p></div><button className="btn-primary" onClick={()=>openModal("transaction")}><Plus size={14}/> Add transaction</button></div><div className="filter-row"><div style={{position:"relative",flex:1}}><Search size={14} style={{position:"absolute",left:11,top:12,color:"#9aa49d"}}/><input className="input" style={{paddingLeft:32}} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search transactions..."/></div><select className="select" style={{width:140}} value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expenses</option></select></div><TransactionList items={filtered} actions onEdit={openEdit} onDelete={deleteTransaction}/></section>}

      {page==="Budgets" && <div className="page-panel"><div className="section-heading"><div><h2>Your monthly budgets</h2><p>Set a limit for the categories that matter to you.</p></div><button className="btn-primary" onClick={()=>openModal("budget")}><Plus size={14}/> Add budget</button></div><div className="two-col">{budgets.map(b=>{const spent=spentByCategory[b.category]||0;const percent=Math.round(spent/b.limit*100);return <section className="card goal-card" key={b.id}><div className="goal-top"><div><div className="goal-name">{b.category}</div><div className="goal-caption">Monthly spending limit</div></div><button className="btn-danger" onClick={()=>deleteBudget(b.id)}>Remove</button></div><div style={{display:"flex",justifyContent:"space-between",fontSize:12}}><strong>{currency(spent)} <span style={{fontWeight:400,color:"#9aa49d"}}>spent</span></strong><span style={{color:"#8b988f"}}>of {currency(b.limit)}</span></div><div className="progress-track" style={{height:9}}><div className="progress-fill" style={{width:`${Math.min(100,percent)}%`,background:percent>100?"#c87968":"#82a68b"}}/></div><div className="goal-caption">{percent>100?`Over budget by ${currency(spent-b.limit)}`:`${Math.max(0,b.limit-spent)===0?"Budget used":currency(b.limit-spent)+" remaining"} · ${percent}% used`}</div></section>})}{budgets.length===0&&<div className="card empty-state">No budgets yet. Add one to start planning.</div>}</div></div>}

      {page==="Savings goals" && <div className="page-panel"><div className="section-heading"><div><h2>Your savings goals</h2><p>Give your money a purpose, one goal at a time.</p></div><button className="btn-primary" onClick={()=>openModal("goal")}><Plus size={14}/> Add goal</button></div><div className="two-col">{goals.map(g=>{const pct=Math.min(100,Math.round(g.saved/g.target*100));return <section className="card goal-card" key={g.id}><div className="goal-top"><div><div className="goal-name">{g.name}</div><div className="goal-caption">{g.deadline?`Target date: ${new Date(g.deadline+"T00:00:00").toLocaleDateString("en-IN",{month:"short",year:"numeric"})}`:"No target date set"}</div></div><button className="btn-danger" onClick={()=>deleteGoal(g.id)}>Delete</button></div><div style={{fontSize:22,fontWeight:750}}>{currency(g.saved)} <span style={{fontSize:11,color:"#9aa49d",fontWeight:400}}>of {currency(g.target)}</span></div><div className="progress-track" style={{height:9}}><div className="progress-fill" style={{width:`${pct}%`}}/></div><div className="goal-numbers"><span>{pct}% completed</span><span>{currency(Math.max(0,g.target-g.saved))} to go</span></div><form onSubmit={e=>{e.preventDefault();const amount=Number(e.currentTarget.amount.value);if(amount>0)updateGoal(g.id,{saved:Math.min(g.target,g.saved+amount)});e.currentTarget.reset();}} style={{display:"flex",gap:8}}><input className="input" name="amount" type="number" min="1" placeholder="Add savings ₹"/><button className="btn-secondary">Add</button></form></section>})}{goals.length===0&&<div className="card empty-state">No savings goals yet. Create your first one.</div>}</div></div>}

      {page==="Analytics" && <div className="page-panel"><div className="stats-grid"><StatCard title="Income" value={currency(income)} note="Recorded income" icon={ArrowDownLeft}/><StatCard title="Expenses" value={currency(expenses)} note="Recorded expenses" icon={ArrowUpRight}/></div><div className="two-col"><section className="card"><div className="section-heading"><div><h2>Income vs expenses</h2><p>Six-month cash flow view</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthlyChart}><CartesianGrid stroke="#edf1ed" vertical={false}/><XAxis dataKey="month" tick={{fontSize:10}}/><YAxis tick={{fontSize:9}}/><Tooltip formatter={v=>currency(v)}/><Area dataKey="income" stroke="#6e9878" fill="#eaf1eb"/><Area dataKey="expenses" stroke="#c8ad83" fill="#f4eee4"/></AreaChart></ResponsiveContainer></div></section><section className="card"><div className="section-heading"><div><h2>Category totals</h2><p>All recorded expenses</p></div></div><div className="category-list">{Object.entries(spentByCategory).sort((a,b)=>b[1]-a[1]).map(([cat,val],i)=><div className="category-row" key={cat}><span>{cat}</span><strong>{currency(val)}</strong><div className="progress-track"><div className="progress-fill" style={{width:`${expenses?val/expenses*100:0}%`,background:colors[i%colors.length]}}/></div></div>)}</div></section></div><section className="card"><div className="section-heading"><div><h2>Money snapshot</h2><p>A quick view of your recorded activity</p></div></div><div className="two-col"><div><div className="stat-note">NET BALANCE</div><div className="stat-value">{currency(balance)}</div></div><div><div className="stat-note">CURRENT MONTH EXPENSES</div><div className="stat-value">{currency(monthExpenses)}</div></div></div></section></div>}

      {page==="AI assistant" && <Assistant transactions={transactions} income={income} expenses={expenses} budgets={budgets} goals={goals}/>}

      {modal==="transaction"&&<Modal title={editing?"Edit transaction":"Add a transaction"} onClose={()=>{setModal("");setEditing(null);}}><TransactionForm initial={editing} onSave={saveTransaction} onClose={()=>{setModal("");setEditing(null);}}/></Modal>}
      {modal==="budget"&&<Modal title="Create a budget" onClose={()=>setModal("")}><BudgetForm onSave={addBudget} onClose={()=>setModal("")}/></Modal>}
      {modal==="goal"&&<Modal title="Create a savings goal" onClose={()=>setModal("")}><GoalForm onSave={addGoal} onClose={()=>setModal("")}/></Modal>}
    </main>
  </div>;
}

function TransactionList({items,actions=false,onEdit,onDelete}) {
  if(!items.length)return <div className="empty-state">No transactions found. Add one to get started.</div>;
  return <div className="transaction-list">{items.map(t=>{const Icon=categoryIcons[t.category]||MoreHorizontal;return <div className="transaction-row" key={t.id}><div className="transaction-left"><div className="transaction-icon"><Icon size={16}/></div><div style={{minWidth:0}}><div className="transaction-title">{t.title}</div><div className="transaction-meta">{t.category} · {new Date(t.date+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</div></div></div><div style={{display:"flex",alignItems:"center",gap:9}}><div className={`amount ${t.type}`}>{t.type==="income"?"+":"−"}{currency(t.amount)}</div>{actions&&<><button className="btn-secondary" style={{padding:6}} onClick={()=>onEdit(t)} aria-label="Edit"><Pencil size={12}/></button><button className="btn-danger" onClick={()=>onDelete(t.id)} aria-label="Delete"><Trash2 size={12}/></button></>}</div></div>})}</div>;
}

function BudgetProgress({budgets,spent}) {
  if(!budgets.length)return <div className="empty-state">No budgets created yet.</div>;
  return <div className="category-list">{budgets.slice(0,4).map(b=>{const value=spent[b.category]||0;return <div className="category-row" key={b.id}><span>{b.category}</span><strong>{currency(value)} / {currency(b.limit)}</strong><div className="progress-track"><div className="progress-fill" style={{width:`${Math.min(100,value/b.limit*100)}%`,background:value>b.limit?"#c87968":"#82a68b"}}/></div></div>})}</div>;
}

function Assistant({transactions,income,expenses,budgets,goals}) {
  const [messages,setMessages]=useState([{role:"assistant",content:"Hey! I'm your PennyWise assistant. Ask me about your spending, budgets or savings goals. I can help you understand your money habits — not provide investment or banking advice."}]);
  const [input,setInput]=useState(""); const [loading,setLoading]=useState(false);
  async function send(e) {
    e.preventDefault(); const question=input.trim(); if(!question||loading)return;
    const next=[...messages,{role:"user",content:question}];setMessages(next);setInput("");setLoading(true);
    try {
      const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,summary:{income,expenses,balance:income-expenses,transactions,budgets,goals}})});
      const data=await response.json();setMessages(old=>[...old,{role:"assistant",content:data.answer||data.error||"I couldn't prepare a response. Please try again."}]);
    } catch {setMessages(old=>[...old,{role:"assistant",content:"I couldn't connect just now. Please try again."}]);}
    finally{setLoading(false);}
  }
  return <div className="two-col"><section className="card" style={{gridColumn:"1 / -1"}}><div className="section-heading"><div><h2><Sparkles size={16} style={{display:"inline",verticalAlign:"-3px",marginRight:6,color:"#63866a"}}/>Your AI financial companion</h2><p>Ask questions based on the transactions you've entered.</p></div><span className="pill">PennyWise AI</span></div><div className="chat-messages">{messages.map((m,i)=><div key={i} className={m.role==="user"?"chat-user":"chat-ai ai-bubble"}>{m.content}</div>)}{loading&&<div className="chat-ai ai-bubble">Thinking through your numbers…</div>}</div><form onSubmit={send} style={{display:"flex",gap:9,marginTop:18}}><input className="input" value={input} onChange={e=>setInput(e.target.value)} placeholder="e.g. Which category am I spending most on?"/><button className="btn-primary" disabled={loading}>Send</button></form><p className="stat-note" style={{marginTop:12}}>AI insights are educational and based only on the demo data you enter. They are not financial advice.</p></section></div>;
}
