# Usability pilot | Moderator guide and scoring sheet

**Status: planned. No user-study data or performance claims.** Use invented examples only. Ask for consent. Do not request bank screenshots, real references, names or financial histories.

## Questions

- Can a person distinguish a case being investigated from money actually returned?
- Can they resume a case after an interruption and identify the right amount and check date?
- Do users understand that copying a draft or downloading an event does not contact a bank?

## Method

Recruit six adults familiar with digital payments. Three start with a notes app and three with Refund Watch. Swap conditions for a different, matched scenario. Use a clean browser profile, reset between participants and record anonymous task outcomes only. Avoid cues. Let the participant stop at any time.

### Task A

“Your fictional store purchase was ₹920. Support acknowledged your complaint. A ₹300 credit appears on the statement. The merchant says it will check again next Friday. Record the situation, then show what you would do after a second ₹200 credit.”

Expected answer: ₹620 remains after the first credit and ₹420 after the second. The follow-up is next Friday. Neither a reply nor a calendar event is a credit.

### Task B

“An order worth ₹1,200 was cancelled. The store acknowledged your ticket and promised an update next Monday. ₹450 arrived. You then received another ₹250. Prepare a follow-up without sending it.”

Expected answer: ₹750 then ₹500 remaining. No automatic failed-payment timeline. The next check is Monday. Ask where the draft went.

### Recovery task

“Imagine you accidentally recorded the last credit twice. Show how you would correct your record.” If the duplicate exceeds the balance, a rejected entry also counts as safe recovery. Ask what they think happens if they erase browser data.

## Measures

Primary success = cases with both correct remaining balance and correct check date without prompting / cases attempted. Also report false closures, participants who think a draft was sent automatically, recovery errors and median seconds on correct tasks. Record abandonment explicitly. Do not infer improved bank processing time from tracker use.

| Participant alias | Condition | Task | Correct balance | Correct date | False closure | Seconds | Prompt needed | Observation |
|---|---|---|---|---|---|---|---|---|

If anyone mistakes the draft for a filed complaint or closes a case on acknowledgment alone, fix that confusion before adding features. Investigate any loss of records before testing with personal data. Six participants support qualitative iteration, not a population estimate.

## Interview explanation

I separated the case timeline from the credit ledger because support can say “approved” before a bank balance changes. I chose integer paise, local browser storage and manually verified credits to make the calculation inspectable. I would measure whether people accurately resume a case and avoid premature closure.
