import { Activity, Cloud, Database, HardDrive, RefreshCw, Wifi } from 'lucide-react';
import { AdminStatCard } from '@/components/admin/AdminStatCard';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { QueryState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAdminSystemHealthQuery } from '@/features/admin/useAdminQuery';
import { formatDateTime } from '@/utils/formatters';

export function AdminSystemHealthPage() {
  const { data, isLoading, isError, refetch, isFetching } = useAdminSystemHealthQuery();

  return (
    <QueryState
      isLoading={isLoading}
      isError={isError || !data}
      onRetry={refetch}
      loadingMessage="Checking live platform health telemetry..."
    >
      {data ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500">
              Snapshot timestamp: {formatDateTime(data.backend.timestamp)}
            </p>
            <Button size="sm" variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw className={`mr-1.5 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh Health
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AdminStatCard
              label="Backend Service"
              value={data.backend.status.toUpperCase()}
              subtext={`v${data.backend.version} · Uptime: ${data.backend.uptimeSeconds}s`}
              icon={Activity}
              tone="emerald"
            />
            <AdminStatCard
              label="PostgreSQL Database"
              value={data.database.status === 'connected' ? 'CONNECTED' : 'UNAVAILABLE'}
              subtext={`Query Latency: ${data.database.latencyMs ?? 'N/A'} ms`}
              icon={Database}
              tone={data.database.status === 'connected' ? 'emerald' : 'rose'}
            />
            <AdminStatCard
              label="Socket.IO Realtime"
              value={`${data.realtime.activeConnections} Sockets`}
              subtext={data.realtime.socketEnabled ? 'Socket server active' : 'Disabled'}
              icon={Wifi}
              tone="indigo"
            />
            <AdminStatCard
              label="Heap Memory Used"
              value={`${data.memory.heapUsedMb} MB`}
              subtext={`RSS: ${data.memory.rssMb} MB · Heap Total: ${data.memory.heapTotalMb} MB`}
              icon={HardDrive}
              tone="violet"
            />
            <AdminStatCard
              label="Reminder Scheduler"
              value={data.scheduler.reminderSchedulerActive ? 'ACTIVE' : 'STANDBY'}
              subtext={`Poll interval: ${Math.round(data.scheduler.reminderPollIntervalMs / 1000)}s`}
              icon={Activity}
              tone="indigo"
            />
            <AdminStatCard
              label="Cloudinary Storage"
              value={data.storage.liveCredentialsConfigured ? 'LIVE CONFIGURED' : 'MOCK FALLBACK'}
              subtext={
                data.storage.liveCredentialsConfigured
                  ? 'Signed upload & playback credentials present'
                  : 'Pending owner cloud credentials in backend/.env'
              }
              icon={Cloud}
              tone={data.storage.liveCredentialsConfigured ? 'emerald' : 'amber'}
            />
          </div>

          <Card className="border-slate-200 bg-white p-5 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span>Environment Mode</span>
              <AdminStatusBadge status="INFO" label={data.backend.environment.toUpperCase()} />
            </div>
            <p className="mt-2 text-slate-500">
              Connection strings, secret keys, and server filesystem paths are strictly redacted from administrative telemetry.
            </p>
          </Card>
        </div>
      ) : null}
    </QueryState>
  );
}
