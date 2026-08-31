import { createFileRoute, Link } from "@tanstack/react-router";
import {
  GONZALO_EMAIL,
  GONZALO_LINKEDIN,
  OUTLOOK_BOOK_URL,
} from "@/lib/stack-check";

export const Route = createFileRoute("/card")({
  head: () => ({
    meta: [
      { title: "Stack Check. Gonzalo Pelaez" },
      {
        name: "description",
        content:
          "Gonzalo Pelaez. Leaseweb. MSP Summit Orlando booth 801. LinkedIn, email, book 15 min, or run the stack check.",
      },
      { property: "og:title", content: "Stack Check. Gonzalo Pelaez" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Card,
});

function Card() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-8">
      <p className="font-mono text-xs uppercase tracking-widest text-primary">
        MSP Orlando. Booth 801
      </p>
      <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight">
        Gonzalo Pelaez. Leaseweb.
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        MSP Summit Orlando booth 801.
      </p>

      <div className="mt-10 flex flex-col gap-3">
        <a
          href={GONZALO_LINKEDIN}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-14 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground active:scale-[0.98]"
        >
          Connect on LinkedIn
        </a>
        <a
          href={`mailto:${GONZALO_EMAIL}`}
          className="inline-flex h-14 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground active:scale-[0.98]"
        >
          Email Gonzalo
        </a>
        <a
          href={OUTLOOK_BOOK_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-14 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground active:scale-[0.98]"
        >
          Book 15 min
        </a>
        <Link
          to="/"
          className="inline-flex h-14 w-full items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground active:scale-[0.98]"
        >
          Run the 60-second stack check
        </Link>
      </div>

      <footer className="mt-auto pt-12">
        <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">
          This is a stack check, not a sales deck.
        </p>
      </footer>
    </div>
  );
}
