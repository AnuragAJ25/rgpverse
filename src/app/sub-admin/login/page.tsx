'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Lock, Upload, Loader2, ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

function SubAdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const unauthorizedParam = searchParams.get('error') === 'unauthorized';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    unauthorizedParam
      ? 'Your account is not authorized as an active Sub-Admin.'
      : null
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (authError || !authData.user) {
        setError('Invalid Sub-Admin email or password.');
        toast.error('Invalid credentials');
        setLoading(false);
        return;
      }

      // Verify active sub_admin role under RLS
      const { data: profile, error: profileError } = await supabase
        .from('admin_profiles')
        .select('id, role, is_active')
        .eq('id', authData.user.id)
        .eq('role', 'sub_admin')
        .eq('is_active', true)
        .maybeSingle();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setError(
          'This account is not an active Sub-Admin. Contact an administrator if you need access.'
        );
        toast.error('Access denied: not an active Sub-Admin');
        setLoading(false);
        return;
      }

      toast.success('Signed in to Sub-Admin Portal');
      router.push('/sub-admin');
      router.refresh();
    } catch {
      setError(
        'Supabase authentication is not configured or unavailable right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nb-card bg-white p-6 sm:p-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-[#B8E0F5] border-2 border-[#171717] rounded-md shadow-[3px_3px_0px_0px_#171717] flex items-center justify-center">
          <Upload className="w-6 h-6" strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="font-heading font-bold text-2xl">Sub-Admin Login</h1>
          <p className="text-xs text-[#525252]">
            Upload question papers &amp; track your submissions
          </p>
        </div>
      </div>

      {error && (
        <div className="nb-card bg-[#FF9B9B] p-3 text-xs font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Sub-Admin Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="subadmin@rgpverse.in"
            className="nb-input"
            autoComplete="email"
          />
        </div>

        <div>
          <label className="block font-heading font-bold text-sm mb-1.5">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="nb-input"
            autoComplete="current-password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="nb-btn bg-[#B8E0F5] w-full py-3 text-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Verifying Access...
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" /> Sign In as Sub-Admin
            </>
          )}
        </button>
      </form>

      <p className="text-[11px] text-[#525252] text-center">
        No public signup. Administrator?{' '}
        <Link href="/admin/login" className="underline font-semibold text-[#171717]">
          Admin Login
        </Link>
      </p>
    </div>
  );
}

export default function SubAdminLoginPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="nb-btn bg-white px-3 py-1.5 text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Public Site
          </Link>
          <span className="nb-badge bg-[#B8E0F5]">Sub-Admin Portal</span>
        </div>

        <Suspense
          fallback={
            <div className="nb-card bg-white p-8 text-center text-sm">
              Loading login...
            </div>
          }
        >
          <SubAdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
