import { useState, useRef } from 'react';
import { User, Shield, Key, Check, Camera, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { updateAvatar } from '../services/authService';
import { Card, CardHeader, CardTitle, CardBody } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

const TABS = [
  { id: 'profile',     label: 'Profile',              icon: User   },
  { id: 'roles',       label: 'Roles & Permissions',  icon: Shield },
  { id: 'apikeys',     label: 'API Keys',             icon: Key    },
];

const ROLE_MATRIX = [
  { label: 'Manage Users & Roles',    roles: ['Admin'] },
  { label: 'View Audit Logs',         roles: ['Admin'] },
  { label: 'Equipment — Full CRUD',   roles: ['Admin', 'SiteManager'] },
  { label: 'Equipment — Read',        roles: ['Admin', 'SiteManager', 'EquipmentOperator'] },
  { label: 'Sites — Write',           roles: ['Admin', 'SiteManager'] },
  { label: 'Inventory — Write',       roles: ['Admin', 'SiteManager'] },
  { label: 'Inventory — Read',        roles: ['Admin', 'SiteManager'] },
  { label: 'Key Checkouts — Write',   roles: ['Admin', 'EquipmentOperator'] },
  { label: 'Rentals — Read (Admin)',  roles: ['Admin'] },
];

const ALL_ROLES = ['Admin', 'SiteManager', 'EquipmentOperator'];

const CLOUD_NAME   = 'dop9emqzi';
const UPLOAD_PRESET = 'JussTssss';

function ProfileTab() {
  const { user, updateUser } = useAuth();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('upload_preset', UPLOAD_PRESET);
      const res  = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? 'Upload failed');
      const updated = await updateAvatar(data.secure_url);
      updateUser({ profilePicture: updated.profilePicture });
      toast.success('Profile photo updated');
    } catch (err) {
      toast.error(err.message ?? 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardBody>
          <div className="flex items-center gap-4">
            {/* Avatar with upload overlay */}
            <div className="relative flex-shrink-0 group">
              {user?.profilePicture ? (
                <img src={user.profilePicture} alt={user.name}
                  className="w-16 h-16 rounded-full border-2 border-border object-cover" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-accent-muted flex items-center justify-center border-2 border-border">
                  <span className="text-2xl font-bold text-accent">
                    {user?.name?.[0]?.toUpperCase()}
                  </span>
                </div>
              )}
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:cursor-not-allowed"
              >
                {uploading
                  ? <Loader2 size={16} className="text-white animate-spin" />
                  : <Camera size={16} className="text-white" />}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
            <div>
              <p className="text-base font-semibold text-foreground">{user?.name}</p>
              <p className="text-sm text-muted">{user?.email}</p>
              <span className="inline-block mt-1 px-2 py-0.5 text-xs rounded-full bg-accent-muted text-accent font-medium">
                {user?.role}
              </span>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="block mt-2 text-xs text-accent hover:underline disabled:opacity-50"
              >
                {uploading ? 'Uploading…' : 'Change photo'}
              </button>
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardBody>
          <dl className="divide-y divide-border">
            {[
              { label: 'Full Name',     value: user?.name },
              { label: 'Email',         value: user?.email },
              { label: 'Role',          value: user?.role },
              { label: 'Auth Provider', value: 'Google OAuth 2.0' },
            ].map(({ label, value }) => (
              <div key={label} className="flex py-3 text-sm">
                <dt className="w-36 text-muted flex-shrink-0">{label}</dt>
                <dd className="text-foreground">{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>
    </div>
  );
}

function RolesTab() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Permission Matrix</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider">Permission</th>
                {ALL_ROLES.map((role) => (
                  <th key={role} className="px-3 py-2.5 text-center text-xs font-medium text-muted uppercase tracking-wider whitespace-nowrap">
                    {role === 'EquipmentOperator' ? 'Operator' : role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROLE_MATRIX.map((row) => (
                <tr key={row.label} className="border-b border-border hover:bg-surface transition-colors">
                  <td className="px-4 py-2.5 text-foreground">{row.label}</td>
                  {ALL_ROLES.map((role) => (
                    <td key={role} className="px-3 py-2.5 text-center">
                      {row.roles.includes(role)
                        ? <Check size={14} className="text-success mx-auto" />
                        : <span className="text-subtle text-xs">—</span>
                      }
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function ApiKeysTab() {
  const keys = [
    { label: 'Google OAuth Client ID',  env: 'VITE_GOOGLE_CLIENT_ID',    set: !!import.meta.env.VITE_GOOGLE_CLIENT_ID },
    { label: 'Cloudinary Cloud Name',   env: 'VITE_CLOUDINARY_CLOUD',    set: true },
    { label: 'Cloudinary Upload Preset',env: 'VITE_CLOUDINARY_PRESET',   set: true },
    { label: 'Backend API URL',         env: 'VITE_API_BASE_URL',        set: !!import.meta.env.VITE_API_BASE_URL },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Environment Variables</CardTitle>
        </CardHeader>
        <CardBody>
          <p className="text-xs text-muted mb-4">
            These variables are configured in <code className="font-mono bg-elevated px-1 py-0.5 rounded text-foreground">.env.local</code> and loaded at build time.
          </p>
          <dl className="divide-y divide-border">
            {keys.map(({ label, env, set }) => (
              <div key={env} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm text-foreground">{label}</p>
                  <p className="text-xs font-mono text-subtle mt-0.5">{env}</p>
                </div>
                <span className={cn(
                  'px-2 py-0.5 rounded-full text-xs font-medium',
                  set ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                )}>
                  {set ? 'Configured' : 'Missing'}
                </span>
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
        </CardHeader>
        <CardBody>
          <p className="text-xs text-muted mb-3">Create a <code className="font-mono bg-elevated px-1 py-0.5 rounded text-foreground">.env.local</code> file in the <code className="font-mono bg-elevated px-1 py-0.5 rounded text-foreground">frontend/</code> directory:</p>
          <pre className="bg-surface border border-border rounded-lg p-3 text-xs font-mono text-foreground overflow-x-auto leading-relaxed">
{`VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_GOOGLE_MAPS_API_KEY=your_maps_api_key
VITE_API_BASE_URL=http://localhost:5000/api`}
          </pre>
        </CardBody>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted mt-0.5">Manage your account and application configuration</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 border-b border-border">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
              activeTab === id
                ? 'border-accent text-accent'
                : 'border-transparent text-muted hover:text-foreground'
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'profile' && <ProfileTab />}
      {activeTab === 'roles'   && <RolesTab />}
      {activeTab === 'apikeys' && <ApiKeysTab />}
    </div>
  );
}
