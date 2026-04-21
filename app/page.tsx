import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 pb-20 pt-16 sm:pt-24">
      <p className="text-sm font-medium uppercase tracking-widest text-amber-400/90">
        ScopeLine
      </p>
      <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
        Stop donating nights and weekends to “small” client asks.
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-slate-400">
        Capture what was in scope, triage incoming messages in seconds, and
        generate a neutral change-order draft you can actually send — without
        starting from a blank email.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          href="/workspace"
          className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-6 py-3 text-base font-semibold text-ink-950 shadow-lg shadow-amber-900/20 hover:bg-amber-400"
        >
          Open workspace
        </Link>
        <a
          href="#how"
          className="inline-flex items-center justify-center rounded-xl border border-slate-600 px-6 py-3 text-base font-medium text-slate-200 hover:border-slate-400"
        >
          How it works
        </a>
      </div>

      <section
        id="how"
        className="mt-24 grid gap-6 border-t border-slate-800 pt-16 sm:grid-cols-3"
      >
        {[
          {
            step: "1",
            title: "Pull scope lines",
            body: "Paste your proposal or SOW. Line breaks become editable in-scope bullets.",
          },
          {
            step: "2",
            title: "Triage the ask",
            body: "Paste the client message. Mark in, out, or unclear — logged with a timestamp.",
          },
          {
            step: "3",
            title: "Ship the change order",
            body: "Edit the generated draft, refresh, and copy into email. Paper trail included.",
          },
        ].map((card) => (
          <article
            key={card.step}
            className="rounded-2xl border border-slate-800 bg-ink-900/50 p-6"
          >
            <span className="text-xs font-bold text-amber-500">{card.step}</span>
            <h2 className="mt-2 text-lg font-semibold text-white">{card.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{card.body}</p>
          </article>
        ))}
      </section>

      <p className="mt-16 text-center text-sm text-slate-500">
        MVP runs entirely in your browser — sign-in and billing come next.
      </p>
    </main>
  );
}
