import { getSettings } from "@/lib/auth";
import { SettingsForm, ChangePasswordForm } from "@/components/admin/forms";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-navy">Business settings</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Brand name, contact details and the WhatsApp number used across the site. Changes apply
          immediately.
        </p>
      </div>

      <div className="card-surface p-6">
        <SettingsForm settings={settings} />
      </div>

      <div className="card-surface p-6">
        <h3 className="font-display text-lg font-semibold text-navy">Admin password</h3>
        <div className="mt-4">
          <ChangePasswordForm />
        </div>
      </div>

      <div className="card-surface p-6">
        <h3 className="font-display text-lg font-semibold text-navy">Data source</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          The platform runs on a file-backed store by default and switches to MongoDB automatically
          when <code className="rounded bg-cream px-1 py-0.5 text-xs">MONGODB_URI</code> is set in
          the environment. The same repository interface backs both, so no code changes are needed.
        </p>
      </div>
    </div>
  );
}
