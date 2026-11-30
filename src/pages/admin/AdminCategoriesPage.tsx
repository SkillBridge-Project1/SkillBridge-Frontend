import { useState } from 'react';
import { Pencil, Plus, Power } from 'lucide-react';
import { toast } from 'sonner';
import { AdminDataTable, type AdminColumn } from '@/components/admin/AdminDataTable';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import {
  useAdminCategoriesQuery,
  useAdminCategoryMutations,
} from '@/features/admin/useAdminQuery';
import type { AdminCategoryItem } from '@/types/admin.types';

export function AdminCategoriesPage() {
  const { data: categories = [], isLoading, isError, refetch } = useAdminCategoriesQuery();
  const { createCategory, updateCategory, toggleCategoryStatus } = useAdminCategoryMutations();

  const [editing, setEditing] = useState<AdminCategoryItem | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('Code');
  const [sortOrder, setSortOrder] = useState(0);

  const resetForm = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
    setIcon('Code');
    setSortOrder(0);
  };

  const startEdit = (cat: AdminCategoryItem) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setIcon(cat.icon);
    setSortOrder(cat.sortOrder);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateCategory.mutateAsync({
          id: editing.id,
          payload: { name, slug, description, icon, sortOrder: Number(sortOrder) },
        });
        toast.success(`Category "${name}" updated cleanly.`);
      } else {
        await createCategory.mutateAsync({
          name,
          slug,
          description,
          icon,
          sortOrder: Number(sortOrder),
          isActive: true,
        });
        toast.success(`Category "${name}" created cleanly.`);
      }
      resetForm();
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Unable to save category.'
      );
    }
  };

  const columns: AdminColumn<AdminCategoryItem>[] = [
    {
      key: 'name',
      header: 'Category',
      render: (c) => (
        <div>
          <p className="font-semibold text-slate-900">{c.name}</p>
          <p className="font-mono text-xs text-slate-500">/{c.slug} · icon: {c.icon}</p>
        </div>
      ),
    },
    {
      key: 'order',
      header: 'Order',
      render: (c) => <span className="text-xs text-slate-700">{c.sortOrder}</span>,
    },
    {
      key: 'skills',
      header: 'Skills',
      render: (c) => <span className="text-xs font-semibold text-slate-800">{c.skillCount}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => <AdminStatusBadge status={c.isActive ? 'ACTIVE' : 'DEACTIVATED'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => startEdit(c)}>
            <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={toggleCategoryStatus.isPending}
            onClick={() =>
              toggleCategoryStatus.mutate(
                { id: c.id, isActive: !c.isActive },
                { onSuccess: () => toast.success(`Category ${c.isActive ? 'deactivated' : 'activated'}.`) }
              )
            }
          >
            <Power className="mr-1 h-3.5 w-3.5" /> {c.isActive ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="border-slate-200 bg-white p-5 shadow-xs lg:col-span-1">
        <h2 className="text-base font-semibold text-slate-900">
          {editing ? `Edit Category: ${editing.name}` : 'Create Skill Category'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <Label htmlFor="cat-name">Category Name</Label>
            <Input
              id="cat-name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editing) {
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '')
                  );
                }
              }}
              placeholder="Cloud Infrastructure"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="cat-slug">Unique Slug</Label>
            <Input
              id="cat-slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="cloud-infrastructure"
              className="mt-1 font-mono text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="cat-icon">Icon Name</Label>
              <Input id="cat-icon" required value={icon} onChange={(e) => setIcon(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="cat-order">Display Order</Label>
              <Input
                id="cat-order"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="cat-desc">Description</Label>
            <Textarea
              id="cat-desc"
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the skills covered in this category..."
              className="mt-1"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="submit"
              data-testid="admin-category-submit"
              disabled={createCategory.isPending || updateCategory.isPending}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              {editing ? 'Update Category' : 'Create Category'}
            </Button>
            {editing ? (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      <div className="lg:col-span-2">
        <AdminDataTable
          columns={columns}
          rows={categories}
          rowKey={(c) => c.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
        />
      </div>
    </div>
  );
}
