export function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Legal</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 text-sm text-slate-500">Community &amp; Knowledge Exchange Guidelines</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">1. Peer-to-Peer Exchange Purpose</h2>
          <p>
            SkillBridge is a collaborative community for sharing and learning skills without
            monetary compensation. Members must not use the platform to solicit paid tutoring or
            commercial course sales.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">2. Internal Learning Credits</h2>
          <p>
            Learning credits are internal platform points used to facilitate one-way learning
            requests. Credits hold no cash value and cannot be bought, sold, or redeemed for money.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">3. Respectful Conduct</h2>
          <p>
            Members are expected to communicate professionally, honor scheduled learning sessions,
            and represent their skill levels honestly.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">4. Content Moderation</h2>
          <p>
            SkillBridge reserves the right to review or deactivate misleading skill listings or
            accounts that violate community standards.
          </p>
        </section>
      </div>
    </article>
  );
}
