import type { HomeListItem } from '@/constants/homeContent';

const CREDIT_STEPS: HomeListItem[] = [
  {
    title: 'Send a learning request',
    description: 'Pick a skill and ask its teacher for a one-way session',
  },
  {
    title: 'Get accepted',
    description: 'The teacher accepts and you agree on a time',
  },
  {
    title: 'Learn together',
    description: 'Meet online and work through the topic',
  },
  {
    title: 'Credits move when you are done',
    description: '20 credits go from the learner to the teacher once you both confirm the session',
  },
];

export function CreditLearningSection() {
  return (
    <section className="border-t border-ink-strong/8">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-28">
        <div className="lg:col-span-5">
          <h2 className="font-display text-[2rem] leading-[1.15] tracking-[-0.01em] text-ink-strong sm:text-4xl sm:leading-[1.12]">
            Learn even without a direct skill swap
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            You don&rsquo;t need a perfect two-way match to start. Send a one-way request paid with
            credits, and earn credits back whenever you teach.
          </p>
          <dl className="mt-8 space-y-4 border-t border-ink-strong/10 pt-6 text-sm">
            <div>
              <dt className="text-ink-faint">Starting balance</dt>
              <dd className="mt-1 text-ink-strong">
                <span className="tabular-nums">100</span> credits for every new member
              </dd>
            </div>
            <div>
              <dt className="text-ink-faint">What credits are</dt>
              <dd className="mt-1 text-ink-strong">Platform points, not money. You can&rsquo;t buy or cash them out</dd>
            </div>
          </dl>
        </div>

        <ol className="divide-y divide-ink-strong/10 border-y border-ink-strong/10 lg:col-span-6 lg:col-start-7">
          {CREDIT_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-5 py-5">
              <span className="w-5 shrink-0 text-sm tabular-nums text-ink-faint">{index + 1}</span>
              <div>
                <h3 className="text-base font-medium text-ink-strong">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-ink-soft">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
