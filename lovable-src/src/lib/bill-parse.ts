import {
  FIVE_SERVER_STACK,
  getProofCase,
  type ProofCategory,
} from "@/data/proof-cases";

export type ProviderGuess = "AWS" | "Azure" | "GCP" | "unknown";

export type MapStatus = "mapped" | "NEED MANUAL QUOTE";

export interface ParsedLine {
  raw: string;
  amountUsd: number | null;
  category: ProofCategory | "other";
  status: MapStatus;
  leasewebSku?: string;
  note?: string;
}

export interface CategoryTotal {
  category: ProofCategory | "other";
  amountUsd: number;
}

export interface BillParse {
  provider: ProviderGuess;
  monthlyTotalUsd: number | null;
  categories: CategoryTotal[];
  lines: ParsedLine[];
  looksLikeSampleStack: boolean;
  confidence: "low" | "medium" | "high";
  manualQuoteCount: number;
}

const AWS_HINTS = [
  "aws",
  "amazon web services",
  "ec2",
  "cloudfront",
  "rds",
  "s3",
  "amazon",
  "us-east",
  "us-west",
];
const AZURE_HINTS = ["azure", "microsoft azure", "cosmos", "blob storage"];
const GCP_HINTS = ["gcp", "google cloud", "bigquery", "compute engine", "cloud storage"];

const CATEGORY_HINTS: { category: ProofCategory; hints: string[] }[] = [
  {
    category: "cdn",
    hints: ["cloudfront", "cloud front", "cdn", "akamai", "fastly", "multi-cdn"],
  },
  {
    category: "egress",
    hints: [
      "egress",
      "data transfer",
      "data-transfer",
      "outbound",
      "bandwidth",
      "dt-out",
    ],
  },
  {
    category: "support",
    hints: ["business support", "enterprise support", "developer support", "support plan"],
  },
  {
    category: "gpu",
    hints: ["gpu", "p4d", "p5", "g5.", "g6.", "a100", "h100", "inference", "sagemaker"],
  },
  {
    category: "database",
    hints: ["rds", "aurora", "dynamodb", "database", "sql server", "postgres"],
  },
  {
    category: "storage",
    hints: ["s3", "ebs", "snapshot", "glacier", "storage", "acronis", "backup"],
  },
  {
    category: "compute",
    hints: [
      "ec2",
      "instance",
      "compute",
      "m6g",
      "m6a",
      "m5.",
      "c6a",
      "c5.",
      "r6g",
      "r6a",
      "r5.",
      "vm",
    ],
  },
];

/** Only map KNOWN AWS-ish families from Gonzalo's TCO one-pager. */
const SKU_MAP: { test: RegExp; sku: string; category: ProofCategory }[] = [
  { test: /\bm6a\.2xlarge\b/i, sku: "LSW.M6A.2XLARGE", category: "compute" },
  { test: /\bm6g\.2xlarge\b/i, sku: "LSW.M6A.2XLARGE", category: "compute" },
  { test: /\bc6a\.2xlarge\b/i, sku: "LSW.C6A.2XLARGE", category: "compute" },
  { test: /\br5\.xlarge\b/i, sku: "LSW.R5.XLARGE", category: "compute" },
  { test: /\br6a\.2xlarge\b/i, sku: "LSW.R6A.2XLARGE", category: "compute" },
  { test: /\br6g\.2xlarge\b/i, sku: "LSW.R6A.2XLARGE", category: "compute" },
  { test: /\bm5\.xlarge\b/i, sku: "LSW.M5.XLARGE", category: "compute" },
  { test: /\brds\b|\baurora\b/i, sku: "LSW.M5.XLARGE", category: "database" },
  { test: /\bcloudfront\b/i, sku: "Multi-CDN", category: "cdn" },
  { test: /\begress\b|\bdata transfer\b/i, sku: "Leaseweb egress", category: "egress" },
  {
    test: /\bbusiness support\b|\benterprise support\b/i,
    sku: "included",
    category: "support",
  },
];

const MONEY = /\$?\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})|[0-9]+(?:\.[0-9]{1,2})?)/g;

function normalize(text: string): string {
  return text.replace(/\u2014|\u2013/g, " ").toLowerCase();
}

export function guessProvider(text: string): ProviderGuess {
  const n = normalize(text);
  const score = (hints: string[]) => hints.filter((h) => n.includes(h)).length;
  const aws = score(AWS_HINTS);
  const azure = score(AZURE_HINTS);
  const gcp = score(GCP_HINTS);
  if (aws >= azure && aws >= gcp && aws > 0) return "AWS";
  if (azure > aws && azure >= gcp) return "Azure";
  if (gcp > aws && gcp > azure) return "GCP";
  return "unknown";
}

export function categorizeLine(text: string): ProofCategory | "other" {
  const n = normalize(text);
  for (const { category, hints } of CATEGORY_HINTS) {
    if (hints.some((h) => n.includes(h))) return category;
  }
  return "other";
}

export function mapKnownSku(text: string): { sku: string; category: ProofCategory } | null {
  for (const row of SKU_MAP) {
    if (row.test.test(text)) return { sku: row.sku, category: row.category };
  }
  return null;
}

function parseAmounts(text: string): number[] {
  const out: number[] = [];
  const re = new RegExp(MONEY);
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const n = Number(m[1]!.replace(/,/g, ""));
    if (!Number.isFinite(n)) continue;
    if (n <= 0 || n > 5_000_000) continue;
    out.push(n);
  }
  return out;
}

function splitLines(text: string): string[] {
  return text
    .split(/\r?\n|;|\t/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2);
}

export function looksLikeFiveServerStack(text: string, monthly: number | null): boolean {
  const n = normalize(text);
  const proof = getProofCase();
  const nearTotal =
    monthly != null && Math.abs(monthly - proof.baseline.monthlyUsd) / proof.baseline.monthlyUsd < 0.08;
  const hits = [
    n.includes("cloudfront") && (n.includes("1,300") || n.includes("1300")),
    n.includes("business support") && (n.includes("385") || n.includes("384")),
    (n.includes("egress") || n.includes("data transfer")) &&
      (n.includes("337") || n.includes("336")),
    n.includes("m6g") || n.includes("m6a"),
    n.includes("rds"),
  ].filter(Boolean).length;
  return nearTotal || hits >= 3;
}

export function parseBillText(text: string): BillParse {
  const provider = guessProvider(text);
  const rawLines = splitLines(text);
  const lines: ParsedLine[] = [];

  for (const raw of rawLines) {
    const amounts = parseAmounts(raw);
    if (amounts.length === 0 && raw.length < 8) continue;
    const mapped = mapKnownSku(raw);
    const category = mapped?.category ?? categorizeLine(raw);
    const amountUsd = amounts.length ? amounts[amounts.length - 1]! : null;
    const knownAws = provider === "AWS" && mapped;
    if (!amountUsd && !mapped && category === "other") continue;
    lines.push({
      raw: raw.slice(0, 180),
      amountUsd,
      category,
      status: knownAws ? "mapped" : "NEED MANUAL QUOTE",
      leasewebSku: knownAws ? mapped.sku : undefined,
      note: knownAws
        ? `Maps to ${mapped.sku} when the shape matches the TCO one-pager.`
        : "NEED MANUAL QUOTE. Do not invent a Leaseweb number from this line.",
    });
  }

  const categoryMap = new Map<ProofCategory | "other", number>();
  for (const line of lines) {
    if (line.amountUsd == null) continue;
    categoryMap.set(line.category, (categoryMap.get(line.category) ?? 0) + line.amountUsd);
  }
  const categories = [...categoryMap.entries()]
    .map(([category, amountUsd]) => ({ category, amountUsd }))
    .sort((a, b) => b.amountUsd - a.amountUsd);

  const money = parseAmounts(text);
  let monthlyTotalUsd: number | null = null;
  const totalHint = text.match(
    /(?:total|amount due|monthly|invoice total)[^\d$]{0,20}\$?\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?)/i,
  );
  if (totalHint) {
    monthlyTotalUsd = Number(totalHint[1]!.replace(/,/g, ""));
  } else if (money.length) {
    const biggest = Math.max(...money);
    const sum = lines.reduce((s, l) => s + (l.amountUsd ?? 0), 0);
    monthlyTotalUsd = Math.abs(sum - biggest) / Math.max(biggest, 1) < 0.15 ? biggest : sum || biggest;
  }

  const sample = looksLikeFiveServerStack(text, monthlyTotalUsd);
  const mappedCount = lines.filter((l) => l.status === "mapped").length;
  const manualQuoteCount = lines.filter((l) => l.status === "NEED MANUAL QUOTE").length;

  let confidence: BillParse["confidence"] = "low";
  if (sample) confidence = "high";
  else if (provider !== "unknown" && mappedCount >= 2 && monthlyTotalUsd) confidence = "medium";

  return {
    provider,
    monthlyTotalUsd,
    categories,
    lines: lines.slice(0, 40),
    looksLikeSampleStack: sample,
    confidence,
    manualQuoteCount,
  };
}

export function emptyParse(): BillParse {
  return {
    provider: "unknown",
    monthlyTotalUsd: null,
    categories: [],
    lines: [],
    looksLikeSampleStack: false,
    confidence: "low",
    manualQuoteCount: 0,
  };
}

export const SAMPLE_STACK_NOTICE =
  "This bill looks like the 5-server stack we already ran. AWS $4,086 vs Leaseweb $2,055 is that stack, not a quote on yours.";

export function formatParseEmail(parse: BillParse, meta: { name: string; company: string; email: string; filename: string }): string {
  const proof = FIVE_SERVER_STACK;
  const cats = parse.categories
    .map((c) => `${c.category}: $${Math.round(c.amountUsd).toLocaleString("en-US")}`)
    .join("\n");
  const flags = parse.lines
    .filter((l) => l.status === "NEED MANUAL QUOTE")
    .slice(0, 15)
    .map((l) => `- ${l.raw}`)
    .join("\n");
  const mapped = parse.lines
    .filter((l) => l.status === "mapped")
    .map((l) => `- ${l.raw} -> ${l.leasewebSku}`)
    .join("\n");

  return [
    `Bill first pass. Not a binding quote.`,
    `From: ${meta.name} / ${meta.company} / ${meta.email}`,
    `File: ${meta.filename}`,
    `Provider guess: ${parse.provider}`,
    `Monthly total guess: ${parse.monthlyTotalUsd ?? "unknown"}`,
    `Confidence: ${parse.confidence}`,
    `Looks like sample stack: ${parse.looksLikeSampleStack ? "yes (that stack, not theirs)" : "no"}`,
    ``,
    `Categories`,
    cats || "(none parsed)",
    ``,
    `Mapped to TCO SKUs`,
    mapped || "(none)",
    ``,
    `NEED MANUAL QUOTE`,
    flags || "(none flagged)",
    ``,
    parse.looksLikeSampleStack
      ? `Comparable only: ${proof.baseline.vendor} $${proof.baseline.monthlyUsd} vs ${proof.alternative.vendor} $${proof.alternative.monthlyUsd}.`
      : `Do not invent a Leaseweb total from this bill.`,
  ].join("\n");
}
