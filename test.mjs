import test from 'node:test'
import assert from 'node:assert/strict'
import {today,plus,suggest,seed,paise,paid,left,status,add,letter,calendar} from './src/model.ts'
const day='2025-04-01',item=seed(day)[1]
const entry={id:'1',credit:20000,note:'Test',day,action:'Credit recorded'}
test('India date crosses midnight',()=>assert.equal(today(new Date('2025-03-31T19:00:00Z')),day))
test('transfer adds one calendar day over weekend',()=>assert.equal(suggest('2025-04-05',0),'2025-04-06'))
test('merchant non-confirmation crosses leap day',()=>assert.equal(suggest('2024-02-26',1),'2024-03-02'))
test('ordinary returns and other issues require manual dates',()=>assert.deepEqual([2,3].map(i=>suggest(day,i)),['','']))
test('year boundary',()=>assert.equal(plus('2025-12-31',1),'2026-01-01'))
test('integer paise conversions',()=>assert.deepEqual(['32.50','0.01','42','-1','1.101','8e4'].map(paise),[3250,1,4200,0,0,0]))
test('support activity leaves balance unchanged',()=>assert.equal(left(add(item,{...entry,credit:0})),item.amount))
test('partial credit stays open',()=>assert.equal(status(add(item,entry),day),'Partial'))
test('partial credit becomes actionable on check date',()=>assert.equal(status(add(item,entry),item.due),'Follow up'))
test('two installments settle exactly',()=>{const part=add(item,entry);const full=add(part,{...entry,id:'2',credit:left(part)});assert.equal(paid(full),item.amount);assert.equal(status(full,item.due),'Refunded')})
test('reject excess, negative and fractional paise',()=>{for(const credit of [item.amount+1,-1,.1])assert.throws(()=>add(item,{...entry,credit}))})
test('reject events before debit',()=>assert.throws(()=>add(item,{...entry,day:'2024-01-01'})))
test('calendar excludes names, notes, reference and amount',()=>{const value=calendar(item);for(const v of [item.name,item.ref,'₹'])assert(!value.includes(v));assert(value.includes('DTSTART;VALUE=DATE:20250405'))})
test('draft reflects partial credit without complaint notes',()=>{const draft=letter(add(item,entry));assert(draft.includes('₹1,050'));assert(!draft.includes(entry.note))})
