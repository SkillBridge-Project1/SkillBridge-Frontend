import { useState } from 'react';
import { Save, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { QueryState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import {
  useAdminSettingsQuery,
  useUpdateAdminSettingsMutation,
} from '@/features/admin/useAdminQuery';
import type { PlatformSettingsDTO } from '@/types/admin.types';

export function AdminSettingsPage() {
  const { data, isLoading, isError, refetch } = useAdminSettingsQuery();
  const updateMutation = useUpdateAdminSettingsMutation();
  const [draft, setDraft] = useState<PlatformSettingsDTO | null>(null);
  const form = draft ?? data ?? null;

  const updateForm = (patch: Partial<PlatformSettingsDTO>) => {
    if (!form) return;
    setDraft({ ...form, ...patch });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    try {
      const updated = await updateMutation.mutateAsync({
        platformName: form.platformName,
        supportEmail: form.supportEmail,
        supportContactInfo: form.supportContactInfo,
        registrationEnabled: form.registrationEnabled,
        skillPostingEnabled: form.skillPostingEnabled,
        learningRequestsEnabled: form.learningRequestsEnabled,
        showPublicAnnouncements: form.showPublicAnnouncements,
        maxReportsBeforeAttention: Number(form.maxReportsBeforeAttention ?? 3),
        maxAdminCreditAdjustment: Number(form.maxAdminCreditAdjustment ?? 1000),
      });
      setDraft(updated);
      toast.success('Platform settings updated and recorded in audit log.');
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Unable to save platform settings.'
      );
    }
  };

  return (
    <QueryState isLoading={isLoading} isError={isError} onRetry={refetch} loadingMessage="Loading platform settings...">
      {form ? (
        <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
          <Card className="border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold text-slate-900">General Platform Identity & Support</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="set-name">Platform Display Name</Label>
                <Input
                  id="set-name"
                  required
                  value={form.platformName}
                  onChange={(e) => updateForm({ platformName: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="set-email">Support Email</Label>
                <Input
                  id="set-email"
                  type="email"
                  required
                  value={form.supportEmail}
                  onChange={(e) => updateForm({ supportEmail: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="set-contact">Support Contact Guidance</Label>
              <Textarea
                id="set-contact"
                rows={2}
                value={form.supportContactInfo ?? ''}
                onChange={(e) => updateForm({ supportContactInfo: e.target.value || null })}
                className="mt-1"
              />
            </div>
          </Card>

          <Card className="border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Live Feature Availability & Moderation Limits</h2>

            <div className="space-y-3 text-sm">
              {[
                {
                  key: 'registrationEnabled' as const,
                  label: 'Allow New Member Registrations',
                  desc: 'Enforced directly by POST /api/v1/auth/register.',
                },
                {
                  key: 'skillPostingEnabled' as const,
                  label: 'Allow Member Skill Posting',
                  desc: 'Enforced directly by POST /api/v1/skills.',
                },
                {
                  key: 'learningRequestsEnabled' as const,
                  label: 'Allow New Learning Requests',
                  desc: 'Enforced directly by POST /api/v1/learning-requests.',
                },
                {
                  key: 'showPublicAnnouncements' as const,
                  label: 'Display Public Announcements Banner',
                  desc: 'Controls unauthenticated homepage & public announcements.',
                },
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-3 hover:bg-slate-50"
                >
                  <div>
                    <p className="font-medium text-slate-900">{toggle.label}</p>
                    <p className="text-xs text-slate-500">{toggle.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(form[toggle.key])}
                    onChange={(e) => updateForm({ [toggle.key]: e.target.checked })}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                </label>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2 pt-2">
              <div>
                <Label htmlFor="set-reports-limit">Reports Threshold for Attention</Label>
                <Input
                  id="set-reports-limit"
                  type="number"
                  min={1}
                  max={50}
                  value={form.maxReportsBeforeAttention ?? 3}
                  onChange={(e) =>
                    updateForm({ maxReportsBeforeAttention: Number(e.target.value) })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="set-credit-limit">Max Single Admin Credit Adjustment</Label>
                <Input
                  id="set-credit-limit"
                  type="number"
                  min={10}
                  max={10000}
                  value={form.maxAdminCreditAdjustment ?? 1000}
                  onChange={(e) =>
                    updateForm({ maxAdminCreditAdjustment: Number(e.target.value) })
                  }
                  className="mt-1"
                />
              </div>
            </div>
          </Card>

          <Button
            type="submit"
            disabled={updateMutation.isPending}
            data-testid="save-platform-settings"
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Save className="mr-2 h-4 w-4" />
            {updateMutation.isPending ? 'Saving Settings...' : 'Save Platform Settings'}
          </Button>
        </form>
      ) : null}
    </QueryState>
  );
}
