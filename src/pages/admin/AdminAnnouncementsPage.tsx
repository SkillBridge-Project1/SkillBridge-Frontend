import { useState } from 'react';
import { Archive, Megaphone, Send } from 'lucide-react';
import { toast } from 'sonner';
import { AdminDataTable, type AdminColumn } from '@/components/admin/AdminDataTable';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import {
  useAdminAnnouncementActions,
  useAdminAnnouncementsQuery,
} from '@/features/admin/useAdminQuery';
import type {
  AnnouncementAudience,
  AnnouncementItem,
  AnnouncementSeverity,
} from '@/types/admin.types';
import { formatDateTime } from '@/utils/formatters';

export function AdminAnnouncementsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [severity, setSeverity] = useState<AnnouncementSeverity>('INFO');
  const [audience, setAudience] = useState<AnnouncementAudience>('ALL');
  const [expiresAt, setExpiresAt] = useState('');

  const { data, isLoading, isError, refetch } = useAdminAnnouncementsQuery({
    page,
    limit: 15,
    ...(status ? { status } : {}),
  });
  const actions = useAdminAnnouncementActions();

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setSeverity('INFO');
    setAudience('ALL');
    setExpiresAt('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      content,
      severity,
      audience,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
    };
    try {
      if (editingId) {
        await actions.update.mutateAsync({ id: editingId, payload });
        toast.success('Announcement draft updated.');
      } else {
        await actions.create.mutateAsync(payload);
        toast.success('Announcement draft created.');
      }
      reset();
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Failed to save announcement.'
      );
    }
  };

  const columns: AdminColumn<AnnouncementItem>[] = [
    {
      key: 'title',
      header: 'Announcement',
      render: (a) => (
        <div className="max-w-sm text-xs">
          <p className="font-semibold text-slate-900">{a.title}</p>
          <p className="line-clamp-2 text-slate-600">{a.content}</p>
        </div>
      ),
    },
    {
      key: 'meta',
      header: 'Severity / Audience',
      render: (a) => (
        <div className="flex flex-wrap gap-1">
          <AdminStatusBadge status={a.severity} />
          <AdminStatusBadge status="INFO" label={a.audience} />
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => <AdminStatusBadge status={a.status} />,
    },
    {
      key: 'reads',
      header: 'Reads',
      render: (a) => <span className="text-xs font-semibold">{a.readCount ?? 0}</span>,
    },
    {
      key: 'dates',
      header: 'Created / Expires',
      render: (a) => (
        <div className="text-[11px] text-slate-500">
          <p>{formatDateTime(a.createdAt)}</p>
          {a.expiresAt ? <p>Exp: {formatDateTime(a.expiresAt)}</p> : null}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (a) => (
        <div className="flex flex-wrap gap-1.5">
          {a.status !== 'ARCHIVED' ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditingId(a.id);
                setTitle(a.title);
                setContent(a.content);
                setSeverity(a.severity);
                setAudience(a.audience);
                setExpiresAt(a.expiresAt ? a.expiresAt.slice(0, 16) : '');
              }}
            >
              Edit
            </Button>
          ) : null}
          {a.status === 'DRAFT' ? (
            <Button
              size="sm"
              data-testid={`publish-announcement-${a.id}`}
              onClick={() =>
                actions.publish.mutate(a.id, {
                  onSuccess: () => toast.success('Announcement published to active audience.'),
                })
              }
            >
              <Send className="mr-1 h-3.5 w-3.5" /> Publish
            </Button>
          ) : null}
          {a.status !== 'ARCHIVED' ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                actions.archive.mutate(a.id, {
                  onSuccess: () => toast.success('Announcement archived.'),
                })
              }
            >
              <Archive className="mr-1 h-3.5 w-3.5" /> Archive
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="border-slate-200 bg-white p-5 shadow-xs lg:col-span-1">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">
            {editingId ? 'Edit Announcement' : 'Draft Announcement'}
          </h2>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-3">
          <div>
            <Label htmlFor="ann-title">Title</Label>
            <Input
              id="ann-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Platform maintenance notice"
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="ann-severity">Severity</Label>
              <Select
                id="ann-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as AnnouncementSeverity)}
                className="mt-1"
              >
                <option value="INFO">Info</option>
                <option value="SUCCESS">Success</option>
                <option value="WARNING">Warning</option>
                <option value="IMPORTANT">Important</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="ann-audience">Audience</Label>
              <Select
                id="ann-audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value as AnnouncementAudience)}
                className="mt-1"
              >
                <option value="ALL">All Signed-In Users</option>
                <option value="MEMBERS">Members Only</option>
                <option value="PUBLIC">Public & Homepage</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="ann-expires">Optional Expiration</Label>
            <Input
              id="ann-expires"
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="ann-content">Message</Label>
            <Textarea
              id="ann-content"
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write clear plain-text announcement content..."
              className="mt-1"
            />
          </div>

          <div className="flex gap-2">
            <Button
              type="submit"
              data-testid="save-announcement-draft"
              disabled={actions.create.isPending || actions.update.isPending}
            >
              {editingId ? 'Save Changes' : 'Create Draft'}
            </Button>
            {editingId ? (
              <Button type="button" variant="outline" onClick={reset}>
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      <div className="space-y-4 lg:col-span-2">
        <Card className="border-slate-200 bg-white p-4">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Announcement Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        </Card>

        <AdminDataTable
          columns={columns}
          rows={data?.items ?? []}
          rowKey={(a) => a.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          meta={data?.meta}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
