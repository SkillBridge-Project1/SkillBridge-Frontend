import { useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import {
  useAuthState,
  useChangePasswordMutation,
  useUpdateProfileMutation,
} from '@/features/auth/useAuth';

export function AdminProfileSecurityPage({ initialSection }: { initialSection?: 'profile' | 'security' }) {
  const { user } = useAuthState();
  const navigate = useNavigate();
  const updateProfile = useUpdateProfileMutation();
  const changePassword = useChangePasswordMutation();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [occupation, setOccupation] = useState(user?.occupation ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({ fullName, occupation: occupation || null });
      toast.success('Administrator profile updated.');
    } catch {
      toast.error('Unable to update profile.');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      toast.success('Password rotated. Please sign in again.');
      navigate('/admin/login', { replace: true });
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Password update failed.'
      );
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      {initialSection !== 'security' ? (
        <Card className="border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">Administrator Account Identity</h2>
          </div>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="adm-name">Full Name</Label>
                <Input id="adm-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="adm-role">Title / Role</Label>
                <Input id="adm-role" value={occupation} onChange={(e) => setOccupation(e.target.value)} placeholder="Platform Administrator" className="mt-1" />
              </div>
            </div>
            <p className="text-xs text-slate-500">Email: {user?.email} (Role: {user?.role})</p>
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? 'Saving...' : 'Update Profile'}
            </Button>
          </form>
        </Card>
      ) : null}

      <Card className="border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-900">Change Administrator Password</h2>
        </div>
        <p className="text-xs text-slate-500">
          Changing your password revokes all active refresh tokens and disconnects active sessions.
        </p>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <Label htmlFor="adm-cur-pw">Current Password</Label>
            <Input
              id="adm-cur-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="adm-new-pw">New Password</Label>
            <Input
              id="adm-new-pw"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1"
            />
          </div>
          <Button type="submit" disabled={changePassword.isPending} className="bg-indigo-600 text-white hover:bg-indigo-700">
            {changePassword.isPending ? 'Updating...' : 'Rotate Password'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
