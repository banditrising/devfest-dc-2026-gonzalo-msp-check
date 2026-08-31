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

if (failed) process.exit(1);
console.log("copy and proof checks passed");
