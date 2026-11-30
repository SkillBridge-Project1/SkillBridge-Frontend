import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface AdminStatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  tone?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'violet' | 'slate';
}

const ICON_TONES: Record<NonNullable<AdminStatCardProps['tone']>, string> = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
  violet: 'bg-violet-50 text-violet-600',
  slate: 'bg-slate-100 text-slate-700',
};

export function AdminStatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'indigo',
}: AdminStatCardProps) {
  return (
    <Card className="border-slate-200/80 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {subtext ? <p className="mt-1 text-xs text-slate-500">{subtext}</p> : null}
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${ICON_TONES[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
