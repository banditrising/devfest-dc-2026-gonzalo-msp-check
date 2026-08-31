# Gonzalo MSP Check

Live app: https://stack-check.lovable.app

MSP Summit Orlando. Booth 801. Sep 28-30.

60-second stack check for booth MSPs. A dev reads the bill. Then a receipt. Then Book 15 min.

Gonzalo Pelaez. Dedicated AM, Leaseweb. Not Bandit Rising.

## Hard lock

The first screen does not say 50%, $2,031, or save money. Every colo booth yells discount. This one diagnoses the stack.

## Paths

- `/` booth knife. No file upload. Last screen is diagnosis, then the 5-server receipt ($4,086 vs $2,055), then Book 15 min.
- `/your-bill` after-show email. Private bill drop. First pass plus NEED MANUAL QUOTE. Gonzalo sends the real quote.

Proof lives in `data/proof-cases.json` so another TCO can be added later without rewriting the walk.

See `docs/booth-flow.md`.

## Verified on live

- First screen: no 50%, no $2,031, no file input. Short diagnosis. Not a KB brochure.
- Last screen: leak, then AWS $4,086 vs Leaseweb $2,055, then placement, then Book 15 min. One muted resell line.
- `/your-bill`: file drop, first pass categories, NEED MANUAL QUOTE, same muted resell line. No fake save headline.

Email to g.pelaez@us.leaseweb.com needs `RESEND_API_KEY` in the Lovable project secrets. Private storage already works without it.
