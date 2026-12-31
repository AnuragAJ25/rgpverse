'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { UserPlus, Loader2, ShieldAlert } from 'lucide-react';
import type { AdminProfile } from '@/types/database';

export function SubAdminManagerClient({
  initialSubAdmins,
}: {
  initialSubAdmins: AdminProfile[];
}) {
  const [subAdmins, setSubAdmins] = useState<AdminProfile[]>(initialSubAdmins);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch('/api/admin/sub-admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, fullName, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create Sub-Admin account.');
        toast.error(data.error || 'Failed to create Sub-Admin');
        return;
      }
      setSubAdmins((prev) => [data.subAdmin, ...prev]);
      setEmail('');
      setFullName('');
      setPassword('');
      toast.success('Sub-Admin account created!');
    } catch {
      setError('Network error while creating Sub-Admin.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (sub: AdminProfile) => {
    setBusyId(sub.id);
    try {
      const res = await fetch(`/api/admin/sub-admins/${sub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !sub.is_active }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to update status');
        return;
      }
      setSubAdmins((prev) =>
        prev.map((item) => (item.id === sub.id ? data.subAdmin : item))
      );
      toast.success(
        data.subAdmin.is_active
          ? 'Sub-Admin activated'
          : 'Sub-Admin deactivated'
      );
    } catch {
      toast.error('Network error while updating Sub-Admin');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="nb-card bg-white p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5" />
          <h2 className="font-heading font-bold text-lg">
            Create Sub-Admin Account
          </h2>
        </div>

        <p className="text-xs text-[#525252]">
          Accounts are created directly in Supabase Auth. Sub-Admins can only
          upload PDFs and view their own submissions.
        </p>

        {error && (
          <div className="nb-card bg-[#FF9B9B] p-3 text-xs font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="nb-input py-2 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="nb-input py-2 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Temp Password (8+ chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="nb-input py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="nb-btn bg-[#FFD43B] px-5 py-2 text-sm"
        >
          {creating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Creating...
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4" /> Create Sub-Admin
            </>
          )}
        </button>
      </form>

      <div className="nb-card bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#F7F6F2] border-b-2 border-[#171717]">
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Name
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Email
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Created
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Status
              </th>
              <th className="px-4 py-3 font-heading font-bold text-xs uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-[#171717]">
            {subAdmins.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-[#525252]"
                >
                  No Sub-Admin accounts created yet.
                </td>
              </tr>
            ) : (
              subAdmins.map((sub) => (
                <tr key={sub.id} className="hover:bg-[#F7F6F2]/60">
                  <td className="px-4 py-3 font-heading font-bold">
                    {sub.full_name}
                  </td>
                  <td className="px-4 py-3 text-xs">{sub.email}</td>
                  <td className="px-4 py-3 text-xs text-[#525252] whitespace-nowrap">
                    {new Date(sub.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`nb-badge ${
                        sub.is_active ? 'bg-[#A7E8BD]' : 'bg-[#FF9B9B]'
                      }`}
                    >
                      {sub.is_active ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={busyId === sub.id}
                      onClick={() => handleToggleActive(sub)}
                      className={`nb-btn px-3 py-1 text-xs ${
                        sub.is_active ? 'bg-[#FF9B9B]' : 'bg-[#A7E8BD]'
                      }`}
                    >
                      {sub.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
