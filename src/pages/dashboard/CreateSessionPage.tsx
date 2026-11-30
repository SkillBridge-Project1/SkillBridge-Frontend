import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarPlus,
  ExternalLink,
  Loader2,
  Video,
} from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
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
  arrangementKey: z.string().min(1, 'Select an eligible learning arrangement'),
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
  timezone: z.string().min(2, 'Timezone is required'),
  meetingUrl: z
    .string()
    .trim()
    .refine(
      (val) => isValidGoogleMeetUrlClient(val),
      'Enter a valid Google Meet HTTPS URL (e.g., https://meet.google.com/abc-defg-hij)'
    ),
});

type CreateSessionFormValues = z.infer<typeof createSessionFormSchema>;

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
      label: `Learning Request: ${r.skill.title} with ${r.partner.fullName} (${r.myRole})`,
      skills: [r.skill],
    }));
    const matchOpts = arrangements.matches.map((m) => ({
      key: `match:${m.id}`,
      type: 'match' as const,
      id: m.id,
      label: `Reciprocal Match with ${m.partner.fullName} (${m.teachSkill.title} <-> ${m.learnSkill.title})`,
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
    const found =
      arrangementOptions.find((o) => o.key === matchKey) ?? arrangementOptions[0];
    if (found) {
      form.setValue('arrangementKey', found.key);
      const skillToPick =
        found.skills.find((s) => s.id === prefillSkillId) ?? found.skills[0];
      if (skillToPick) {
        form.setValue('skillId', skillToPick.id);
        if (!form.getValues('title')) {
          form.setValue('title', `${skillToPick.title} Session`);
        }
      }
    }
  }, [arrangementOptions, form, prefillLrId, prefillMatchId, prefillSkillId, selectedArrangementKey]);

  const activeOption = arrangementOptions.find((o) => o.key === selectedArrangementKey);

  const onSubmit = async (values: CreateSessionFormValues) => {
    const startDate = new Date(`${values.date}T${values.startTime}:00`);
    if (Number.isNaN(startDate.getTime())) {
      toast.error('Please enter a valid date and start time.');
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
      toast.success('Session invitation sent!');
      navigate(`/dashboard/sessions/${created.id}`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/sessions">
            <ArrowLeft className="h-4 w-4" />
            Back to Sessions
          </Link>
        </Button>
      </div>

      {arrangementsQuery.isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : arrangementsQuery.isError ? (
        <ErrorState
          title="Could not load eligible arrangements"
          message={extractApiErrorMessage(arrangementsQuery.error)}
          onRetry={() => void arrangementsQuery.refetch()}
        />
      ) : arrangementOptions.length === 0 ? (
        <EmptyState
          title="No eligible learning arrangements yet"
          description="Accept a learning request or establish a mutually accepted reciprocal match before scheduling a live Google Meet session."
          actionLabel="Explore Matches"
          onAction={() => navigate('/dashboard/matches')}
        />
      ) : (
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Schedule a Learning Session
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Propose a live peer session, select the taught skill and timezone, and attach a validated Google Meet link.
            </p>
          </CardHeader>

          <CardContent>
            {createMutation.isError && (
              <div
                className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800"
                role="alert"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="font-bold">Could not schedule session</p>
                  <p className="mt-0.5">{extractApiErrorMessage(createMutation.error)}</p>
                </div>
              </div>
            )}

            <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="space-y-5">
              <div>
                <Label htmlFor="arrangementKey">Eligible Learning Arrangement</Label>
                <Select
                  id="arrangementKey"
                  className="mt-1.5"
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
                  <p className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.arrangementKey.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="skillId">Skill Taught in This Session</Label>
                <Select id="skillId" className="mt-1.5" {...form.register('skillId')}>
                  {(activeOption?.skills ?? []).map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {skill.title} ({skill.categoryName})
                    </option>
                  ))}
                </Select>
                {form.formState.errors.skillId && (
                  <p className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.skillId.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="title">Session Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., React State & Custom Hooks Deep Dive"
                  className="mt-1.5"
                  {...form.register('title')}
                />
                {form.formState.errors.title && (
                  <p className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" className="mt-1.5" {...form.register('date')} />
                </div>
                <div>
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    className="mt-1.5"
                    {...form.register('startTime')}
                  />
                </div>
                <div>
                  <Label htmlFor="durationMinutes">Duration (Minutes: 15–180)</Label>
                  <Input
                    id="durationMinutes"
                    type="number"
                    min={15}
                    max={180}
                    className="mt-1.5"
                    {...form.register('durationMinutes', { valueAsNumber: true })}
                  />
                  {form.formState.errors.durationMinutes && (
                    <p className="mt-1 text-xs text-rose-600">
                      {form.formState.errors.durationMinutes.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="timezone">Timezone (IANA)</Label>
                  <Select id="timezone" className="mt-1.5" {...form.register('timezone')}>
                    {timezones.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Google Meet Integration */}
              <div className="space-y-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2">
                    <Video className="h-4 w-4 text-indigo-600" />
                    <span className="text-sm font-bold text-slate-900">
                      Google Meet Conference Link
                    </span>
                  </div>
                  <a
                    href="https://meet.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="create-google-meet-link"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    Create Google Meet Link
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div>
                  <Label htmlFor="meetingUrl">Validated Meeting URL</Label>
                  <Input
                    id="meetingUrl"
                    placeholder="https://meet.google.com/abc-defg-hij"
                    className="mt-1.5 bg-white"
                    {...form.register('meetingUrl')}
                  />
                  {form.formState.errors.meetingUrl && (
                    <p className="mt-1 text-xs text-rose-600">
                      {form.formState.errors.meetingUrl.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  rows={2}
                  placeholder="Goals and expectations for this learning session..."
                  className="mt-1.5"
                  {...form.register('description')}
                />
              </div>

              <div>
                <Label htmlFor="agenda">Session Agenda (Optional)</Label>
                <Textarea
                  id="agenda"
                  rows={3}
                  placeholder="1. Concept walkthrough&#10;2. Live exercises&#10;3. Q&A and next steps"
                  className="mt-1.5"
                  {...form.register('agenda')}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button asChild type="button" variant="outline">
                  <Link to="/dashboard/sessions">Cancel</Link>
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="submit-create-session"
                >
                  {createMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CalendarPlus className="h-4 w-4" />
                  )}
                  Send Session Invitation
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
