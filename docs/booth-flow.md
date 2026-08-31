# Gonzalo MSP Check flow

Live: https://stack-check.lovable.app

Leaseweb. Gonzalo Pelaez, dedicated AM. MSP Summit Orlando, booth 801, Sep 28-30.

Not Bandit Rising. No login. No PDF library. No fake customer name. No em dashes or en dashes in UI copy.

## HARD LOCK

Do not lead with savings, 50% off, or $2,031 on the hero or first screen. Leading with discount makes Leaseweb look cheap. The booth has to feel like a dev diagnosed their stack.

## Booth path `/`

1. Hero. Pressure-test the stack. Short diagnosis. Zero 50%. Zero $2,031. No file input. No KB bullet list. Stopped instances, traffic units, and resell stay off the first screen.
2. Six questions. Same walk. Not a brochure.
3. Last screen, in this order:
   - Diagnosis (custom leak from their answers)
   - Receipt, not headline: we ran a 5-server stack. AWS $4,086 vs Leaseweb $2,055. Save $2,031 (about 50%). Optional expand for CloudFront vs Multi-CDN, support, egress. Copy: this is what the math looked like on that stack. The appointment is to run it on yours.
   - Placement knife under the dollars (not a slide dump): always-on / predictable left (colo, dedicated, low compute cost). Peak / flexible on Leaseweb Public Cloud. Private Cloud (VMware, Pinnacle / VCSP) when they need dedicated private. Hyperscalers stay for what actually needs them, via Cloud Connect on the global private network. The leak is parking always-on on the high-cost right side of that arrow.
   - Book 15 min. Fields: host, bill band, workload, when (booth 801 or after the show), name, company, email.
4. After book: if you have last month's invoice, email it after. Point at `/your-bill`. No uploader on this path.

## After-email path `/your-bill`

For the email Gonzalo sends after the booth. Do this on your own time.

- Accept PDF, CSV, XLSX, PNG/JPG.
- Store privately in Supabase bucket `bill-uploads`. Never a public bucket.
- Email the file plus first-pass parse to g.pelaez@us.leaseweb.com.
- Parse what you can: monthly total, provider, category totals.
- Map only known AWS-ish lines to TCO SKUs. Everything else NEED MANUAL QUOTE.
- Do not invent a precise Leaseweb quote from a mystery bill.
- Do not hero a fake save %.
- If the bill looks like the sample stack, you may show $4,086 vs $2,055 labeled as that stack, not theirs.
- CTA: Gonzalo will send the quote.

## Quiet KB locks (not a brochure)

- Resell: one muted line. Invoice Reference field is their customer's name. One invoice per sales entity.
- Stopped Public Cloud instances still bill until deleted. That is a leak line.
- The only 50% on the booth card is the TCO one-pager (AWS $4,086 vs Leaseweb $2,055). Do not stack Savings Plans or invent 40-80% logos.
- Traffic leak: Dedicated is IN+OUT. Public Cloud is egress only plus a 1 TB pool. Interconnect between their servers does not count toward bandwidth. Not a how-to.

## Proof data

`data/proof-cases.json` and `lovable-src/src/data/proof-cases.ts`.

Add another TCO case as another object. Do not rewrite the flow.

Why Leaseweb "save up to 50%" matches this TCO, not a slogan.

## How done looks

- First screen has zero 50% and zero $2,031.
- Last screen has diagnosis, then proof, then Book 15 min.
- Booth path has no file input.
- `/your-bill` accepts a bill, emails Gonzalo, shows first-pass categories and NEED MANUAL QUOTE flags.

Email to Gonzalo is on when `RESEND_API_KEY` is set in Lovable Cloud secrets. The private `bill-uploads` bucket and `bill_submissions` row still land without it.
