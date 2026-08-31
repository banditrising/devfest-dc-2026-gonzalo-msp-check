export interface Answers {
  role: string;
  location: string;
  pain: string;
  unpredictableCost: string;
  goal: string;
  branchAnswer: string;
}

export interface Question {
  key: keyof Answers;
  title: string;
  options: string[];
}

export const QUESTIONS: Question[] = [
  {
    key: "location",
    title: "Where does most of it live right now?",
    options: ["AWS", "Azure", "GCP", "colo or dedicated", "mix"],
  },
  {
    key: "pain",
    title: "What's hurting you this quarter?",
    options: [
      "The cloud bill",
      "Egress / outbound traffic",
      "VMware licensing",
      "GPU availability or cost",
      "Backup / DR",
    ],
  },
];

export const ANSWER_HELPERS: Partial<Record<keyof Answers, Record<string, string>>> = {
  location: {
    AWS: "Always-on on AWS is the quiet leak. Burst belongs there. Boxes that never sleep do not.",
    Azure:
      "Same trap. Steady boxes sit on the expensive side because moving them feels like next year.",
    GCP: "Same bill shape. The leak is parking always-on next to the burst.",
    "colo or dedicated":
      "Fixed box, IN+OUT traffic. That is the left side of the map.",
    mix: "Hybrid only works if you can say which workload sits where.",
  },
  pain: {
    "The cloud bill":
      "Stopped Public Cloud instances still bill until you delete them.",
    "Egress / outbound traffic":
      "Dedicated is IN+OUT. Public Cloud is egress only, plus a 1 TB pool. Interconnect between their own servers does not count toward bandwidth.",
    "VMware licensing":
      "The license conversation and the what do we run next conversation are two different problems.",
    "GPU availability or cost":
      "If you cannot split training from inference, you cannot price the hour.",
    "Backup / DR":
      "You are paying for copies. Recovery is the product. Most people have not timed a restore.",
  },
};

export function fillDerivedAnswers(a: Answers): Answers {
  const next: Answers = { ...a, role: a.role || "MSP" };
  if (a.pain === "Egress / outbound traffic") {
    next.unpredictableCost = "Bandwidth";
    next.goal = "Go more hybrid";
  } else if (a.pain === "VMware licensing") {
    next.unpredictableCost = "Licensing";
    next.goal = "Look at a VMware alternative";
  } else if (a.pain === "GPU availability or cost") {
    next.unpredictableCost = "GPUs";
    next.goal = "Add GPU";
  } else if (a.pain === "Backup / DR") {
    next.unpredictableCost = "Storage";
    next.goal = "Fix backup / DR";
  } else if (a.pain === "The cloud bill") {
    next.unpredictableCost = "Compute";
    next.goal = "Move some workloads off a hyperscaler";
  }
  return next;
}

export function shouldAskBranch(a: Partial<Answers>): boolean {
  return (
    a.pain === "Egress / outbound traffic" ||
    a.pain === "VMware licensing" ||
    a.pain === "GPU availability or cost"
  );
}

export interface BranchQuestion {
  title: string;
  options: string[];
}

export function getBranchQuestion(a: Partial<Answers>): BranchQuestion {
  if (a.pain === "Egress / outbound traffic") {
    return {
      title: "When egress spikes, what happens to that cost?",
      options: [
        "We pass it through to the customer",
        "We eat it",
        "Depends on the customer",
      ],
    };
  }
  if (a.pain === "VMware licensing") {
    return {
      title: "What's the VMware question on your desk?",
      options: [
        "The license renewal",
        "What platform comes next",
        "Both at once",
        "Already shopping alternatives",
      ],
    };
  }
  if (a.pain === "GPU availability or cost") {
    return {
      title: "Where does GPU demand show up for you?",
      options: ["Training", "Inference", "Both", "None yet, but it is coming"],
    };
  }
  return { title: "", options: [] };
}

export type Archetype =
  | "margin-squeeze"
  | "vmware-fork"
  | "gpu-gap"
  | "one-cloud"
  | "dr-gap";

export interface Result {
  archetype: Archetype;
  title: string;
  body: string;
}

function whereItLives(location: string): string {
  if (location === "mix" || location === "Hybrid / more than one") {
    return "a mix of places";
  }
  return location || "the stack";
}

export function getResult(a: Answers): Result {
  let archetype: Archetype;

  if (a.pain === "Backup / DR" || a.goal === "Fix backup / DR") {
    archetype = "dr-gap";
  } else if (
    a.pain === "VMware licensing" ||
    a.goal === "Look at a VMware alternative"
  ) {
    archetype = "vmware-fork";
  } else if (
    a.pain === "GPU availability or cost" ||
    a.role === "AI / ML" ||
    a.goal === "Add GPU" ||
    a.unpredictableCost === "GPUs"
  ) {
    archetype = "gpu-gap";
  } else if (
    a.location === "mix" ||
    a.location === "Hybrid / more than one" ||
    a.pain === "Vendor lock-in"
  ) {
    archetype = "one-cloud";
  } else {
    archetype = "margin-squeeze";
  }

  const where = whereItLives(a.location);
  const said = a.branchAnswer ? ` You said ${a.branchAnswer.toLowerCase()}.` : "";
  const mixed =
    a.location === "mix" || a.location === "Hybrid / more than one";

  const bodies: Record<Archetype, { title: string; body: string }> = {
    "margin-squeeze": {
      title: "Margin squeeze",
      body: `You run most of it on ${where}, and ${a.pain.toLowerCase()} is eating the margin.${said} The squeeze is rarely one big bill. It is a dozen small leaks between what you pay and what you charge, and the always-on boxes are usually sitting on the expensive side of the map.`,
    },
    "vmware-fork": {
      title: "VMware fork in the road",
      body: `Most of it lives on ${where} and VMware licensing is the pain on the table.${said} The renewal is a number you can negotiate. The harder question is whether the platform you renew is the platform you want in three years. Worth separating those before you sign anything.`,
    },
    "gpu-gap": {
      title: "GPU gap",
      body: `GPU is where the friction is on ${where}.${said} The trap is buying capacity shaped for one workload pattern and living with it for the other. Training and inference want different economics, and the bill tells you which one you actually bought.`,
    },
    "one-cloud": {
      title: mixed ? "Hybrid without a map" : "One cloud, one throat",
      body: mixed
        ? `Your stack is spread across more than one place, and ${a.pain.toLowerCase()} is the part that hurts.${said} Hybrid only pays off when you can say which workload sits where and why. Without that line, the always-on ends up parked wherever it landed first.`
        : `Most of the stack lives on ${where}. One provider holds the workloads, the pricing, and the exit. Every renewal is a conversation you cannot walk away from. The way out is usually not a full migration. Make one always-on workload portable enough that you have a real alternative.`,
    },
    "dr-gap": {
      title: "DR gap",
      body: `Backup and DR is what hurts, and on ${where} that usually means the recovery plan exists on paper but has not survived a real restore test.${said} The gap is rarely the backups. It is restore speed, restore cost, and whether either one holds up when it counts.`,
    },
  };

  return { archetype, ...bodies[archetype] };
}

export interface MoneyLines {
  leak: string;
  why: string;
  cleaner: string;
}

export function getMoneyLines(a: Answers): MoneyLines {
  if (a.pain === "GPU availability or cost") {
    return {
      leak: "GPU hours you cannot split.",
      why: `You cannot name the model, and you cannot tell training from inference. ${
        a.branchAnswer === "Both"
          ? "You said both, which means one workload is paying the other one's rate."
          : "Training wants burst. Inference wants steady. Same card, two very different bills."
      }`,
      cleaner:
        "Name the model, split training from inference, then price the hour. Know the unit before you quote the client.",
    };
  }
  if (a.pain === "Egress / outbound traffic") {
    return {
      leak: "Egress you cannot name.",
      why: "Dedicated is IN+OUT. Public Cloud is egress only, plus a 1 TB pool. Interconnect between their own servers does not count toward bandwidth. The leak is selling IN+OUT and buying egress only.",
      cleaner:
        "Tie the traffic back to a client and a port, then quote on the unit you actually get billed for.",
    };
  }
  if (a.pain === "VMware licensing") {
    return {
      leak: "License renewal, and no answer for what runs next.",
      why: "Those are two problems on one invoice. The renewal is a number you can negotiate. The platform is a decision you have not made yet.",
      cleaner:
        "Separate the renewal from the platform question and put a date on each one.",
    };
  }
  if (a.pain === "Backup / DR") {
    return {
      leak: "Backup that has not survived a restore.",
      why: "You are paying for copies, not for recovery. Nobody finds out which one they bought until the restore clock is running.",
      cleaner:
        "Run one real restore, time it, price it. That number is what you sell, not the backup line item.",
    };
  }
  return {
    leak: "Always-on parked on the hyperscaler.",
    why: "Stopped Public Cloud instances still bill until you delete them.",
    cleaner:
      "Move the always-on to fixed cost, keep the burst where burst belongs. Know the unit before you quote the client.",
  };
}

export const RESELL_LINE =
  "If you resell, the invoice Reference field is your customer's name. One invoice per sales entity.";

export const TEACH_BEATS = [
  {
    k: "Always-on",
    v: "Belongs on colo or dedicated. Low compute cost. Left side of the map.",
  },
  {
    k: "Peak",
    v: "Sits on Leaseweb Public Cloud. Burst stays elastic. Stopped instances still bill until you delete them.",
  },
  {
    k: "Hyperscalers",
    v: "Stay for what actually needs them, via Cloud Connect. Dedicated is IN+OUT. Public Cloud is egress only.",
  },
] as const;

export const WHY_US_LINE =
  "Why us: dedicated AM, human at the DC. Not a coupon.";

export const KB_URL = "https://kb.leaseweb.com/";
export const CUSTOMERS_URL = "https://www.leaseweb.com/en/customers";
export const YOUR_BILL_URL = "https://stack-check.lovable.app/your-bill";
export const GONZALO_EMAIL = "g.pelaez@us.leaseweb.com";
export const GONZALO_LINKEDIN = "https://www.linkedin.com/in/gonzalorpelaez";
export const OUTLOOK_BOOK_URL =
  "https://outlook.office.com/bookwithme/user/135b74f1610142e2bce41aae8434c21a@us.leaseweb.com?anonymous&ismsaljsauthenabled&ep=bwmEmailSignature";

export const PLACEMENT_BEAT = {
  title: "Where it belongs",
  body: "Always-on and predictable belongs left. Colo, dedicated, low compute cost. Peak and flexible sit on Leaseweb Public Cloud. Private Cloud (VMware, Pinnacle / VCSP) when they need dedicated private. Hyperscalers (AWS, GCP, Azure) stay for what actually needs them, via Cloud Connect on the global private network.",
  punch:
    "The leak is parking always-on on the high-cost right side of that arrow.",
};

export const BOOK_HOST_OPTIONS = ["AWS", "Azure", "GCP", "colo", "mix"] as const;
export const BOOK_BILL_BANDS = [
  "Under 10k",
  "10k to 50k",
  "50k to 200k",
  "200k+",
] as const;
export const BOOK_WORKLOADS = [
  "always-on VMs",
  "backup/storage",
  "GPU/AI",
  "bandwidth/CDN",
  "colo",
] as const;
export const BOOK_WHEN_OPTIONS = ["Booth 801", "After the show"] as const;
