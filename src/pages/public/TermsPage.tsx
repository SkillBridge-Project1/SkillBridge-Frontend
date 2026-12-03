export function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-display text-[2.25rem] leading-[1.1] tracking-[-0.01em] text-balance text-ink-strong sm:text-[2.75rem] sm:tracking-[-0.02em]">
        Terms and conditions
      </h1>
      <p className="mt-2 text-sm text-ink-faint">Community and knowledge exchange guidelines</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-soft sm:text-base">
        <section className="space-y-2">
          <h2 className="text-lg font-medium text-ink-strong">1. Peer-to-peer exchange purpose</h2>
          <p>
            SkillBridge is a collaborative community for sharing and learning skills without
            monetary compensation. Members must not use the platform to solicit paid tutoring or
            commercial course sales.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-medium text-ink-strong">2. Internal learning credits</h2>
          <p>
            Learning credits are internal platform points used to facilitate one-way learning
            requests. Credits hold no cash value and cannot be bought, sold, or redeemed for money.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-medium text-ink-strong">3. Respectful conduct</h2>
          <p>
            Members are expected to communicate professionally, honor scheduled learning sessions,
            and represent their skill levels honestly.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-medium text-ink-strong">4. Content moderation</h2>
          <p>
            SkillBridge reserves the right to review or deactivate misleading skill listings or
            accounts that violate community standards.
          </p>
        </section>
      </div>
    </article>
  );
}
