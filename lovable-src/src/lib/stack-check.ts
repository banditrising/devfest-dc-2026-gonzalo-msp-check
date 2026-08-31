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
  } else if (a.pain === "Vendor lock-in") {
    archetype = "one-cloud";
  } else if (
    a.pain === "The cloud bill" ||
    a.pain === "Egress / outbound traffic" ||
    a.pain === "Storage cost or speed" ||
    a.role === "MSP"
  ) {
    archetype = "margin-squeeze";
  } else if (
    a.goal === "Move some workloads off a hyperscaler" ||
    a.goal === "Add a second provider" ||
    a.goal === "Go more hybrid"
  ) {
    archetype = "one-cloud";
  } else {
    archetype = "margin-squeeze";
  }

  const where =
    a.location === "mix" || a.location === "Hybrid / more than one"
      ? "more than one cloud"
      : a.location;

  const bodies: Record<Archetype, { title: string; body: string }> = {
    "margin-squeeze": {
      title: "Margin squeeze",
      body: `Most of it lives on ${where}. ${a.pain} is the thing on the invoice you keep opening twice.${
        a.pain === "Egress / outbound traffic" && a.branchAnswer
          ? ` When it spikes, ${a.branchAnswer.toLowerCase()}.`
          : ""
      } That usually means you sold a fixed number and bought a variable one. The squeeze is rarely one giant line. It is a pile of small leaks between what you pay and what you charge.`,
    },
    "vmware-fork": {
      title: "VMware fork in the road",
      body: `You are on ${where.toLowerCase()} and VMware is the pain on the table.${
        a.branchAnswer ? ` Your read: ${a.branchAnswer.toLowerCase()}.` : ""
      } The renewal is a number you can fight. The harder question is whether the platform you renew is the one you want in three years. Split those before you sign.`,
    },
    "gpu-gap": {
      title: "GPU gap",
      body: `GPU is the friction on ${where}.${
        a.branchAnswer ? ` ${a.branchAnswer} is what you said is driving demand.` : ""
      } The trap is buying capacity shaped for one job and living with it for the other. Training and inference want different economics. If you cannot name the model, you are guessing the hour.`,
    },
    "one-cloud": {
      title: "One cloud, one throat",
      body: `Most of the stack lives on ${where}. One provider holds the workloads, the pricing, and the exit. Every renewal is a conversation you cannot walk away from. The way out is usually not a full migration. Make one always-on workload portable enough that you have a real alternative.`,
    },
    "dr-gap": {
      title: "DR gap",
      body: `Backup and DR is what is hurting. On ${where.toLowerCase()} that usually means the recovery plan looks fine on paper and has not survived a real restore test. The gap is rarely the backups. It is restore speed, restore cost, and whether either one works when it counts.`,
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
  const gpu =
    a.pain === "GPU availability or cost" ||
    a.unpredictableCost === "GPUs" ||
    a.goal === "Add GPU" ||
    a.role === "AI / ML";
  const egress =
    a.pain === "Egress / outbound traffic" || a.unpredictableCost === "Bandwidth";
  const vmware =
    a.pain === "VMware licensing" ||
    a.goal === "Look at a VMware alternative" ||
    a.unpredictableCost === "Licensing";
  const storage =
    a.unpredictableCost === "Storage" || a.pain === "Storage cost or speed";
  const lock = a.pain === "Vendor lock-in";
  const dr = a.pain === "Backup / DR" || a.goal === "Fix backup / DR";

  if (gpu) {
    return {
      leak: "Which model, and was the hour training or inference",
      why: "You cannot split the GPU hour. The invoice cannot either. That is how a shop quotes a client and still loses the month.",
      cleaner: "Name the model and the job before you quote the hour.",
    };
  }
  if (egress) {
    return {
    leak: "Egress you cannot name",
    why: "Dedicated is IN+OUT. Public Cloud is egress only, plus a 1 TB pool. Interconnect between their own servers does not count toward bandwidth. The leak is selling IN+OUT and buying egress only.",
    cleaner: "Know the unit you sell before you buy the unit they bill.",
    };
  }
  if (vmware) {
    return {
      leak: "License vs what runs next",
      why: "Those are two problems wearing the same invoice. Mixing them is how a renewal gets signed that you did not mean to keep.",
      cleaner: "Split the renewal number from the platform decision.",
    };
  }
  if (dr) {
    return {
      leak: "Backup that has not survived a restore",
      why: "The plan looks fine until you price the restore, or try one. That is when the bill and the RTO stop matching.",
      cleaner: "Test a restore. Then price the restore, not the backup line.",
    };
  }
  if (storage) {
    return {
      leak: "Storage that never turns off",
      why: "It sits. It bills. Snapshots and leftover volumes from a box you already killed are still on the invoice.",
      cleaner: "Kill the leftovers. Always-on storage belongs where the meter is honest.",
    };
  }
  if (lock) {
    return {
      leak: "Always-on parked on one throat",
      why: `Most of it lives on ${a.location}. The workloads that never sleep are sitting on the high-cost side, and walking away is not a real option this quarter.`,
      cleaner: "Move one always-on box left so the next renewal has somewhere else to go.",
    };
  }
  return {
    leak: "Always-on parked on the hyperscaler",
    why: "Boxes that never sleep sit on the high-cost side. Stopped Public Cloud instances still bill until you delete them. That is the quiet leak. Not the one big surprise line.",
    cleaner: "Always-on goes left. Peak stays elastic. Hyperscalers keep what actually needs them.",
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
export const BOOK_BILL_BANDS = ["under 10k", "10-50k", "50-200k", "200k+"] as const;
export const BOOK_WORKLOADS = [
  "always-on VMs",
  "backup/storage",
  "GPU/AI",
  "bandwidth/CDN",
  "colo",
] as const;
export const BOOK_WHEN_OPTIONS = ["Booth 801", "After the show"] as const;
