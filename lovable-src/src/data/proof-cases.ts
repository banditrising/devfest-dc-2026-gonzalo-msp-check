export type MoneyUsd = number;

export type ProofCategory =
  | "compute"
  | "storage"
  | "egress"
  | "cdn"
  | "support"
  | "gpu"
  | "database";

export interface ProofLine {
  id: string;
  label: string;
  monthlyUsd: MoneyUsd;
  parts?: MoneyUsd[];
  category: ProofCategory;
  sku?: string;
}

export interface ProofSide {
  vendor: string;
  monthlyUsd: MoneyUsd;
  lines: ProofLine[];
}

export interface ProofLeak {
  id: string;
  line: string;
}

export interface ProofCase {
  id: string;
  customerName: null;
  weRanThis: string;
  receiptLine: string;
  baseline: ProofSide;
  alternative: ProofSide;
  savingsMonthlyUsd: MoneyUsd;
  savingsApproxPct: number;
  biggestLeaks: ProofLeak[];
}

export const FIVE_SERVER_STACK: ProofCase = {
  id: "five-server-stack",
  customerName: null,
  weRanThis: "Sample quote. Leaseweb Public Cloud vs AWS, monthly. Not five dedicated servers. Not your bill.",
  receiptLine:
    "This is what the math looked like on that stack. The 15 minutes is to run it on yours.",
  baseline: {
    vendor: "AWS",
    monthlyUsd: 4086,
    lines: [
      {
        id: "compute-m6g",
        label: "m6g.2xlarge (admin / ad / datapipe)",
        monthlyUsd: 674,
        category: "compute",
      },
      {
        id: "compute-r6g",
        label: "r6g.2xlarge",
        monthlyUsd: 294,
        category: "compute",
      },
      {
        id: "compute-m5",
        label: "m5.xlarge",
        monthlyUsd: 140,
        category: "compute",
      },
      {
        id: "rds",
        label: "RDS US-East",
        monthlyUsd: 779,
        category: "database",
      },
      {
        id: "s3",
        label: "S3 4.5TB",
        monthlyUsd: 177,
        category: "storage",
      },
      {
        id: "egress",
        label: "3500GB egress",
        monthlyUsd: 337,
        category: "egress",
      },
      {
        id: "cdn",
        label: "CloudFront 15TB + 1TB",
        monthlyUsd: 1300,
        category: "cdn",
      },
      {
        id: "support",
        label: "Business support",
        monthlyUsd: 385,
        category: "support",
      },
    ],
  },
  alternative: {
    vendor: "Leaseweb",
    monthlyUsd: 2055,
    lines: [
      {
        id: "admin",
        label: "Admin LSW.M6A.2XLARGE + 2TB local",
        monthlyUsd: 220,
        parts: [162, 58],
        category: "compute",
        sku: "LSW.M6A.2XLARGE",
      },
      {
        id: "ad",
        label: "Ad LSW.C6A.2XLARGE + 2TB local",
        monthlyUsd: 237,
        parts: [179, 58],
        category: "compute",
        sku: "LSW.C6A.2XLARGE",
      },
      {
        id: "datapipe",
        label: "Datapipe LSW.R5.XLARGE + 2TB central",
        monthlyUsd: 246,
        parts: [90, 156],
        category: "compute",
        sku: "LSW.R5.XLARGE",
      },
      {
        id: "users",
        label: "Users LSW.R6A.2XLARGE + 1TB local",
        monthlyUsd: 228,
        parts: [199, 29],
        category: "compute",
        sku: "LSW.R6A.2XLARGE",
      },
      {
        id: "database",
        label: "Database LSW.M5.XLARGE + 2TB central",
        monthlyUsd: 229,
        parts: [73, 156],
        category: "database",
        sku: "LSW.M5.XLARGE",
      },
      {
        id: "egress",
        label: "3500GB egress",
        monthlyUsd: 6,
        category: "egress",
      },
      {
        id: "cdn",
        label: "Multi-CDN 25TB",
        monthlyUsd: 459,
        category: "cdn",
      },
      {
        id: "backup",
        label: "Acronis 5TB",
        monthlyUsd: 430,
        category: "storage",
      },
    ],
  },
  // Only published 50% on the booth card. Do not stack Savings Plans
  // (1 month 10% off hourly, longer terms add more) on top of this.
  savingsMonthlyUsd: 2031,
  savingsApproxPct: 50,
  biggestLeaks: [
    { id: "cdn", line: "CloudFront $1,300 vs Multi-CDN $459" },
    { id: "support", line: "Business support $385 vs included" },
    { id: "egress", line: "egress $337 vs $6" },
  ],
};

/** Add another TCO PDF here later. Do not rewrite the booth flow. */
export const PROOF_CASES: ProofCase[] = [FIVE_SERVER_STACK];

export const ACTIVE_PROOF_ID = "five-server-stack";

export function getProofCase(id: string = ACTIVE_PROOF_ID): ProofCase {
  return PROOF_CASES.find((c) => c.id === id) ?? FIVE_SERVER_STACK;
}

export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}
