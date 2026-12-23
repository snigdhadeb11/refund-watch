import { useEffect, useRef, useState } from 'react'
import {createRoot} from 'react-dom/client'
import {openDB} from 'idb'
import {RotateCcw, Plus,ShieldCheck, Search, ChevronRight, ShoppingBag, TrainFront, Coffee, Pill, Package, ReceiptText, CalendarDays, FileText, X, Check, Clipboard, Trash2, Pencil, BellRing, ArrowUpRight, CheckCircle2, Wallet, ArrowLeft,Printer, History, CircleHelp} from 'lucide-react'
import {type Refund, today, rupees, left, paid, status, fmt, types, suggest, paise, seed, add, letter, calendar} from './model'
import './style.css'

const db=openDB('refund-watch-v1',1,{upgrade(d){d.createObjectStore('records')}})
const RBI='https://www.rbi.org.in/commonman/Upload/English/Notification/PDFs/NT6720092019.pdf'
const icons=[ShoppingBag,TrainFront,Coffee,Pill,Package]
const uid=()=>crypto.randomUUID()
const filters=['All','Follow up','Pending','Refunded']
const warning='Use aliases and short ticket codes only. Never enter PINs, OTPs, card or account numbers.'
function download(value:string){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([value],{type:'text/calendar;charset=utf-8'}))
 a.download='refund-follow-up.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function App(){
 const [day,setDay]=useState(today),[samples,setSamples]=useState(()=>seed(day)),[personal,setPersonal]=useState<Refund[]>([])
 const [demo,setDemo]=useState(true),[ready,setReady]=useState(false),[blocked,setBlocked]=useState(false)
 const [query,setQuery]=useState(''),[filter,setFilter]=useState('All'),[panel,setPanel]=useState(''),[key,setKey]=useState(''),[error,setError]=useState(''),[toast,setToast]=useState('')
 const [kind,setKind]=useState(1),[date,setDate]=useState(day),[due,setDue]=useState(''),[sort,setSort]=useState('Default'),[activity,setActivity]=useState('Complaint filed')
 const modal=useRef<HTMLDialogElement>(null),revision=useRef(0),busy=useRef(false)
 const list=demo?samples:personal,r=list.find(t=>t.id===key)
 const outstanding=list.reduce((n,t)=>n+left(t),0), credited=list.reduce((n,t)=>n+paid(t),0)
 const select=(t:Refund,k:string)=>k==='All'||(k==='Pending'?left(t)>0&&t.due>day:status(t,day)===k)
 const rows=list.filter(t=>select(t,filter)&&[t.name,t.ref,types[t.type],...t.log.map(l=>l.note)].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 if(sort==='Due')rows.sort((a,b)=>Number(!left(a))-Number(!left(b))||a.due.localeCompare(b.due))
 if(sort==='Amount')rows.sort((a,b)=>left(b)-left(a))
 useEffect(()=>{
 db.then(d=>d.get('records','workspace')).then(data=>{
 if(data){setPersonal(data.cases);revision.current=data.rev;setDemo(false)}
 setReady(true)
 }).catch(()=>{setBlocked(true);setReady(true)})
 const timer=setInterval(()=>setDay(today()),30000);return()=>clearInterval(timer)
 },[])
 useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),3000);return()=>clearTimeout(t)}},[toast])
 useEffect(()=>{if(panel){modal.current?.showModal();modal.current?.scrollTo(0,0)}else modal.current?.close()},[panel])
 function show(p:string,t?:Refund){
 setError('');setToast('');if(t)setKey(t.id)
 if(p==='edit'||p==='new'){setKind(t?.type??1);setDate(t?.date??day);setDue(t?.due??suggest(day,1))}
 if(p==='log')setActivity('Complaint filed')
 setPanel(p)
 }
 function switchTo(v:boolean){setDemo(v);setFilter('All');setQuery('');setSort('Default');show('')}
 async function save(next:Refund[],msg:string,target?:Refund,real=!demo){
 if(busy.current)return
 busy.current=true
 try{
 if(real){
 const tx=(await db).transaction('records','readwrite')
 const prev=await tx.store.get('workspace')
 if((prev?.rev??0)!==revision.current){setError('Changes in another tab. Reload before editing.');return}
 await tx.store.put({cases:next,rev:revision.current+1},'workspace')
 await tx.done
 revision.current++;setPersonal(next);setDemo(false)
 }else setSamples(next)
 setQuery('');setFilter('All');show(target?'detail':'',target);setToast(msg)
 }catch{setError('Could not save. Check browser storage and try again.')}
 finally{busy.current=false}
 }
 function replace(t:Refund,msg:string){save(list.map(item=>item.id===t.id?t:item),msg,t)}
 function submit(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault();setError('')
 const form=new FormData(e.currentTarget)
 const get=(k:string)=>String(form.get(k)??'').trim()
 const amount=paise(get('amount')),name=get('name'),ref=get('ref')
 if(panel==='new'||panel==='edit'){
 const old=panel==='edit'?r:undefined
 if(!name||!amount||!due||due<date||date>day||!date)return setError('Check the amount, name and dates. Use up to 9 digits and two decimal places.')
 if(old&&(amount<paid(old)||old.log.some(l=>l.day<date)))return setError('This edit conflicts with your recorded credits or history.')
 const items=panel==='new'?personal:list
 if(ref&&items.some(t=>t.id!==old?.id&&t.date===date&&t.ref.toLowerCase()===ref.toLowerCase()&&t.amount===amount&&t.name.toLowerCase()===name.toLowerCase()))return setError('A matching transaction already exists. Check the reference and date.')
 const item:Refund={id:old?.id??uid(),date,amount,name,ref,type:kind,due,log:old?.log??[]}
 if(old)replace(item,'Changes saved')
 else save([item,...personal],'Saved to My refunds',item,true)
 }else if(r){
 const credit=panel==='credit'?amount:0
 if(panel==='credit'&&(!credit||credit>left(r)))return setError('Enter a valid credit up to '+rupees(left(r))+'.')
 if(!get('day')||get('day')<r.date||get('day')>day)return setError('Check the event date.')
 const next=add(r,{id:uid(),action:credit?'Credit recorded':activity,credit,day:get('day'),note:[get('via'),get('ticket'),get('note')].filter(Boolean).join(' · ')})
 if(!credit&&get('follow'))next.due=get('follow')
 replace(next,credit?'Credit recorded':'Activity saved')
 }
 }
 const tIcons=[Wallet,CheckCircle2,BellRing]
 const stats=[['Outstanding',rupees(outstanding),list.filter(t=>left(t)).length+' open cases'],['Received',rupees(credited),'Including partial credits'],['Follow up',String(list.filter(t=>select(t,'Follow up')).length),'Due today or earlier']]
 return <>
 <header><nav><div className="brand"><span><RotateCcw size={23}/></span>Refund Watch</div>
 <div className="mode">{['My refunds','Demo'].map((v,i)=><button key={v} aria-pressed={demo===!!i} onClick={()=>switchTo(!!i)}>{v}</button>)}</div>
 <button className="plain" onClick={()=>show('help')}><ShieldCheck/> Help & privacy</button></nav></header>
 <main><div className="headline"><div><h1>Refund overview</h1><p>{demo?'Explore with sample cases. New refunds go to My refunds.':'Your tracker on this browser · Amounts in INR'}</p></div><button disabled={!ready||blocked} className="primary" onClick={()=>show('new')}><Plus/>Track refund</button></div>
 {blocked&&<p role="alert">Storage unavailable. Only the sample workspace is available.</p>}
 <section className="summary">{stats.map(([label,value,hint],i)=>{const Icon=tIcons[i];return <div className="stat" key={label}><div><Icon/>{label}</div><strong>{value}</strong><small>{hint}</small></div>})}
 <div className="art" aria-hidden="true"><div className="paper"><ReceiptText size={32}/><i/><i/><i/></div><div className="coin">₹</div></div></section>
 <section className="table"><div className="line"><h2>Refunds <span className="count">{list.length}</span></h2><div className="tools"><label className="search"><Search/><input aria-label="Search refunds" placeholder="Search name or reference" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <select aria-label="Sort refunds" value={sort} onChange={e=>setSort(e.target.value)}><option value="Default">As added</option><option value="Due">Follow-up date</option><option value="Amount">Balance high to low</option></select></div></div>
 <div className="tabs">{filters.map(k=><button key={k} aria-pressed={filter===k} onClick={()=>setFilter(k)}>{k} <span>{list.filter(t=>select(t,k)).length}</span></button>)}</div>
 <div className="columns labels"><span>Transaction</span><span>Payment date</span><span>Status</span><span>Follow-up</span><span>Amount</span><span/></div>
 {rows.map(t=>{const st=status(t,day),icon=Number(t.id.slice(-1)),Icon=t.id.startsWith('sample')?icons[icon]:ReceiptText
 return <button className="columns item" key={t.id} onClick={()=>show('detail',t)}>
 <div className="identity"><span className={'avatar a'+icon}><Icon/></span><div><b>{t.name}</b><small>{t.type<2?'UPI':t.type===3?'Merchant':'Other'}{t.ref&&' · •••• '+t.ref}</small></div></div>
 <span className="when">{fmt(t.date)}</span><span className={'badge b'+st[0]+st[1]}>{st}</span>
 <span className="due">{left(t)?t.due===day?'Today':fmt(t.due):'—'}</span><div className="amount">{rupees(t.amount)}{!!paid(t)&&!!left(t)&&<small>{rupees(left(t))} left</small>}</div><ChevronRight className="chev"/></button>})}
 {!rows.length&&<div className="empty"><ReceiptText size={38}/><h2>{list.length?'No matching refunds':'No refunds tracked yet'}</h2><p>{list.length?'Change the filters or search another reference.':'Track a payment to keep its balance and support history together.'}</p><button onClick={()=>list.length?switchTo(demo):show('new')} disabled={blocked&&!list.length}>{list.length?'Clear filters':'Track your first refund'}</button></div>}
 </section><footer><span><ShieldCheck/> Manual tracker · No bank connection</span><a href="https://snigdhadeb11.github.io/product-portfolio/refund-watch.html">Product case study <ArrowUpRight/></a></footer></main>
 <dialog ref={modal} onCancel={()=>show('')} onClick={e=>{if(e.target===modal.current)show('')}}><div className="inside">
 <div className="line"><div className="eyebrow">{panel==='new'?'My refunds':panel==='help'?'Refund Watch':demo?'Demo case':'My refunds'}</div><button className="plain" aria-label="Close" onClick={()=>show('')}><X/></button></div>
 {panel==='help'?<><h2>Help & privacy</h2><p>Refund Watch stores your manual entries in IndexedDB in this browser profile. Demo changes reset on reload. New refunds are always personal.</p><p>Records are unencrypted. Anyone with access to this profile, or code on the same website origin, may access them. Use a private device. Clearing site data removes records. {warning}</p><p>This app does not check balances, file complaints, or send alerts. Use your payment app or bank’s official support. Report unauthorized debits immediately to your bank.</p><p>For eligible domestic UPI failures, the RBI framework uses calendar days. If a transfer cannot be credited, reversal is due by T+1. For a debited UPI merchant payment with no confirmation at the merchant, it is T+5. T is the transaction date. These rules do not set return or cancellation timelines.</p><a href={RBI} target="_blank" rel="noreferrer">RBI circular · Annex, section 4</a></>:
 panel==='new'||panel==='edit'?<form onSubmit={submit} autoComplete="off"><h2>{panel==='new'?'Track a refund':'Edit refund'}</h2>
 <label>Merchant or recipient alias<input name="name" placeholder="e.g. Metro Mart" required maxLength={55} defaultValue={panel==='edit'?r?.name:''}/></label>
 <div className="two"><label>Amount (₹)<input name="amount" inputMode="decimal" required placeholder="0.00" defaultValue={panel==='edit'&&r?r.amount/100:''}/></label>
 <label>Payment date<input type="date" min="2000-01-01" max={day} required value={date} onChange={e=>{setDate(e.target.value);setDue(suggest(e.target.value,kind))}}/></label></div>
 <label>What happened?<select value={kind} onChange={e=>{setKind(+e.target.value);setDue(suggest(date,+e.target.value))}}>{types.map((t,i)=><option key={i} value={i}>{t}</option>)}</select></label>
 <label>Transaction reference · last 4 only (optional)<input name="ref" pattern="[a-zA-Z0-9]{4}" maxLength={4} placeholder="e.g. 3812" defaultValue={panel==='edit'?r?.ref:''}/></label>
 <label>Follow-up date<input required type="date" value={due} min={date} max="2100-12-30" onChange={e=>setDue(e.target.value)}/></label>
 <p className="hint">{kind<2?<>For eligible failed domestic UPI payments with a debit, we suggest T+{kind?5:1} calendar days. Adjust as needed. <a target="_blank" rel="noreferrer" href={RBI}>RBI guidance</a></>:'Set your own check-in date using the provider’s stated timeline.'}</p>
 <small>{warning}</small><button className="primary wide" disabled={blocked}>{panel==='new'?'Save refund':'Save changes'}</button></form>:
 r&&panel==='detail'?<>
 <h2>{r.name}</h2><p>{types[r.type]} · {fmt(r.date)}{r.ref&&' · Ref •••• '+r.ref}</p>
 <section className="balance"><small>Outstanding</small><h1>{rupees(left(r))}</h1><p>{rupees(paid(r))} received of {rupees(r.amount)}</p><progress value={paid(r)} max={r.amount}/></section>
 {left(r)>0?<><p><b>{r.due<=day?'Follow-up due':'Next follow-up'} · {fmt(r.due)}</b></p>
 <div className="buttons"><button className="primary" onClick={()=>show('credit')}><Check/>Record credit</button><button onClick={()=>show('log')}><Plus/>Log update</button></div>
 <div className="buttons"><button onClick={()=>show('draft')}><FileText/>Draft complaint</button><button onClick={()=>download(calendar(r))}><CalendarDays/>Calendar file</button></div></>:<p>Fully refunded according to your entries.</p>}
 <h3><History/> Case history</h3>
 {r.log.map(l=><div className="event" key={l.id}><b>{l.action} {l.credit>0&&rupees(l.credit)}</b><small>{fmt(l.day)}</small><p>{l.note}</p><button className="plain remove" aria-label={'Remove '+l.action} onClick={()=>{if(confirm('Remove this entry? The balance will be recalculated. Follow-up dates stay unchanged.'))replace({...r,log:r.log.filter(e=>e.id!==l.id)},'Entry removed')}}><Trash2/></button></div>)}
 <div className="event">Payment · {rupees(r.amount)}<small>{fmt(r.date)}</small></div>
 <div className="buttons last"><button onClick={()=>show('edit',r)}><Pencil/>Edit</button><button onClick={()=>window.print()}><Printer/>Print / PDF</button><button aria-label="Delete refund" onClick={()=>{if(confirm('Delete this refund and all its history?'))save(list.filter(v=>v.id!==r.id),'Refund deleted')}}><Trash2/></button></div></>:
 r&&panel==='draft'?<><h2>Complaint draft</h2><p>Review and send through official support yourself. This app sends nothing.</p><textarea id="draft" rows={10} defaultValue={letter(r)}/><button className="primary" onClick={async()=>{const el=document.querySelector<HTMLTextAreaElement>('#draft')!;try{await navigator.clipboard.writeText(el.value);setToast('Copied')}catch{el.select();setError('Select Copy on your device.')}}}><Clipboard/>Copy draft</button></>:
 r&&(panel==='credit'||panel==='log')?<form onSubmit={submit} autoComplete="off"><h2>{panel==='credit'?'Record a credit':'Log a support update'}</h2>
 {panel==='credit'?<><label>Amount received (₹)<input required inputMode="decimal" name="amount" defaultValue={left(r)/100}/></label><small>Enter only the amount you verified on your statement. Partial credits are supported.</small></>:<>
 <label>Activity<select value={activity} onChange={e=>setActivity(e.target.value)}>{['Complaint filed','Followed up','Support replied','Escalated','Note added'].map(a=><option key={a}>{a}</option>)}</select></label>
 <label>Contact channel<select name="via">{['Payment app','Bank','Merchant','Email','Phone','Other'].map(a=><option key={a}>{a}</option>)}</select></label>
 <label>Ticket alias (optional)<input name="ticket" placeholder="e.g. Case A9" maxLength={24}/></label></>}
 <label>Event date<input type="date" name="day" min={r.date} max={day} defaultValue={day} required/></label>
 <label>Notes (optional)<textarea rows={3} name="note" maxLength={400}/></label>
 {panel==='log'&&<label>Next follow-up<input type="date" name="follow" min={r.date} max="2100-12-30" defaultValue={r.due} required/></label>}
 <small>{warning}</small><button className="primary wide">{panel==='credit'?'Save credit':'Save update'}</button></form>:null}
 {error&&<p role="alert">{error}</p>}{toast&&<p role="status">{toast}</p>}
 {['draft','log','credit','edit'].includes(panel)&&<button className="plain" onClick={()=>show('detail')}><ArrowLeft/>Back to refund</button>}
 </div></dialog>{!panel&&toast&&<div role="status" className="toast">{toast}</div>}
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
