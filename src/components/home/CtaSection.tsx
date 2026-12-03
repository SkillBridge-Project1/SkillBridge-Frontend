import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useAuthState } from '@/features/auth/useAuth';

export function CtaSection() {
  const { user } = useAuthState();

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
      <div className="rounded-2xl border border-ink-strong/8 bg-paper-raised/70 px-6 py-12 sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:py-16">
        <div className="max-w-xl">
          <h2 className="font-display text-[2rem] leading-[1.15] tracking-[-0.01em] text-ink-strong sm:text-4xl sm:leading-[1.12]">
            Your next skill starts here
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            Join SkillBridge and connect with people who are ready to share what they know and
            learn together
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
          <Button asChild className="h-12 px-5 font-medium transition-colors ease-out-soft">
            <Link to={user ? '/dashboard' : '/register'}>
              {user ? 'Open my dashboard' : 'Get started'}
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-12 border-ink-strong/12 bg-paper-card px-5 font-medium text-ink-strong transition-colors ease-out-soft hover:border-ink-strong/20 hover:bg-paper"
          >
            <Link to="/explore-skills">Explore skills</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
