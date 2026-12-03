import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Film, Loader2, UploadCloud, X } from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { MetaDot } from '@/components/shared/MetaDot';
import { EmptyState, ErrorState } from '@/components/shared/QueryState';
import { Button } from '@/components/ui/Button';
import { Card, CardDescription, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { useEligibleSessionArrangementsQuery } from '@/features/sessions/useSessionsQuery';
import { useMySkillsQuery } from '@/features/skills/useSkillsQuery';
import { useCompleteVideoUploadMutation } from '@/features/videos/useVideosQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import { authorizeVideoUpload, uploadFileToCloudinaryDirect } from '@/services/videoService';
import type { VideoVisibility } from '@/types/video.types';
import { formatFileSize } from '@/utils/timezone';

const ALLOWED_VIDEO_MIME_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v'];
const MAX_CLIENT_VIDEO_BYTES = 100 * 1024 * 1024;

const uploadVideoFormSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  skillId: z.string().min(1, 'Select one of your active skills'),
  arrangementKey: z.string().optional(),
  visibility: z.enum(['PRIVATE', 'LEARNING_PARTICIPANTS', 'PUBLIC']),
});

type UploadFormValues = z.infer<typeof uploadVideoFormSchema>;

const FIELD_ERROR = 'text-xs font-medium text-rose-600';

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 p-6">
      <div>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </div>
      {children}
    </section>
  );
}

export function VideoUploadPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefillSkillId = searchParams.get('skillId') ?? '';
  const prefillLrId = searchParams.get('learningRequestId') ?? '';
  const prefillMatchId = searchParams.get('matchId') ?? '';
  const prefillSessionId = searchParams.get('sessionId') ?? '';

  const mySkillsQuery = useMySkillsQuery({ status: 'active', limit: 50 });
  const arrangementsQuery = useEligibleSessionArrangementsQuery();
  const completeMutation = useCompleteVideoUploadMutation();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadPhase, setUploadPhase] = useState<
    'idle' | 'authorizing' | 'uploading' | 'verifying' | 'done' | 'error'
  >('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [publishMode, setPublishMode] = useState<boolean>(true);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadVideoFormSchema),
    defaultValues: {
      title: '',
      description: '',
      skillId: prefillSkillId,
      arrangementKey: prefillLrId
        ? `lr:${prefillLrId}`
        : prefillMatchId
          ? `match:${prefillMatchId}`
          : '',
      visibility: 'LEARNING_PARTICIPANTS',
    },
  });

  const skills = useMemo(() => mySkillsQuery.data?.skills ?? [], [mySkillsQuery.data?.skills]);
  const selectedSkillId = useWatch({ control: form.control, name: 'skillId' });

  useEffect(() => {
    if (skills.length > 0 && !selectedSkillId) {
      form.setValue('skillId', prefillSkillId || skills[0].id);
    }
  }, [form, prefillSkillId, selectedSkillId, skills]);

  const arrangementOptions = useMemo(() => {
    const data = arrangementsQuery.data;
    if (!data) return [];
    return [
      ...data.learningRequests.map((r) => ({
        key: `lr:${r.id}`,
        label: `Request: ${r.skill.title} (${r.partner.fullName})`,
      })),
      ...data.matches.map((m) => ({
        key: `match:${m.id}`,
        label: `Match with ${m.partner.fullName}`,
      })),
    ];
  }, [arrangementsQuery.data]);

  const validateAndPickFile = (file: File | null) => {
    setFileError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!ALLOWED_VIDEO_MIME_TYPES.includes(file.type)) {
      setFileError('Choose an MP4, WebM, MOV or M4V file');
      return;
    }
    if (file.size <= 0 || file.size > MAX_CLIENT_VIDEO_BYTES) {
      setFileError('Choose a video under 100 MB');
      return;
    }
    setSelectedFile(file);
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
  };

  const runUploadFlow = async (values: UploadFormValues, publishImmediately: boolean) => {
    if (!selectedFile) {
      setFileError('Choose a video file to upload');
      return;
    }

    setUploadError(null);
    setUploadProgress(0);
    setUploadPhase('authorizing');

    const [kind, rawId] = (values.arrangementKey ?? '').split(':');
    let authorizedVideoId: string | null = null;

    try {
      const auth = await authorizeVideoUpload({
        title: values.title,
        description: values.description,
        skillId: values.skillId,
        ...(kind === 'lr' && rawId ? { learningRequestId: rawId } : {}),
        ...(kind === 'match' && rawId ? { matchId: rawId } : {}),
        ...(prefillSessionId ? { sessionId: prefillSessionId } : {}),
        visibility: values.visibility as VideoVisibility,
        fileName: selectedFile.name,
        mimeType: selectedFile.type,
        fileSizeBytes: selectedFile.size,
      });
      authorizedVideoId = auth.videoId;

      setUploadPhase('uploading');
      const controller = new AbortController();
      abortControllerRef.current = controller;

      await uploadFileToCloudinaryDirect({
        auth,
        file: selectedFile,
        signal: controller.signal,
        onProgress: (pct) => setUploadProgress(pct),
      });

      setUploadPhase('verifying');
      const finalized = await completeMutation.mutateAsync({
        videoId: auth.videoId,
        publishImmediately,
      });

      setUploadPhase('done');
      toast.success(publishImmediately ? 'Video published' : 'Video saved as a draft');
      navigate(`/dashboard/videos/${finalized.id}`);
    } catch (err) {
      const msg = extractApiErrorMessage(err);
      if (authorizedVideoId) {
        void completeMutation
          .mutateAsync({
            videoId: authorizedVideoId,
            markFailed: true,
            failureReason: msg,
          })
          .catch(() => {});
      }
      setUploadPhase('error');
      setUploadError(msg);
      toast.error('Could not upload the video', { description: msg });
    } finally {
      abortControllerRef.current = null;
    }
  };

  const isUploadingBusy =
    uploadPhase === 'authorizing' || uploadPhase === 'uploading' || uploadPhase === 'verifying';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        back={{ to: '/dashboard/videos', label: 'Back to learning videos' }}
        title="Upload a video"
        description="Share a recorded lesson and choose who can watch it"
      />

      {mySkillsQuery.isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : mySkillsQuery.isError ? (
        <ErrorState
          title="Could not load your skills"
          message={extractApiErrorMessage(mySkillsQuery.error)}
          onRetry={() => void mySkillsQuery.refetch()}
        />
      ) : skills.length === 0 ? (
        <EmptyState
          title="Post a skill first"
          description="Every video belongs to one of your active skills, so you need one before uploading"
          actionLabel="Post a skill"
          onAction={() => navigate('/dashboard/my-skills/create')}
        />
      ) : (
        <Card>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void form.handleSubmit((vals) => runUploadFlow(vals, publishMode))(e);
            }}
            className="divide-y divide-ink-strong/8"
          >
            <FormSection title="Video file" description="MP4, WebM, MOV or M4V, up to 100 MB">
              <div className="space-y-1.5">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0] ?? null;
                    validateAndPickFile(file);
                  }}
                  className={cn(
                    'flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors duration-150 ease-out-soft',
                    isDragging
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-ink-strong/15 hover:border-ink-strong/25'
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                    disabled={isUploadingBusy}
                    onChange={(e) => validateAndPickFile(e.target.files?.[0] ?? null)}
                    className="hidden"
                    data-testid="video-file-input"
                  />

                  {selectedFile ? (
                    <div className="flex w-full max-w-md items-center gap-3 text-left">
                      <Film
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 stroke-[1.5] text-ink-faint"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink-strong">
                          {selectedFile.name}
                        </p>
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-faint">
                          <span className="tabular-nums">{formatFileSize(selectedFile.size)}</span>
                          <MetaDot />
                          <span>{selectedFile.type}</span>
                        </p>
                      </div>
                      {!isUploadingBusy && (
                        <button
                          type="button"
                          onClick={() => validateAndPickFile(null)}
                          aria-label="Remove selected file"
                          className="shrink-0 cursor-pointer rounded-lg p-1.5 text-ink-faint transition-colors duration-150 ease-out-soft hover:bg-paper-raised hover:text-ink-strong"
                        >
                          <X aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <UploadCloud
                        aria-hidden="true"
                        className="h-6 w-6 stroke-[1.5] text-ink-faint"
                      />
                      <p className="mt-3 text-sm text-ink-strong">Drag and drop your video here</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Choose a file
                      </Button>
                    </>
                  )}
                </div>
                {fileError && <p className={FIELD_ERROR}>{fileError}</p>}
              </div>
            </FormSection>

            <FormSection title="Details">
              <div className="space-y-1.5">
                <Label htmlFor="videoTitle">Title</Label>
                <Input
                  id="videoTitle"
                  placeholder="Refactoring custom React hooks"
                  disabled={isUploadingBusy}
                  {...form.register('title')}
                />
                {form.formState.errors.title && (
                  <p className={FIELD_ERROR}>{form.formState.errors.title.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="videoDescription">Description</Label>
                <Textarea
                  id="videoDescription"
                  rows={3}
                  disabled={isUploadingBusy}
                  placeholder="What learners will get from this video"
                  {...form.register('description')}
                />
                {form.formState.errors.description && (
                  <p className={FIELD_ERROR}>{form.formState.errors.description.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="videoSkill">Skill</Label>
                <Select id="videoSkill" disabled={isUploadingBusy} {...form.register('skillId')}>
                  {skills.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>
              </div>
            </FormSection>

            <FormSection
              title="Who can watch"
              description="Public videos appear in the public library for anyone to watch. Participants-only videos are for the people in the linked request, match or session, and private videos are just for you."
            >
              <div className="space-y-1.5">
                <Label htmlFor="videoVisibility">Visibility</Label>
                <Select
                  id="videoVisibility"
                  disabled={isUploadingBusy}
                  {...form.register('visibility')}
                >
                  <option value="LEARNING_PARTICIPANTS">Participants only</option>
                  <option value="PRIVATE">Private</option>
                  <option value="PUBLIC">Public</option>
                </Select>
              </div>

              {arrangementOptions.length > 0 && (
                <div className="space-y-1.5">
                  <Label htmlFor="arrangementKey">Linked request or match</Label>
                  <Select
                    id="arrangementKey"
                    disabled={isUploadingBusy}
                    {...form.register('arrangementKey')}
                  >
                    <option value="">None</option>
                    {arrangementOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </Select>
                  <p className="text-xs text-ink-faint">Recommended for participants-only videos</p>
                </div>
              )}
            </FormSection>

            <div className="space-y-4 p-6">
              {isUploadingBusy && (
                <div className="space-y-3 rounded-xl border border-ink-strong/10 bg-paper-raised/50 px-4 py-3 text-sm text-ink-soft">
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-2">
                      <Loader2
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 animate-spin text-ink-faint"
                      />
                      {uploadPhase === 'authorizing' ? (
                        'Preparing the upload…'
                      ) : uploadPhase === 'uploading' ? (
                        <span>
                          Uploading… <span className="tabular-nums">{uploadProgress}%</span>
                        </span>
                      ) : (
                        'Checking the upload…'
                      )}
                    </p>
                    {uploadPhase === 'uploading' && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleCancelUpload}
                        className="-my-1.5 -mr-2 text-rose-700 hover:bg-rose-50 hover:text-rose-700"
                      >
                        Cancel upload
                      </Button>
                    )}
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-ink-strong/8">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-[width] duration-300 ease-out-soft"
                      style={{ width: `${uploadPhase === 'verifying' ? 100 : uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {uploadPhase === 'done' && (
                <p className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-emerald-700"
                  />
                  Upload complete
                </p>
              )}

              {uploadError && (
                <div
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
                  role="alert"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-rose-700"
                  />
                  <div className="min-w-0">
                    <p className="font-medium">Could not upload the video</p>
                    <p className="mt-0.5 wrap-break-word">{uploadError}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  type="submit"
                  variant="outline"
                  disabled={isUploadingBusy}
                  onClick={() => setPublishMode(false)}
                  data-testid="upload-save-draft"
                >
                  Save as draft
                </Button>
                <Button
                  type="submit"
                  disabled={isUploadingBusy}
                  onClick={() => setPublishMode(true)}
                  data-testid="upload-publish-video"
                >
                  <UploadCloud aria-hidden="true" className="h-4 w-4 stroke-[1.5]" />
                  Publish video
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
