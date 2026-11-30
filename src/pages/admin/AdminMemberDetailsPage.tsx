import { useState } from 'react';
import { ArrowLeft, ShieldAlert, UserCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { AdminReasonModal } from '@/components/admin/AdminReasonModal';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { QueryState } from '@/components/shared/QueryState';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  useAdminMemberCreditsQuery,
  useAdminMemberDetailsQuery,
  useReactivateMemberMutation,
  useSuspendMemberMutation,
} from '@/features/admin/useAdminQuery';
import { useAuthState } from '@/features/auth/useAuth';
import type { AdminCreditTransactionItem, AdminMemberItem } from '@/types/admin.types';
import { formatDateTime } from '@/utils/formatters';

interface MemberDetailPayload {
  member: AdminMemberItem;
  skills: Array<{
    id: string;
    title: string;
    skillType: string;
    moderationStatus: string;
    isActive: boolean;
    category: { name: string };
  }>;
  recentArrangements: Array<{
    id: string;
    status: string;
    creditCost: number;
    createdAt: string;
    skill: { title: string };
    learner: { fullName: string };
    provider: { fullName: string };
  }>;
  reportsAgainstMember: Array<{
    id: string;
    reason: string;
    description: string | null;
    status: string;
    createdAt: string;
  }>;
}

export function AdminMemberDetailsPage() {
  const { id = '' } = useParams();
  const { user: currentAdmin } = useAuthState();
  const { data, isLoading, isError, refetch } = useAdminMemberDetailsQuery(id);
  const { data: creditData } = useAdminMemberCreditsQuery(id, { page: 1, limit: 10 });
  const suspendMutation = useSuspendMemberMutation();
  const reactivateMutation = useReactivateMemberMutation();
  const [modalMode, setModalMode] = useState<'suspend' | 'reactivate' | null>(null);

  const detail = data as unknown as MemberDetailPayload | undefined;
  const txRows = ((creditData as { transactions?: AdminCreditTransactionItem[] } | undefined)?.transactions ?? []);

  const handleConfirm = async (reason: string) => {
    if (!detail || !modalMode) return;
    try {
      if (modalMode === 'suspend') {
        await suspendMutation.mutateAsync({ id: detail.member.id, reason });
        toast.success('Member account suspended cleanly.');
      } else {
        await reactivateMutation.mutateAsync({ id: detail.member.id, reason });
        toast.success('Member account reactivated cleanly.');
      }
      setModalMode(null);
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Action failed.'
      );
    }
  };

  return (
    <QueryState
      isLoading={isLoading}
      isError={isError || !detail}
      onRetry={refetch}
      loadingMessage="Loading member profile & governance history..."
    >
      {detail ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/admin/members" className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700">
              <ArrowLeft className="h-4 w-4" /> Back to Members
            </Link>

            {detail.member.id !== currentAdmin?.id ? (
              detail.member.accountStatus === 'ACTIVE' ? (
                <Button
                  type="button"
                  onClick={() => setModalMode('suspend')}
                  className="bg-rose-600 text-white hover:bg-rose-700"
                >
                  <ShieldAlert className="mr-1.5 h-4 w-4" /> Suspend Member
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => setModalMode('reactivate')}
                  className="bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <UserCheck className="mr-1.5 h-4 w-4" /> Reactivate Member
                </Button>
              )
            ) : null}
          </div>

          <Card className="border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <UserAvatar fullName={detail.member.fullName} avatarUrl={detail.member.avatarUrl} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900">{detail.member.fullName}</h2>
                    <AdminStatusBadge status={detail.member.role} />
                    <AdminStatusBadge status={detail.member.accountStatus} />
                  </div>
                  <p className="mt-0.5 text-sm text-slate-600">{detail.member.email}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Joined {formatDateTime(detail.member.createdAt)} · Teaching Rating:{' '}
                    {detail.member.teachingAvgRating ?? 'Unrated'} ({detail.member.teachingReviewCount}) · Learning Rating:{' '}
                    {detail.member.learningAvgRating ?? 'Unrated'} ({detail.member.learningReviewCount})
                  </p>
                </div>
              </div>

              <div className="flex gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
                <div>
                  <p className="text-xs text-slate-500">Available</p>
                  <p className="text-lg font-bold text-slate-900">{detail.member.creditBalance}</p>
                </div>
                <div className="border-l border-slate-200 pl-4">
                  <p className="text-xs text-slate-500">Reserved</p>
                  <p className="text-lg font-bold text-amber-700">{detail.member.reservedCredits}</p>
                </div>
              </div>
            </div>

            {detail.member.suspensionReason ? (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                <strong>Suspension Reason:</strong> {detail.member.suspensionReason}
              </div>
            ) : null}
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">Member Skills ({detail.skills.length})</h3>
              <div className="mt-3 space-y-2">
                {detail.skills.length === 0 ? (
                  <p className="text-xs text-slate-500">No posted skills.</p>
                ) : (
                  detail.skills.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5 text-xs">
                      <div>
                        <Link to={`/admin/skills/${s.id}`} className="font-semibold text-indigo-600 hover:underline">
                          {s.title}
                        </Link>
                        <p className="text-slate-500">
                          {s.category.name} · {s.skillType}
                        </p>
                      </div>
                      <AdminStatusBadge status={s.moderationStatus} />
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="border-slate-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-slate-900">Reports Against Member ({detail.reportsAgainstMember.length})</h3>
              <div className="mt-3 space-y-2">
                {detail.reportsAgainstMember.length === 0 ? (
                  <p className="text-xs text-slate-500">No abuse reports targeting this account.</p>
                ) : (
                  detail.reportsAgainstMember.map((r) => (
                    <div key={r.id} className="flex items-start justify-between rounded-lg border border-slate-100 p-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">{r.reason}</p>
                        {r.description ? <p className="mt-0.5 text-slate-600">{r.description}</p> : null}
                      </div>
                      <AdminStatusBadge status={r.status} />
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          <Card className="border-slate-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-slate-900">Recent Credit Ledger Entries</h3>
            <div className="mt-3 space-y-2">
              {txRows.length === 0 ? (
                <p className="text-xs text-slate-500">No credit transactions recorded.</p>
              ) : (
                txRows.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between border-b border-slate-100 pb-2 text-xs last:border-0">
                    <div>
                      <span className="font-semibold text-slate-800">{tx.transactionType}</span>
                      <p className="text-slate-500">{tx.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-semibold text-slate-900">{tx.amount}</p>
                      <p className="text-[11px] text-slate-400">{formatDateTime(tx.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <AdminReasonModal
            open={Boolean(modalMode)}
            title={modalMode === 'suspend' ? 'Suspend Member Account' : 'Reactivate Member Account'}
            description={
              modalMode === 'suspend'
                ? 'Member access and active sessions will be revoked immediately.'
                : 'Restore member access to SkillBridge.'
            }
            confirmLabel={modalMode === 'suspend' ? 'Confirm Suspend' : 'Confirm Reactivate'}
            confirmTone={modalMode === 'suspend' ? 'danger' : 'primary'}
            requireReason={modalMode === 'suspend'}
            isPending={suspendMutation.isPending || reactivateMutation.isPending}
            onClose={() => setModalMode(null)}
            onConfirm={handleConfirm}
          />
        </div>
      ) : null}
    </QueryState>
  );
}
