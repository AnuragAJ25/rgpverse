import { requireAdmin } from '@/lib/auth/admin';
import { createAdminClient } from '@/lib/supabase/admin';
import { updateSiteSettingAction } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const { profile } = await requireAdmin();
  const db = createAdminClient();
  const { data: settings } = db
    ? await db.from('site_settings').select('*').order('key')
    : { data: [] };

  const publicConfig = settings?.find((s) => s.key === 'public_config')?.value as
    | { contributions_enabled?: boolean; maintenance_mode?: boolean }
    | undefined;

  const contribSettings = settings?.find(
    (s) => s.key === 'contribution_settings'
  )?.value as { default_allow_download?: boolean } | undefined;

  async function savePublicSettings(formData: FormData) {
    'use server';
    await updateSiteSettingAction('public_config', {
      site_name: 'RGPVERSE',
      tagline: 'Your RGPV Question Paper Library',
      contributions_enabled: formData.get('contributions_enabled') === 'on',
      maintenance_mode: formData.get('maintenance_mode') === 'on',
    });
    await updateSiteSettingAction('contribution_settings', {
      require_captcha: true,
      default_allow_download: formData.get('default_allow_download') === 'on',
      auto_approve: false,
    });
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="font-heading font-bold text-3xl">Admin Settings</h1>
        <p className="text-sm text-[#525252]">
          Manage your administrator profile and platform-wide configuration.
        </p>
      </div>

      <div className="nb-card bg-white p-6 space-y-3">
        <h2 className="font-heading font-bold text-lg">
          Your Administrator Profile
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-[#525252]">Name</p>
            <p className="font-heading font-bold">{profile.full_name}</p>
          </div>
          <div>
            <p className="text-xs text-[#525252]">Email</p>
            <p className="font-heading font-bold">{profile.email}</p>
          </div>
          <div>
            <p className="text-xs text-[#525252]">Role</p>
            <span className="nb-badge bg-[#FFD43B]">{profile.role}</span>
          </div>
        </div>
      </div>

      <form action={savePublicSettings} className="nb-card bg-white p-6 space-y-5">
        <h2 className="font-heading font-bold text-lg">
          Website & Contribution Settings
        </h2>

        <label className="flex items-center gap-3 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            name="contributions_enabled"
            defaultChecked={publicConfig?.contributions_enabled ?? true}
            className="w-4 h-4 accent-[#171717]"
          />
          <span>Enable public student question paper contributions</span>
        </label>

        <label className="flex items-center gap-3 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            name="default_allow_download"
            defaultChecked={contribSettings?.default_allow_download ?? false}
            className="w-4 h-4 accent-[#171717]"
          />
          <span>Enable public downloads by default on newly approved papers</span>
        </label>

        <label className="flex items-center gap-3 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            name="maintenance_mode"
            defaultChecked={publicConfig?.maintenance_mode ?? false}
            className="w-4 h-4 accent-[#171717]"
          />
          <span>Maintenance mode</span>
        </label>

        <button type="submit" className="nb-btn bg-[#FFD43B] px-5 py-2.5 text-sm">
          Save Settings
        </button>
      </form>
    </div>
  );
}
