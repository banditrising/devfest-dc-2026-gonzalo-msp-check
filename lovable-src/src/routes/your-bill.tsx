import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { formatUsd, getProofCase } from "@/data/proof-cases";
import { RESELL_LINE } from "@/lib/stack-check";
import {
  emptyParse,
  formatParseEmail,
  parseBillText,
  SAMPLE_STACK_NOTICE,
  type BillParse,
} from "@/lib/bill-parse";

export const Route = createFileRoute("/your-bill")({
  head: () => ({
    meta: [
      { title: "Stack Check. Your bill" },
      {
        name: "description",
        content:
          "Drop last month's bill on your own time. First pass only. Gonzalo sends the real quote. MSP Orlando, booth 801.",
      },
    ],
  }),
  component: YourBill,
});

const ACCEPT = ".pdf,.csv,.xlsx,.xls,.png,.jpg,.jpeg";

function YourBill() {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [parse, setParse] = useState<BillParse | null>(null);
  const [rawText, setRawText] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const onFile = async (f: File | null) => {
    setFile(f);
    setSent(false);
    setError("");
    if (!f) {
      setParse(null);
      setRawText("");
      return;
    }
    const isTextish =
      f.type.includes("csv") ||
      f.type.includes("text") ||
      /\.(csv|txt)$/i.test(f.name);
    if (isTextish) {
      const text = await f.text();
      setRawText(text);
      setParse(parseBillText(text));
      return;
    }
    setRawText("");
    setParse({
      ...emptyParse(),
      lines: [
        {
          raw: f.name,
          amountUsd: null,
          category: "other",
          status: "NEED MANUAL QUOTE",
          note: "File is in. Text was not extracted here. Gonzalo reads the original.",
        },
      ],
      manualQuoteCount: 1,
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !name || !company || !email) {
      setError("Need the bill, plus name, company, and email.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const parsed = parse ?? emptyParse();
      const summary = formatParseEmail(parsed, {
        name,
        company,
        email,
        filename: file.name,
      });
      const body = new FormData();
      body.append("file", file);
      body.append("name", name);
      body.append("company", company);
      body.append("email", email);
      body.append("summary", summary);
      body.append("parse", JSON.stringify(parsed));
      const res = await fetch("/api/your-bill", { method: "POST", body });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "upload failed");
      }
      setSent(true);
    } catch {
      setError("Could not send that bill. Try once more, or email g.pelaez@us.leaseweb.com.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-6">
      <p className="font-mono text-xs uppercase tracking-widest text-primary">
        After the booth
      </p>
      <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight">
        Drop last month's bill. On your own time.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        This is a first pass so Gonzalo can send a real quote. Not a binding
        price. We pull monthly total, provider if it is obvious, and category
        totals. Lines we do not know get NEED MANUAL QUOTE. Nobody invents a
        Leaseweb number from a mystery invoice.
      </p>
      <p className="mt-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
        {RESELL_LINE}
      </p>

      <form onSubmit={submit} className="mt-8">
        <label className="block">
          <span className="mb-2 block text-sm font-medium">The bill</span>
          <input
            type="file"
            accept={ACCEPT}
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            className="field-input file:mr-3 file:border-0 file:bg-transparent file:font-medium file:text-foreground"
          />
        </label>
        <p className="mt-2 font-mono text-[11px] text-muted-foreground">
          PDF, CSV, XLSX, PNG or JPG. Stored private. Goes to Gonzalo. Not a public bucket.
        </p>

        <div className="mt-4 flex flex-col gap-3">
          <input
            className="field-input"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
          <input
            className="field-input"
            placeholder="Company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            autoComplete="organization"
            required
          />
          <input
            className="field-input"
            type="email"
            placeholder="Work email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        {parse && <ParsePanel parse={parse} rawPreview={rawText} />}

        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

        {sent ? (
          <p className="mt-6 text-base leading-relaxed text-foreground">
            Gonzalo will send the quote. If something looked like the sample
            5-server stack, that receipt is a comparable, not your price.
          </p>
        ) : (
          <button
            type="submit"
            disabled={sending}
            className="mt-6 inline-flex h-14 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {sending ? "Sending the bill..." : "Gonzalo will send the quote"}
          </button>
        )}
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        Still at the show?{" "}
        <Link to="/" className="text-foreground underline">
          Back to the 60-second stack check
        </Link>
        .
      </p>

      <footer className="mt-auto pt-12">
        <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">
          Gonzalo Pelaez. Dedicated AM, Leaseweb.
          <br />
          First pass only. He reads the bill.
        </p>
      </footer>
    </div>
  );
}

function ParsePanel({ parse, rawPreview }: { parse: BillParse; rawPreview: string }) {
  const proof = getProofCase();
  return (
    <div className="mt-6 rounded-xl border border-border bg-card p-4">
      <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        First pass
      </p>
      <dl className="mt-3 flex flex-col gap-2 text-sm">
        <Row k="Provider" v={parse.provider} />
        <Row
          k="Monthly total"
          v={parse.monthlyTotalUsd != null ? formatUsd(parse.monthlyTotalUsd) : "NEED MANUAL QUOTE"}
        />
        <Row k="Confidence" v={parse.confidence} />
      </dl>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        Categories
      </p>
      {parse.categories.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">NEED MANUAL QUOTE on categories.</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1 text-sm">
          {parse.categories.map((c) => (
            <li key={c.category} className="flex justify-between gap-4">
              <span>{c.category}</span>
              <span className="font-medium">{formatUsd(c.amountUsd)}</span>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        Lines
      </p>
      <ul className="mt-2 flex flex-col gap-2">
        {parse.lines.slice(0, 12).map((l, i) => (
          <li key={`${l.raw}-${i}`} className="rounded-lg bg-background px-3 py-2 text-sm">
            <p className="text-foreground">{l.raw}</p>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              {l.status}
              {l.leasewebSku ? ` · ${l.leasewebSku}` : ""}
              {l.amountUsd != null ? ` · ${formatUsd(l.amountUsd)}` : ""}
            </p>
          </li>
        ))}
      </ul>

      {parse.looksLikeSampleStack && (
        <div className="mt-4 rounded-lg border border-border px-3 py-3">
          <p className="text-sm leading-relaxed text-foreground">{SAMPLE_STACK_NOTICE}</p>
          <p className="mt-2 text-sm">
            {proof.baseline.vendor} {formatUsd(proof.baseline.monthlyUsd)} vs{" "}
            {proof.alternative.vendor} {formatUsd(proof.alternative.monthlyUsd)}.
          </p>
        </div>
      )}

      {rawPreview && (
        <p className="mt-3 font-mono text-[11px] text-muted-foreground">
          Parsed from the file text. Original still goes to Gonzalo.
        </p>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}
