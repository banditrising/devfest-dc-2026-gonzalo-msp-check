# Gonzalo MSP Check flow

Live: https://stack-check.lovable.app

Leaseweb. Gonzalo Pelaez, dedicated AM. MSP Summit Orlando, booth 801, Sep 28-30.

Not Bandit Rising. No login. No PDF library. No fake customer name. No em dashes or en dashes in UI copy.

## HARD LOCK. Why the iPad exists

The iPad is there to GIVE VALUE and BOOK AN APPOINTMENT. Shortening the quiz is only so they reach the lesson and the Book tap. It is not a thinner form.

Do NOT strip the last screen to make the walk shorter. Last screen MUST still teach, then close.

Do not add questions back. Do not add a pitch, a coupon, or a 50% hero. Same dollars. Same app.

## HARD LOCK. Sales culture

Do not lead with savings, 50% off, or $2,031 on the hero or first screen. Leading with discount makes Leaseweb look cheap. The booth has to feel like a dev diagnosed their stack.

The only 50% on the booth card is Gonzalo's TCO one-pager: AWS $4,086 vs Leaseweb $2,055, save $2,031 (about 50%). Do not stack Savings Plans. Do not invent 40-80% logos. Do not invent a new TCO.

## Booth path `/`

1. Hero. Where is the bill leaking. Zero 50%. Zero $2,031. No file input. No KB bullet list.
2. Location. 5 chips: AWS / Azure / GCP / colo or dedicated / mix. Title: Where does most of it live right now? Mix maps to hybrid logic. Keep the one-line helpers. Those helpers are the value during the 60 seconds.
3. Pain. 5 chips: The cloud bill / Egress / outbound traffic / VMware licensing / GPU availability or cost / Backup / DR. Title: What's hurting you this quarter? Keep the one-line helpers.
4. Smart branch ONLY when it earns it:
   - Egress: When egress spikes, what happens to that cost?
   - VMware: What's the VMware question on your desk?
   - GPU: Where does GPU demand show up for you?
   - Else: last screen. No workload-count question. No predict-cost. No 12-month. Role defaults to MSP.
5. Last screen, in this order. Do not delete any of these to shorten the walk:
   - Diagnosis they can feel, from where it lives + what hurts + the one smart branch (if they answered it)
   - The leak / Why it hurts / A cleaner month
   - Sample TCO receipt. Visible line: Sample quote. Leaseweb Public Cloud vs AWS, monthly. Not five dedicated servers. Not your bill. Dollars: AWS $4,086 vs Leaseweb $2,055.
   - Open hybrid map and Open cost comparison, full viewport, Back
   - Where it belongs (placement knife)
   - Snapshot: Lives on, Hurting, Detail if they took the branch
   - Book 15 min as the only close. Two taps: bill band + Booth 801 vs After the show. Then Outlook. Zero text fields. Prefer your phone still goes to /card.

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
- Traffic leak: Dedicated is IN+OUT. Public Cloud is egress only plus a 1 TB pool. Interconnect between their servers does not count toward bandwidth. Not a how-to.

## Proof data

`data/proof-cases.json` and `lovable-src/src/data/proof-cases.ts`.

Add another TCO case as another object. Do not rewrite the flow.

Internal id can stay `five-server-stack`. That is not user-visible. Do not print five dedicated servers on the receipt.

## How done looks

- First screen has zero 50% and zero $2,031.
- Walk is location, pain, optional smart branch. Not a two-question survey that dumps them on a blank close.
- Last screen has a diagnosis they can feel, the leak, the sample TCO, the two Open sheets, then Book 15 min.
- Booth path has no file input.
- `/card` is the phone takeaway. Four thumbs. Prefer your phone goes here.
- `/your-bill` accepts a bill, emails Gonzalo, shows first-pass categories and NEED MANUAL QUOTE flags.

Email to Gonzalo is on when `RESEND_API_KEY` is set in Lovable Cloud secrets. The private `bill-uploads` bucket and `bill_submissions` row still land without it.
