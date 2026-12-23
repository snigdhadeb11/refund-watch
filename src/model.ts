export const types=['UPI transfer · recipient not credited','UPI merchant · no confirmation','Other failed payment','Merchant return or cancellation']
export type Entry={id:string,day:string,action:string,note:string,credit:number}
export type Refund={id:string,name:string,type:number,date:string,due:string,amount:number,ref:string,log:Entry[]}
export function today(now=new Date()){
 return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(now)
}
export function plus(day:string,count:number){
 const d=new Date(day+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()+count)
 return d.toISOString().slice(0,10)
}
export function suggest(day:string,type:number){
 return !day||type>1?'':plus(day,type===0?1:5)
}
export const rupees=(v:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:v%100?2:0}).format(v/100)
export const fmt=(v:string)=>new Date(v+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
export function paise(v:string){
 const [w,f='']=v.split('.')
 return /^\d{1,9}(\.\d{1,2})?$/.test(v)?Number(w)*100+Number(f.padEnd(2,'0')):0
}
export const paid=(r:Refund)=>r.log.reduce((sum,e)=>sum+e.credit,0)
export const left=(r:Refund)=>r.amount-paid(r)
export const status=(r:Refund,day:string)=>!left(r)?'Refunded':r.due<=day?'Follow up':paid(r)?'Partial':'Pending'
export function add(r:Refund,e:Entry){
 if(e.credit<0||!Number.isSafeInteger(e.credit)||e.credit>left(r)||e.day<r.date||e.day>today())throw Error('Invalid entry')
 return {...r,log:[e,...r.log].sort((a,b)=>b.day.localeCompare(a.day))}
}
export function letter(r:Refund){
 return `Hello, please review my ${types[r.type].split(' · ')[0].toLowerCase()} case for ${r.name} dated ${fmt(r.date)}${r.ref?', transaction reference ending '+r.ref:''}. The original amount was ${rupees(r.amount)}. I have recorded ${rupees(paid(r))} in credits, leaving ${rupees(left(r))} outstanding. Please confirm the status, any reversal reference, the next steps and the expected resolution date. Thank you.`
}
export function calendar(r:Refund){
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Refund Watch//EN','BEGIN:VEVENT','UID:'+r.id+'@refundwatch.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+r.due.replaceAll('-',''),'DTEND;VALUE=DATE:'+plus(r.due,1).replaceAll('-',''),'SUMMARY:Check refund status','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
export function seed(day:string):Refund[]{
 return ['Metro Mart','Skyline Rail','Bean & Co.','City Pharmacy','Studio Supply'].map((name,i)=>{
 const amount=[249900,125000,48000,92000,159900][i]
 const date=plus(day,[-7,-2,-1,-6,-10][i])
 const credit=[0,0,0,30000,159900][i]
 const log:Entry[]=i===0?[{id:'contact',action:'Complaint filed',note:'App support · Ticket MX-172. Check again after the weekend.',day:plus(day,-3),credit:0}]:[]
 if(credit)log.push({id:'credited',day:plus(day,-1),action:'Credit recorded',credit,note:'Verified on statement'})
 return {id:'sample-'+i,name,type:[1,3,0,2,3][i],date,amount,ref:['8342','9102','5917','6504','0830'][i],due:plus(day,[-2,4,0,2,-3][i]),log}
 })
}
