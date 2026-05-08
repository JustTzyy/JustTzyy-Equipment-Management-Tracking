import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { motion } from 'framer-motion';
import { Building2, Truck, MapPin, Package } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const features = [
  { icon: Truck,   label: 'Equipment Logging',  desc: 'Track all heavy equipment in real-time' },
  { icon: MapPin,  label: 'Map Visualization',  desc: 'Live location on Google Maps' },
  { icon: Package, label: 'Inventory & HR',      desc: 'Parts, fuel, and staff management' },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate        = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const handleSuccess = async ({ credential }) => {
    try {
      const u = await login(credential);
      navigate(u.role === 'Pending' ? '/pending' : '/dashboard', { replace: true });
    } catch { /* errors shown via toast */ }
  };

  return (
    <div className="min-h-screen bg-bg flex">
      {/* Left — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] bg-surface border-r border-border p-10">
        <div>
          <div className="flex items-center gap-2.5 mb-12">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
              <Building2 size={16} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-foreground">EquipTrack</span>
          </div>

          <h1 className="text-2xl font-semibold text-foreground leading-snug mb-3">
            Construction equipment,<br />
            <span className="text-muted font-normal">always accounted for.</span>
          </h1>
          <p className="text-sm text-muted leading-relaxed mb-10">
            Track heavy machinery across all your sites, manage checkouts,
            and keep your inventory in order — all in one place.
          </p>

          <div className="space-y-5">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="p-1.5 rounded-md bg-elevated border border-border mt-0.5">
                  <Icon size={13} className="text-muted" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-subtle">
          &copy; {new Date().getFullYear()} EquipTrack. All rights reserved.
        </p>
      </div>

      {/* Right — sign in */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
              <Building2 size={14} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-foreground">EquipTrack</span>
          </div>

          <h2 className="text-xl font-semibold text-foreground mb-1">Sign in</h2>
          <p className="text-sm text-muted mb-8">Use your Google work account to continue.</p>

          <div className="bg-surface border border-border rounded-xl p-6">
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => {}}
                theme="filled_black"
                shape="rectangular"
                size="large"
                width={280}
              />
            </div>
            <div className="mt-5 pt-5 border-t border-border text-center">
              <p className="text-xs text-muted">
                New accounts require admin approval before access is granted.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
