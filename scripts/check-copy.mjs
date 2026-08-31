import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "lovable-src");
const dash = /[\u2014\u2013]/;
const files = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx|json|md)$/.test(name)) files.push(p);
  }
}

walk(root);
walk(join(process.cwd(), "data"));
walk(join(process.cwd(), "docs"));

let failed = false;
for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (dash.test(text)) {
    console.error(`em/en dash in ${file}`);
    failed = true;
  }
}

const booth = readFileSync(join(root, "src/routes/index.tsx"), "utf8");
const sheets = readFileSync(join(root, "src/components/SheetViewer.tsx"), "utf8");
if (!sheets.includes("Open hybrid map") || !sheets.includes("Open cost comparison")) {
  console.error("booth last screen missing Open hybrid map / Open cost comparison");
  failed = true;
}
if (!booth.includes("OpenSheetButton") || !booth.includes('id="hybrid"') || !booth.includes('id="tco"')) {
  console.error("last screen does not mount the two Open sheet buttons");
  failed = true;
}
if (!booth.includes("MSP Orlando")) {
  console.error("booth must brand MSP Orlando");
  failed = true;
}

const logic = readFileSync(join(root, "src/lib/stack-check.ts"), "utf8");
if (logic.includes("What do you actually run?")) {
  console.error("walk still asks What do you actually run");
  failed = true;
}
if (logic.includes("Which cost is the hardest to predict?")) {
  console.error("walk still has a predict-cost screen");
  failed = true;
}
if (logic.includes("If the next 12 months go the way you want")) {
  console.error("walk still has a 12-month screen");
  failed = true;
}
if (logic.includes("How many workloads are you juggling?")) {
  console.error("walk still has a workload-count screen");
  failed = true;
}
if (!logic.includes("colo or dedicated") || !logic.includes('"mix"')) {
  console.error("location chips must be AWS Azure GCP colo or dedicated mix");
  failed = true;
}
for (const helper of [
  "Always-on on AWS is the quiet leak",
  "Stopped Public Cloud instances still bill until you delete them",
  "If you cannot split training from inference",
]) {
  if (!logic.includes(helper)) {
    console.error(`missing chip helper: ${helper}`);
    failed = true;
  }
}
if (!logic.includes("shouldAskBranch") || !logic.includes("fillDerivedAnswers")) {
  console.error("walk must derive leftover fields and skip the unearned branch");
  failed = true;
}
if (!booth.includes("The leak") || !booth.includes("ProofStrip") || !booth.includes("Book 15 min")) {
  console.error("last screen was stripped. It must still teach then Book");
  failed = true;
}
if (!booth.includes("Why it hurts") || !booth.includes("A cleaner month")) {
  console.error("last screen missing Why it hurts / A cleaner month");
  failed = true;
}
if (!booth.includes("Prefer your phone?")) {
  console.error("last screen must keep Prefer your phone to /card");
  failed = true;
}
if (!logic.includes("You run most of it on") || !logic.includes("is eating the margin")) {
  console.error("diagnosis must use location + pain so a stranger can feel it");
  failed = true;
}
if (!logic.includes("You said ${a.branchAnswer.toLowerCase()}")) {
  console.error("diagnosis must use the one smart branch when they answered it");
  failed = true;
}
if (booth.includes("Six questions")) {
  console.error("copy still calls the walk six questions");
  failed = true;
}
const rootHead = readFileSync(join(root, "src/routes/__root.tsx"), "utf8");
if (rootHead.includes("Six questions")) {
  console.error("root meta still calls the walk six questions");
  failed = true;
}
const flow = readFileSync(join(process.cwd(), "docs/booth-flow.md"), "utf8");
if (!flow.includes("Do NOT strip the last screen") || !flow.includes("GIVE VALUE and BOOK AN APPOINTMENT")) {
  console.error("booth-flow lost the last-screen teach-then-book lock");
  failed = true;
}

const hero = booth;
const heroFn = hero.slice(hero.indexOf("function Hero"), hero.indexOf("function QuestionScreen"));
for (const bad of [
  "50%",
  "$2,031",
  "$2031",
  "save up to",
  "Save $",
  "IN+OUT",
  "1 TB",
  "1TB",
  "interconnect",
  "stopped",
  "Reference",
  "Savings",
  "Gonzalo MSP Check",
]) {
  if (heroFn.includes(bad)) {
    console.error(`hero leads with ${bad}`);
    failed = true;
  }
}

if (booth.includes('type="file"') || booth.includes("type='file'")) {
  console.error("booth path has a file input");
  failed = true;
}
if (booth.includes("on the list")) {
  console.error("Book 15 min still claims they are on the list");
  failed = true;
}
if (!booth.includes("OUTLOOK_BOOK_URL")) {
  console.error("Book 15 min must open the Outlook Book with me URL");
  failed = true;
}
const bookFn = booth.slice(booth.indexOf("function BookForm"), booth.indexOf("function FieldGroup"));
if (/<(input|textarea)\b/i.test(bookFn)) {
  console.error("Book 15 min still has a text field");
  failed = true;
}
for (const need of [
  "You are booking Gonzalo Pelaez, dedicated AM",
  "Prefer your phone?",
  'to="/card"',
]) {
  if (!bookFn.includes(need)) {
    console.error(`Book 15 min missing ${need}`);
    failed = true;
  }
}

const urls = readFileSync(join(root, "src/lib/stack-check.ts"), "utf8");
if (!urls.includes("https://www.linkedin.com/in/gonzalorpelaez")) {
  console.error("missing Gonzalo LinkedIn profile URL");
  failed = true;
}
if (!urls.includes("g.pelaez@us.leaseweb.com")) {
  console.error("missing Gonzalo email");
  failed = true;
}
if (!urls.includes("outlook.office.com/bookwithme/user/135b74f1610142e2bce41aae8434c21a@us.leaseweb.com")) {
  console.error("missing exact Outlook Book with me URL");
  failed = true;
}

const card = readFileSync(join(root, "src/routes/card.tsx"), "utf8");
for (const need of [
  "Connect on LinkedIn",
  "Email Gonzalo",
  "Book 15 min",
  "Run the 60-second stack check",
  "GONZALO_LINKEDIN",
  "GONZALO_EMAIL",
  "OUTLOOK_BOOK_URL",
]) {
  if (!card.includes(need)) {
    console.error(`card missing ${need}`);
    failed = true;
  }
}

const uiFiles = [
  join(root, "src/routes/index.tsx"),
  join(root, "src/routes/your-bill.tsx"),
];
for (const file of uiFiles) {
  const text = readFileSync(file, "utf8");
  for (const bad of ["Savings Plan", "40-80", "10% off", "40%", "80%"]) {
    if (text.includes(bad)) {
      console.error(`${file} stacks extra save copy: ${bad}`);
      failed = true;
    }
  }
}
const proof = JSON.parse(readFileSync(join(process.cwd(), "data/proof-cases.json"), "utf8"));
const c = proof.cases[0];
const base = c.baseline.lines.reduce((s, l) => s + l.monthlyUsd, 0);
const alt = c.alternative.lines.reduce((s, l) => s + l.monthlyUsd, 0);
if (base !== 4086) {
  console.error(`AWS lines sum ${base}, expected 4086`);
  failed = true;
}
if (alt !== 2055) {
  console.error(`Leaseweb lines sum ${alt}, expected 2055`);
  failed = true;
}
if (c.savingsMonthlyUsd !== 2031) {
  console.error(`savings ${c.savingsMonthlyUsd}, expected 2031`);
  failed = true;
}
if (c.customerName !== null) {
  console.error("customerName must be null");
  failed = true;
}
if (
  c.weRanThis !==
  "Sample quote. Leaseweb Public Cloud vs AWS, monthly. Not five dedicated servers. Not your bill."
) {
  console.error(`weRanThis is ${JSON.stringify(c.weRanThis)}`);
  failed = true;
}
if (
  c.receiptLine !==
  "This is what the math looked like on that stack. The 15 minutes is to run it on yours."
) {
  console.error(`receiptLine drifted: ${JSON.stringify(c.receiptLine)}`);
  failed = true;
}
const proofTs = readFileSync(join(root, "src/data/proof-cases.ts"), "utf8");
if (/5-server stack|5 server stack/i.test(c.weRanThis) || /5-server stack|5 server stack/i.test(proofTs.split("receiptLine")[0])) {
  console.error("receipt still sounds like a 5-server / 5 dedi package");
  failed = true;
}

if (failed) process.exit(1);
console.log("copy and proof checks passed");
