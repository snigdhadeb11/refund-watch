# Refund Watch | Product requirements

**Owner** Snigdha Deb · **Release** 1.0 · **Scope** Personal tracker for INR payments in India

## Decision

Prioritize the accuracy of the remaining balance and the next follow-up over automatic transaction ingestion. A pending refund, a support ticket and a credit are different events. Confusing them could make someone stop checking too soon.

## User hypothesis

A shopper sees a debit after an unsuccessful payment, contacts support and receives a date. Later, they cannot remember which reference belongs to which payment or how much remains due. This is a problem hypothesis. No research participants are represented by the examples.

**Primary job:** When I return to a payment after several days, show me what is outstanding, whom I contacted and what I should check next.

**Excluded:** Payment execution, disputes submitted on a user's behalf, recovery guarantees, fraud investigation, automated access to accounts or SMS, multi-currency conversion and legal eligibility determinations.

## Journey

1. Identify the payment with an alias, transaction date, original amount and optional four-character suffix.
2. Select the scenario. Use a suggested or manually chosen check date.
3. Log each contact with channel, date, ticket alias and short notes. Update the next date when needed.
4. Check the statement independently. Record each confirmed credit once.
5. When balance reaches zero the case closes. Correct a mistaken credit by deleting the event after confirmation.

## Release criteria

| Priority | Need | Observable behavior |
|---|---|---|
| P0 | Balance integrity | Reject nonpositive, excess and sub-paise credits. Support replies never change money. |
| P0 | Calendar accuracy | Use calendar dates, including weekends. Never apply automatic deadlines to returns or unspecified failures. |
| P0 | Separate examples | Demo rows never appear in personal totals. New refunds enter the personal workspace even from Demo. |
| P0 | Follow-up | Flag a nonzero balance on or after its check date. Flagged partial cases retain the amount left. |
| P0 | User control | Edit payment data, remove entries or delete a case. Reject edits before existing history or below total credits. |
| P1 | Assistance | Search alias, suffix, ticket or notes. Prepare an editable draft, generic calendar file and printable case. |
| P1 | Concurrent edits | Warn before overwriting a more recent workspace revision. |
| Later | Recovery | Evaluate device migration and protected backup before collecting more information. |

## Date rules and official sources

The [RBI failed-transaction framework, Annex section 4](https://www.rbi.org.in/commonman/Upload/English/Notification/PDFs/NT6720092019.pdf) is the basis for suggestions on eligible domestic UPI debits. T is the calendar date of the transaction.

| Scenario | Initial follow-up |
|---|---|
| Transfer where recipient was not credited and credit cannot be effected | T + 1 calendar day |
| Merchant payment where the merchant did not receive confirmation | T + 5 calendar days |
| Ordinary merchant cancellation or return, other or uncertain failure | User supplies a date |

The suggestion is editable. A follow-up flag is a reminder, not a finding of delay or an instruction to postpone reporting. Unauthorized transfers require immediate bank contact. Review the official framework before changing these rules.

## Alternatives considered

- [NPCI UPI Help](https://www.npci.org.in/uploads/UPI_Help_Brand_Guidelines_86c8c28922.pdf) describes transaction-specific complaint flows in participating apps. Refund Watch complements those channels by organizing the user's own record across cases. It cannot reproduce the bank's authoritative status.
- A spreadsheet offers flexible data entry but requires someone to define formulas and maintain the status manually.
- A calendar handles reminders but has no connection between a support interaction and a monetary credit. Export only a generic event to limit disclosure.
- Automatic inbox parsing could reduce typing. It adds permissions and the risk of mistaking a promise for a credit, so it is deferred.

## Risks and rollout

Use fictional data for the public demo. Do not market the prototype as a secure banking service. The unencrypted browser database is available to scripts on this site's origin. Before a wider real-data rollout, isolate the origin, review storage and recovery, validate accessibility on assistive technology, and have the payment guidance reviewed. Pilot the workflow with the [evaluation kit](RESEARCH.md) before making impact claims.
