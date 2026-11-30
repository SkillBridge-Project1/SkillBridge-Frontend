import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Film,
  Loader2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { useEligibleSessionArrangementsQuery } from '@/features/sessions/useSessionsQuery';
import { useMySkillsQuery } from '@/features/skills/useSkillsQuery';
import { useCompleteVideoUploadMutation } from '@/features/videos/useVideosQuery';
import { extractApiErrorMessage } from '@/lib/apiClient';
import {
  authorizeVideoUpload,
  uploadFileToCloudinaryDirect,
} from '@/services/videoService';
import type { VideoVisibility } from '@/types/video.types';
import { formatFileSize } from '@/utils/timezone';

const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
];
const MAX_CLIENT_VIDEO_BYTES = 100 * 1024 * 1024;

const uploadVideoFormSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  skillId: z.string().min(1, 'Select one of your active skills'),
  arrangementKey: z.string().optional(),
  visibility: z.enum(['PRIVATE', 'LEARNING_PARTICIPANTS', 'PUBLIC']),
});

type UploadFormValues = z.infer<typeof uploadVideoFormSchema>;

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
      setFileError('Unsupported file format. Choose MP4, WebM, MOV, or M4V.');
      return;
    }
    if (file.size <= 0 || file.size > MAX_CLIENT_VIDEO_BYTES) {
      setFileError('Video file must be under 100 MB.');
      return;
    }
    setSelectedFile(file);
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
  };

  const runUploadFlow = async (values: UploadFormValues, publishImmediately: boolean) => {
    if (!selectedFile) {
      setFileError('Please select a video file to upload.');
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
      toast.success(
        publishImmediately ? 'Learning video published cleanly!' : 'Learning video saved as draft.'
      );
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
      toast.error(msg);
    } finally {
      abortControllerRef.current = null;
    }
  };

  const isUploadingBusy =
    uploadPhase === 'authorizing' || uploadPhase === 'uploading' || uploadPhase === 'verifying';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/dashboard/videos">
            <ArrowLeft className="h-4 w-4" />
            Back to Video Library
          </Link>
        </Button>
      </div>

      {mySkillsQuery.isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : mySkillsQuery.isError ? (
        <ErrorState
          title="Could not load your active skills"
          message={extractApiErrorMessage(mySkillsQuery.error)}
          onRetry={() => void mySkillsQuery.refetch()}
        />
      ) : skills.length === 0 ? (
        <EmptyState
          title="Post an active skill first"
          description="You must own at least one active skill before uploading and sharing a learning video."
          actionLabel="Post a Skill"
          onAction={() => navigate('/dashboard/my-skills/create')}
        />
      ) : (
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Upload Learning Video
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Signed direct-to-Cloudinary upload with explicit visibility control and server asset verification.
            </p>
          </CardHeader>

          <CardContent className="space-y-5">
            {uploadError && (
              <div
                className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800"
                role="alert"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="font-bold">Upload could not be completed</p>
                  <p className="mt-0.5">{uploadError}</p>
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void form.handleSubmit((vals) => runUploadFlow(vals, publishMode))(e);
              }}
              className="space-y-5"
            >
              {/* Drag & Drop Picker */}
              <div>
                <Label>Video File (MP4, WebM, MOV, M4V — max 100 MB)</Label>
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
                  className={`mt-1.5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                    isDragging
                      ? 'border-indigo-500 bg-indigo-50/70'
                      : 'border-slate-200 bg-slate-50/70 hover:border-indigo-300'
                  }`}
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
                    <div className="flex items-center gap-3 text-left">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                        <Film className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{selectedFile.name}</p>
                        <p className="text-xs text-slate-500">
                          {formatFileSize(selectedFile.size)} &bull; {selectedFile.type}
                        </p>
                      </div>
                      {!isUploadingBusy && (
                        <button
                          type="button"
                          onClick={() => validateAndPickFile(null)}
                          aria-label="Remove selected file"
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="h-8 w-8 text-indigo-600" />
                      <p className="mt-2 text-sm font-semibold text-slate-800">
                        Drag and drop your lesson video here
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Choose Video File
                      </Button>
                    </>
                  )}
                </div>
                {fileError && <p className="mt-1.5 text-xs text-rose-600">{fileError}</p>}
              </div>

              <div>
                <Label htmlFor="videoTitle">Video Title</Label>
                <Input
                  id="videoTitle"
                  placeholder="e.g., Custom React Hooks Refactoring Walkthrough"
                  disabled={isUploadingBusy}
                  className="mt-1.5"
                  {...form.register('title')}
                />
                {form.formState.errors.title && (
                  <p className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="videoDescription">Description</Label>
                <Textarea
                  id="videoDescription"
                  rows={3}
                  disabled={isUploadingBusy}
                  placeholder="Summarize what learners will gain from this video..."
                  className="mt-1.5"
                  {...form.register('description')}
                />
                {form.formState.errors.description && (
                  <p className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="videoSkill">Related Skill (Owned)</Label>
                  <Select
                    id="videoSkill"
                    disabled={isUploadingBusy}
                    className="mt-1.5"
                    {...form.register('skillId')}
                  >
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <Label htmlFor="videoVisibility">Visibility</Label>
                  <Select
                    id="videoVisibility"
                    disabled={isUploadingBusy}
                    className="mt-1.5"
                    {...form.register('visibility')}
                  >
                    <option value="LEARNING_PARTICIPANTS">
                      Learning Participants (Restricted)
                    </option>
                    <option value="PRIVATE">Private (Only Me)</option>
                    <option value="PUBLIC">Public Learning Library</option>
                  </Select>
                </div>
              </div>

              {arrangementOptions.length > 0 && (
                <div>
                  <Label htmlFor="arrangementKey">
                    Link to Learning Arrangement (Recommended for Participant Sharing)
                  </Label>
                  <Select
                    id="arrangementKey"
                    disabled={isUploadingBusy}
                    className="mt-1.5"
                    {...form.register('arrangementKey')}
                  >
                    <option value="">None (Skill owner library only)</option>
                    {arrangementOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </Select>
                </div>
              )}

              {/* Real Upload Progress Bar */}
              {isUploadingBusy && (
                <div className="space-y-2 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-indigo-900">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {uploadPhase === 'authorizing'
                        ? 'Requesting signed upload authorization...'
                        : uploadPhase === 'uploading'
                          ? `Uploading directly to Cloudinary (${uploadProgress}%)`
                          : 'Verifying uploaded video asset on server...'}
                    </span>
                    {uploadPhase === 'uploading' && (
                      <button
                        type="button"
                        onClick={handleCancelUpload}
                        className="font-bold text-rose-600 hover:underline"
                      >
                        Cancel Upload
                      </button>
                    )}
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${uploadPhase === 'verifying' ? 100 : uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {uploadPhase === 'done' && (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Upload complete!
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <Button
                  type="submit"
                  variant="outline"
                  disabled={isUploadingBusy}
                  onClick={() => setPublishMode(false)}
                  data-testid="upload-save-draft"
                >
                  Save as Draft
                </Button>
                <Button
                  type="submit"
                  disabled={isUploadingBusy}
                  onClick={() => setPublishMode(true)}
                  data-testid="upload-publish-video"
                >
                  <UploadCloud className="h-4 w-4" />
                  Publish Video
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
