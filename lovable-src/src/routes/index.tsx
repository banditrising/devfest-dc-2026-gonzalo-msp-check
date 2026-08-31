import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatUsd, getProofCase } from "@/data/proof-cases";
import {
  OpenSheetButton,
  SheetViewer,
  type SheetId,
} from "@/components/SheetViewer";
import {
  QUESTIONS,
  ANSWER_HELPERS,
  getBranchQuestion,
  getResult,
  getMoneyLines,
  PLACEMENT_BEAT,
  RESELL_LINE,
  BOOK_HOST_OPTIONS,
  BOOK_BILL_BANDS,
  BOOK_WORKLOADS,
  BOOK_WHEN_OPTIONS,
  type Answers,
  type Result,
  type MoneyLines,
} from "@/lib/stack-check";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MSP Orlando. Booth 801. Stack Check" },
      {
        name: "description",
        content:
          "60 seconds. Six questions. A read on what is actually squeezing your stack. MSP Summit Orlando, booth 801.",
      },
      {
        property: "og:title",
        content: "MSP Orlando. Booth 801. Stack Check",
      },
      {
        property: "og:description",
        content:
          "60 seconds. Six questions. A read on what is actually squeezing your stack.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StackCheck,
});

type Step =
  | { kind: "hero" }
  | { kind: "question"; index: number }
  | { kind: "last" };

const EMPTY: Answers = {
  role: "",
  location: "",
  pain: "",
  unpredictableCost: "",
  goal: "",
  branchAnswer: "",
};

function StackCheck() {
  const [step, setStep] = useState<Step>({ kind: "hero" });
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [sheet, setSheet] = useState<SheetId | null>(null);

  const result: Result | null = useMemo(
    () => (step.kind === "last" ? getResult(answers) : null),
    [step.kind, answers],
  );

  const moneyLines: MoneyLines | null = useMemo(
    () => (step.kind === "last" ? getMoneyLines(answers) : null),
    [step.kind, answers],
  );

  const pick = (key: keyof Answers, value: string, index: number) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    setStep(index < 5 ? { kind: "question", index: index + 1 } : { kind: "last" });
  };

  const back = () => {
    if (step.kind === "question" && step.index > 0) {
      setStep({ kind: "question", index: step.index - 1 });
    } else if (step.kind === "question" && step.index === 0) {
      setStep({ kind: "hero" });
    } else if (step.kind === "last") {
      setStep({ kind: "question", index: 5 });
    }
  };

  const questionCount = 6;
  const answeredCount =
    step.kind === "question" ? step.index : step.kind === "hero" ? 0 : questionCount;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-6">
      {step.kind === "question" && (
        <ProgressHeader current={answeredCount} total={questionCount} onBack={back} />
      )}

      {step.kind === "hero" && (
        <Hero onStart={() => setStep({ kind: "question", index: 0 })} />
      )}

      {step.kind === "question" && step.index < 5 && (
        <QuestionScreen
          key={step.index}
          title={QUESTIONS[step.index]!.title}
          options={QUESTIONS[step.index]!.options}
          selected={answers[QUESTIONS[step.index]!.key]}
          optionHelpers={ANSWER_HELPERS[QUESTIONS[step.index]!.key]}
          onPick={(v) => pick(QUESTIONS[step.index]!.key, v, step.index)}
        />
      )}

      {step.kind === "question" && step.index === 5 && (
        <QuestionScreen
          key="branch"
          title={getBranchQuestion(answers).title}
          options={getBranchQuestion(answers).options}
          selected={answers.branchAnswer}
          onPick={(v) => pick("branchAnswer", v, 5)}
        />
      )}

      {step.kind === "last" && result && moneyLines && (
        <LastScreen
          result={result}
          answers={answers}
          moneyLines={moneyLines}
          onBack={back}
          onOpenSheet={setSheet}
        />
      )}

      {sheet && <SheetViewer id={sheet} onClose={() => setSheet(null)} />}

      <footer className="mt-auto pt-12">
        <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">
          Gonzalo Pelaez. Leaseweb. Booth 801.
          <br />
          This is a stack check, not a sales deck.
        </p>
      </footer>
    </div>
  );
}

function ProgressHeader({
  current,
  total,
  onBack,
}: {
  current: number;
  total: number;
  onBack: () => void;
}) {
  return (
    <div className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </button>
        <span className="font-mono text-xs text-muted-foreground">
          {Math.min(current + 1, total)} / {total}
        </span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

function Hero({ onStart }: { onStart: () => void }) {
  return (
    <div className="animate-step-in flex flex-1 flex-col justify-center py-10">
      <p className="mb-4 font-mono text-xs uppercase tracking-widest text-primary">
        MSP Orlando. Booth 801
      </p>
      <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        Stack Check
      </p>
      <h1 className="text-4xl font-bold leading-[1.1] tracking-tight">
        Where is the bill leaking?
      </h1>
      <p className="mt-6 text-base leading-relaxed text-muted-foreground">
        60 seconds. I will tell you where the bill is leaking. Most MSPs cannot
        say which client, which model, or whether the GPU hour was training or
        inference. That is how a good month still loses money.
      </p>
      <p className="mt-4 font-mono text-xs text-muted-foreground">
        MSP Summit Orlando. Booth 801. Sep 28-30.
      </p>
      <button
        onClick={onStart}
        className="mt-10 inline-flex h-14 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground transition-transform active:scale-[0.98]"
      >
        Start
      </button>
    </div>
  );
}

function QuestionScreen({
  title,
  options,
  selected,
  optionHelpers,
  onPick,
}: {
  title: string;
  options: string[];
  selected: string;
  optionHelpers?: Record<string, string> | undefined;
  onPick: (value: string) => void;
}) {
  return (
    <div className="animate-step-in">
      <h2 className="text-2xl font-bold leading-snug tracking-tight">{title}</h2>
      <div className="mt-6 flex flex-col gap-3">
        {options.map((opt) => (
          <div key={opt} className="flex flex-col gap-1">
            <button
              className="option-btn"
              data-selected={selected === opt}
              onClick={() => onPick(opt)}
            >
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                  selected === opt
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input"
                }`}
              >
                {selected === opt && <Check className="h-3 w-3" />}
              </span>
              {opt}
            </button>
            {optionHelpers?.[opt] && (
              <p className="px-1.5 text-xs leading-relaxed text-muted-foreground">
                {optionHelpers[opt]}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function LastScreen({
  result,
  answers,
  moneyLines,
  onBack,
  onOpenSheet,
}: {
  result: Result;
  answers: Answers;
  moneyLines: MoneyLines;
  onBack: () => void;
  onOpenSheet: (id: SheetId) => void;
}) {
  return (
    <div className="animate-step-in">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex w-fit items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </button>

      <p className="font-mono text-xs uppercase tracking-widest text-primary">Your read</p>
      <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight">{result.title}</h2>
      <p className="mt-5 text-base leading-relaxed text-muted-foreground">{result.body}</p>

      <div className="mt-6 flex flex-col gap-3">
        {(
          [
            ["The leak", moneyLines.leak],
            ["Why it hurts", moneyLines.why],
            ["A cleaner month", moneyLines.cleaner],
          ] as const
        ).map(([label, text]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <p className="mb-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              {label}
            </p>
            <p className="text-sm leading-relaxed text-foreground">{text}</p>
          </div>
        ))}
      </div>

      <ProofStrip />

      <div className="mt-4 flex flex-col gap-3">
        <OpenSheetButton id="hybrid" onOpen={onOpenSheet} />
        <OpenSheetButton id="tco" onOpen={onOpenSheet} />
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card p-4">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          {PLACEMENT_BEAT.title}
        </p>
        <p className="text-sm leading-relaxed text-foreground">{PLACEMENT_BEAT.body}</p>
        <p className="mt-3 text-sm font-semibold leading-relaxed text-foreground">
          {PLACEMENT_BEAT.punch}
        </p>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card p-4">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          Your snapshot
        </p>
        <dl className="flex flex-col gap-2 text-sm">
          {(
            [
              ["Runs", answers.role],
              ["Lives on", answers.location],
              ["Hurting", answers.pain],
              ["Hardest to predict", answers.unpredictableCost],
              ["12-month move", answers.goal],
              ["Detail", answers.branchAnswer],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4">
              <dt className="shrink-0 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                {k}
              </dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <BookForm answers={answers} result={result} />

      <p className="mt-6 font-mono text-[11px] leading-relaxed text-muted-foreground">
        {RESELL_LINE}
      </p>
    </div>
  );
}

function ProofStrip() {
  const proof = getProofCase();
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-6 rounded-xl border border-border bg-card p-4">
      <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        The receipt
      </p>
      <p className="text-sm leading-relaxed text-foreground">{proof.weRanThis}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            {proof.baseline.vendor}
          </p>
          <p className="text-2xl font-bold">{formatUsd(proof.baseline.monthlyUsd)}</p>
          <p className="font-mono text-[11px] text-muted-foreground">a month</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            {proof.alternative.vendor}
          </p>
          <p className="text-2xl font-bold">{formatUsd(proof.alternative.monthlyUsd)}</p>
          <p className="font-mono text-[11px] text-muted-foreground">a month</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-foreground">
        Save {formatUsd(proof.savingsMonthlyUsd)}. About {proof.savingsApproxPct}%.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{proof.receiptLine}</p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="mt-3 font-mono text-xs text-primary"
      >
        {open ? "Hide the three leaks" : "Where that stack leaked"}
      </button>
      {open && (
        <ul className="mt-3 flex flex-col gap-2 text-sm text-foreground">
          {proof.biggestLeaks.map((l) => (
            <li key={l.id} className="rounded-lg bg-background px-3 py-2">
              {l.line}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BookForm({ answers, result }: { answers: Answers; result: Result }) {
  const [host, setHost] = useState("");
  const [billBand, setBillBand] = useState("");
  const [workload, setWorkload] = useState("");
  const [when, setWhen] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState(false);

  const ready = host && billBand && workload && when && name && company && email;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) {
      setError("Need host, bill band, workload, when, name, company, and email.");
      return;
    }
    setSending(true);
    setError("");
    const qualifier = `host=${host}; bill=${billBand}; workload=${workload}; when=${when}`;
    const { error: err } = await supabase.from("stack_check_submissions").insert({
      role: answers.role,
      location: answers.location,
      pain: answers.pain,
      unpredictable_cost: answers.unpredictableCost,
      twelve_month_goal: answers.goal,
      branch_answer: answers.branchAnswer,
      archetype: result.archetype,
      first_name: name,
      work_email: email,
      company,
      linkedin: qualifier,
    });
    setSending(false);
    if (err) {
      setError("Something went wrong booking that. Try once more.");
      return;
    }
    setBooked(true);
  };

  if (booked) {
    return (
      <div className="mt-8 rounded-xl border border-primary/40 bg-card p-5">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Booked</p>
        <h3 className="mt-2 text-2xl font-bold">15 minutes is on the list.</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          If you have last month's invoice, email it after to
          g.pelaez@us.leaseweb.com. Do that on your own time, not on this iPad.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-10">
      <h3 className="text-2xl font-bold leading-snug tracking-tight">Book 15 min</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Booth 801 this week, or after MSP Summit. A few things so the 15 minutes
        is about your bill, not a fishing call.
      </p>

      <FieldGroup label="Who do you host with now?" value={host} options={BOOK_HOST_OPTIONS} onPick={setHost} />
      <FieldGroup label="Monthly infra bill" value={billBand} options={BOOK_BILL_BANDS} onPick={setBillBand} />
      <FieldGroup label="What is eating the bill?" value={workload} options={BOOK_WORKLOADS} onPick={setWorkload} />
      <FieldGroup label="When" value={when} options={BOOK_WHEN_OPTIONS} onPick={setWhen} />

      <div className="mt-5 flex flex-col gap-3">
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

      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

      <button
        type="submit"
        disabled={sending}
        className="mt-6 inline-flex h-14 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        {sending ? "Booking..." : "Book 15 min"}
      </button>
    </form>
  );
}

function FieldGroup({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onPick: (v: string) => void;
}) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className="flex flex-col gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            className="option-btn"
            data-selected={value === opt}
            onClick={() => onPick(opt)}
          >
            <span
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                value === opt
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input"
              }`}
            >
              {value === opt && <Check className="h-3 w-3" />}
            </span>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
