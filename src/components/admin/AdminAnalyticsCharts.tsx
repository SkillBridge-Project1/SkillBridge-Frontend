import { Card } from '@/components/ui/Card';
import type { AdminAnalyticsData, AdminTrendPoint } from '@/types/admin.types';

function TrendBarChart({
  title,
  subtitle,
  data,
  barColor = 'bg-indigo-500',
}: {
  title: string;
  subtitle: string;
  data: AdminTrendPoint[];
  barColor?: string;
}) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const recent = data.slice(-14);

  return (
    <Card className="border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className="text-xs font-semibold text-slate-700">
          {data.reduce((sum, d) => sum + d.count, 0)} total
        </span>
      </div>

      {recent.length === 0 ? (
        <div className="mt-6 flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500">
          No database activity recorded in this window
        </div>
      ) : (
        <div className="mt-5 flex h-32 items-end gap-1.5">
          {recent.map((point) => {
            const pct = Math.max(Math.round((point.count / max) * 100), point.count > 0 ? 12 : 4);
            return (
              <div key={point.date} className="group flex flex-1 flex-col items-center gap-1">
                <div className="flex w-full flex-1 items-end">
                  <div
                    title={`${point.date}: ${point.count}`}
                    style={{ height: `${pct}%` }}
                    className={`w-full rounded-t-md ${barColor} transition-all group-hover:opacity-80`}
                  />
                </div>
                <span className="text-[10px] text-slate-400">{point.date.slice(5)}</span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export function AdminAnalyticsCharts({ analytics }: { analytics: AdminAnalyticsData }) {
  const maxCat = Math.max(...analytics.popularCategories.map((c) => c.skillCount), 1);
  const maxRating = Math.max(...analytics.reviewRatingDistribution.map((r) => r.count), 1);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <TrendBarChart
          title="Member Registrations"
          subtitle="Daily new member signups"
          data={analytics.trends.memberRegistrations}
          barColor="bg-indigo-600"
        />
        <TrendBarChart
          title="Skill Creations"
          subtitle="Daily published shared & needed skills"
          data={analytics.trends.skillCreations}
          barColor="bg-violet-600"
        />
        <TrendBarChart
          title="Learning Request Activity"
          subtitle="Daily new learning & teaching requests"
          data={analytics.trends.learningRequests}
          barColor="bg-sky-600"
        />
        <TrendBarChart
          title="Learning Completions"
          subtitle="Completed peer exchanges"
          data={analytics.trends.learningCompletions}
          barColor="bg-emerald-600"
        />
        <TrendBarChart
          title="Session Activity"
          subtitle="Daily scheduled learning sessions"
          data={analytics.trends.sessionActivity}
          barColor="bg-amber-500"
        />
        <Card className="border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Credit Issuance & Circulation</h3>
              <p className="text-xs text-slate-500">Issued vs learning circulation volume</p>
            </div>
          </div>
          {analytics.trends.creditCirculation.length === 0 ? (
            <div className="mt-6 flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500">
              No credit ledger activity in selected range
            </div>
          ) : (
            <div className="mt-5 space-y-2">
              {analytics.trends.creditCirculation.slice(-6).map((row) => (
                <div key={row.date} className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500">{row.date}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-emerald-700">+{row.issued} issued</span>
                    <span className="font-medium text-indigo-700">{row.circulated} moved</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900">Popular Skill Categories</h3>
          <p className="text-xs text-slate-500">Approved skill listings per active category</p>
          <div className="mt-4 space-y-3">
            {analytics.popularCategories.map((cat) => (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>{cat.name}</span>
                  <span>{cat.skillCount} skills</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${Math.max(Math.round((cat.skillCount / maxCat) * 100), cat.skillCount > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900">Published Review Rating Distribution</h3>
          <p className="text-xs text-slate-500">Breakdown across published peer reviews</p>
          <div className="mt-4 space-y-3">
            {analytics.reviewRatingDistribution.map((row) => (
              <div key={row.rating} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>{row.rating} Stars</span>
                  <span>{row.count} reviews</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${Math.max(Math.round((row.count / maxRating) * 100), row.count > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
