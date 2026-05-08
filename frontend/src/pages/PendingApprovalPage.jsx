import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';

export default function PendingApprovalPage() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const handleSignOut = () => { logout(); navigate('/login', { replace: true }); };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm text-center"
      >
        <div className="w-12 h-12 rounded-full bg-warning-muted border border-warning/20 flex items-center justify-center mx-auto mb-5">
          <Clock size={20} className="text-warning" />
        </div>
        <h1 className="text-lg font-semibold text-foreground mb-2">Awaiting approval</h1>
        <p className="text-sm text-muted mb-1">
          Welcome, <span className="text-foreground">{user?.name}</span>.
        </p>
        <p className="text-sm text-muted mb-8">
          Your account is pending administrator approval. You'll receive access once your role has been assigned.
        </p>
        <Button variant="ghost" size="sm" onClick={handleSignOut}>Sign out</Button>
      </motion.div>
    </div>
  );
}
