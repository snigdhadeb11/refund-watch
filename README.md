# Refund Watch

[Live application](https://snigdhadeb11.github.io/refund-watch/) · [Case study](https://snigdhadeb11.github.io/product-portfolio/refund-watch.html) · [Product requirements](PRODUCT.md) · [Evaluation kit](RESEARCH.md)

A manual INR refund ledger for a familiar question: **My payment failed and the money left my account. What do I check next?** It keeps follow-up dates, transaction suffixes, support contacts and multiple credits together. It cannot verify a bank balance or file a complaint.

## Try the demo in 90 seconds

1. Open Demo → City Pharmacy. Check ₹920 paid, ₹300 credited and ₹620 left.
2. Log a support reply and move the follow-up date. The ₹620 balance must stay unchanged.
3. Record a ₹200 credit. The outstanding amount becomes ₹420. Check the complaint draft.
4. Record the remaining ₹420. Verify closure, then remove the last credit to reproduce a correction.
5. Refresh to restore samples. New cases created with Track refund always go to My refunds.

## Technology

React, TypeScript, Vite, IndexedDB via idb and Lucide icons. Amounts are integer paise. Calendar calculations use India dates with UTC day arithmetic. Status is derived from credits and the follow-up date. IndexedDB transactions compare workspace revisions before writing so stale tabs cannot silently overwrite another edit.

## Run and verify

Use Node 24. Run `npm ci --legacy-peer-deps`, `npm test`, `npm run build` and `npm run dev`. The build type-checks and bundles the application into docs. GitHub Pages serves main /docs. Include regenerated docs with changes. See THIRD_PARTY.txt for notices.

## Privacy and limits

- No analytics, bank connection or remote application database. Browser storage is unencrypted and shares an origin with other projects on this GitHub Pages host. Use fictitious aliases and reference suffixes. Do not store secrets, financial account numbers or personally identifying notes.
- Clearing site data removes personal records. Demo edits reset on reload. The calendar file requires manual import. Changes do not automatically update imported events.
- PDFs, printed records and copied text leave the app at your direction. Review them before sharing.
- If a debit is unauthorized, contact the bank immediately. Do not wait for a reminder. Follow-up dates are planning aids and do not guarantee a refund.
- Never attach real financial records to GitHub issues. Reproduce problems with the fictional demo.

Independent portfolio project by Snigdha Deb, developed with AI assistance.
