import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, CalendarPlus, ExternalLink, Loader2 } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import {
  useCreateSessionMutation,
  useEligibleSessionArrangementsQuery,
} from '@/features/sessions/useSessionsQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import {
  detectLocalTimezone,
  getTimezoneOptions,
  isValidGoogleMeetUrlClient,
} from '@/utils/timezone';

const createSessionFormSchema = z.object({
  arrangementKey: z.string().min(1, 'Select a learning request or match'),
  skillId: z.string().min(1, 'Select the skill being taught'),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().max(1500).optional(),
  agenda: z.string().trim().max(2000).optional(),
  date: z.string().min(1, 'Select a session date'),
  startTime: z.string().min(1, 'Select a start time'),
  durationMinutes: z
    .number()
    .int()
    .min(15, 'Minimum duration is 15 minutes')
    .max(180, 'Maximum duration is 180 minutes'),
  timezone: z.string().min(2, 'Select a time zone'),
  meetingUrl: z
    .string()
    .trim()
    .refine(
      (val) => isValidGoogleMeetUrlClient(val),
      'Enter a Google Meet link like https://meet.google.com/abc-defg-hij'
    ),
});

type CreateSessionFormValues = z.infer<typeof createSessionFormSchema>;

const FIELD_ERROR = 'text-xs font-medium text-rose-600';

function getDefaultTomorrowDate(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const y = tomorrow.getFullYear();
  const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const d = String(tomorrow.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function CreateSessionPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefillLrId = searchParams.get('learningRequestId');
  const prefillMatchId = searchParams.get('matchId');
  const prefillSkillId = searchParams.get('skillId');

  const arrangementsQuery = useEligibleSessionArrangementsQuery();
  const createMutation = useCreateSessionMutation();
  const timezones = useMemo(() => getTimezoneOptions(), []);

  const form = useForm<CreateSessionFormValues>({
    resolver: zodResolver(createSessionFormSchema),
    defaultValues: {
      arrangementKey: '',
      skillId: prefillSkillId ?? '',
      title: '',
      description: '',
      agenda: '',
      date: getDefaultTomorrowDate(),
      startTime: '14:00',
      durationMinutes: 60,
      timezone: detectLocalTimezone(),
      meetingUrl: '',
    },
  });

  const selectedArrangementKey = useWatch({
    control: form.control,
    name: 'arrangementKey',
  });

  const arrangements = arrangementsQuery.data;

  // Build unified dropdown options
  const arrangementOptions = useMemo(() => {
    if (!arrangements) return [];
    const lrOpts = arrangements.learningRequests.map((r) => ({
      key: `lr:${r.id}`,
      type: 'lr' as const,
      id: r.id,
      label: `Learning request: ${r.skill.title} with ${r.partner.fullName} (${
        r.myRole === 'provider' ? 'teaching' : 'learning'
      })`,
      skills: [r.skill],
    }));
    const matchOpts = arrangements.matches.map((m) => ({
      key: `match:${m.id}`,
      type: 'match' as const,
      id: m.id,
      label: `Match with ${m.partner.fullName}: ${m.teachSkill.title} ↔ ${m.learnSkill.title}`,
      skills: [m.teachSkill, m.learnSkill],
    }));
    return [...lrOpts, ...matchOpts];
  }, [arrangements]);

  // Apply URL prefill once data loads
  useEffect(() => {
    if (!arrangementOptions.length || selectedArrangementKey) return;
    const matchKey = prefillLrId
      ? `lr:${prefillLrId}`
      : prefillMatchId
        ? `match:${prefillMatchId}`
        : arrangementOptions[0].key;
    const found = arrangementOptions.find((o) => o.key === matchKey) ?? arrangementOptions[0];
    if (found) {
      form.setValue('arrangementKey', found.key);
      const skillToPick = found.skills.find((s) => s.id === prefillSkillId) ?? found.skills[0];
      if (skillToPick) {
        form.setValue('skillId', skillToPick.id);
        if (!form.getValues('title')) {
          form.setValue('title', `${skillToPick.title} Session`);
        }
      }
    }
  }, [
    arrangementOptions,
    form,
    prefillLrId,
    prefillMatchId,
    prefillSkillId,
    selectedArrangementKey,
  ]);

  const activeOption = arrangementOptions.find((o) => o.key === selectedArrangementKey);

  const onSubmit = async (values: CreateSessionFormValues) => {
    const startDate = new Date(`${values.date}T${values.startTime}:00`);
    if (Number.isNaN(startDate.getTime())) {
      toast.error('Enter a valid date and start time');
      return;
    }
    const endDate = new Date(startDate.getTime() + values.durationMinutes * 60_000);
    const [kind, rawId] = values.arrangementKey.split(':');

    try {
      const created = await createMutation.mutateAsync({
        ...(kind === 'lr' ? { learningRequestId: rawId } : { matchId: rawId }),
        skillId: values.skillId,
        title: values.title,
        description: values.description || undefined,
        agenda: values.agenda || undefined,
        meetingPlatform: 'GOOGLE_MEET',
        meetingUrl: values.meetingUrl,
        scheduledStartAt: startDate.toISOString(),
        scheduledEndAt: endDate.toISOString(),
        timezone: values.timezone,
      });
      toast.success('Session invitation sent');
      navigate(`/dashboard/sessions/${created.id}`);
    } catch (err) {
      toast.error('Could not schedule the session', {
        description: extractApiErrorMessage(err),
      });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        back={{ to: '/dashboard/sessions', label: 'Back to sessions' }}
        title="Schedule a session"
        description="Pick a time, choose the skill and add a Google Meet link"
      />

      {arrangementsQuery.isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : arrangementsQuery.isError ? (
        <ErrorState
          title="Could not load your requests and matches"
          message={extractApiErrorMessage(arrangementsQuery.error)}
          onRetry={() => void arrangementsQuery.refetch()}
        />
      ) : arrangementOptions.length === 0 ? (
        <EmptyState
          title="Nothing to schedule yet"
          description="You can schedule a Google Meet session once a learning request or match is accepted"
          actionLabel="Explore matches"
          onAction={() => navigate('/dashboard/matches')}
        />
      ) : (
        <Card>
          <CardContent className="pt-6">
            {createMutation.isError && (
              <div
                className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
                role="alert"
              >
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-rose-700"
                />
                <div>
                  <p className="font-medium text-rose-950">Could not schedule the session</p>
                  <p className="mt-0.5">{extractApiErrorMessage(createMutation.error)}</p>
                </div>
              </div>
            )}

            <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="arrangementKey">Learning request or match</Label>
                <Select
                  id="arrangementKey"
                  {...form.register('arrangementKey', {
                    onChange: (e) => {
                      const next = arrangementOptions.find((o) => o.key === e.target.value);
                      if (next?.skills[0]) {
                        form.setValue('skillId', next.skills[0].id);
                      }
                    },
                  })}
                >
                  {arrangementOptions.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
                {form.formState.errors.arrangementKey && (
                  <p className={FIELD_ERROR}>{form.formState.errors.arrangementKey.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="skillId">Skill being taught</Label>
                <Select id="skillId" {...form.register('skillId')}>
                  {(activeOption?.skills ?? []).map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.title} ({skill.categoryName})
                    </option>
                  ))}
                </Select>
                {form.formState.errors.skillId && (
                  <p className={FIELD_ERROR}>{form.formState.errors.skillId.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="title">Session title</Label>
                <Input
                  id="title"
                  placeholder="e.g., React state and custom hooks"
                  {...form.register('title')}
                />
                {form.formState.errors.title && (
                  <p className={FIELD_ERROR}>{form.formState.errors.title.message}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" {...form.register('date')} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="startTime">Start time</Label>
                  <Input id="startTime" type="time" {...form.register('startTime')} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="durationMinutes">Duration (15–180 minutes)</Label>
                  <Input
                    id="durationMinutes"
                    type="number"
                    min={15}
                    max={180}
                    {...form.register('durationMinutes', { valueAsNumber: true })}
                  />
                  {form.formState.errors.durationMinutes && (
                    <p className={FIELD_ERROR}>{form.formState.errors.durationMinutes.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="timezone">Time zone</Label>
                  <Select id="timezone" {...form.register('timezone')}>
                    {timezones.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <Label htmlFor="meetingUrl">Google Meet link</Label>
                  <a
                    href="https://meet.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="create-google-meet-link"
                    className="inline-flex items-center gap-1 text-sm font-medium text-indigo-700 underline-offset-4 hover:underline"
                  >
                    Create a Google Meet link
                    <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 stroke-[1.5]" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </div>
                <Input
                  id="meetingUrl"
                  placeholder="https://meet.google.com/abc-defg-hij"
                  {...form.register('meetingUrl')}
                />
                {form.formState.errors.meetingUrl && (
                  <p className={FIELD_ERROR}>{form.formState.errors.meetingUrl.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  rows={2}
                  placeholder="Goals and expectations for this session"
                  {...form.register('description')}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="agenda">Agenda (optional)</Label>
                <Textarea
                  id="agenda"
                  rows={3}
                  placeholder="1. Concept walkthrough&#10;2. Live exercises&#10;3. Q&A and next steps"
                  {...form.register('agenda')}
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                <Button asChild type="button" variant="outline">
                  <Link to="/dashboard/sessions">Cancel</Link>
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="submit-create-session"
                >
                  {createMutation.isPending ? (
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                  ) : (
                    <CalendarPlus aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  )}
                  Send invitation
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
