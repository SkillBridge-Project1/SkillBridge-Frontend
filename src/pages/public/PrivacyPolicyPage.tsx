export function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Legal</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-slate-500">SkillBridge Platform Policy Overview</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700 sm:text-base">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">1. Information We Collect</h2>
          <p>
            SkillBridge collects only the information needed to operate peer-to-peer skill sharing,
            including profile names, listed skills, learning interests, and session scheduling
            preferences once member accounts are enabled.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">2. Protection of Private Details</h2>
          <p>
            Public skill discovery endpoints intentionally omit private fields such as email
            addresses and authentication credentials. Passwords are stored using cryptographic
            hashing and are never returned in API responses.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">3. No Payment Processing</h2>
          <p>
            SkillBridge does not sell courses or process monetary payments, so no credit card or
            banking information is collected on the platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">4. Community Safety &amp; Moderation</h2>
          <p>
            Session records, messages, and ratings introduced in later development phases will be
            governed by platform moderation rules to keep peer collaboration safe and constructive.
          </p>
        </section>
      </div>
    </article>
  );
}
