import { useEffect, useState } from 'react';
import { ClipboardList, RefreshCw } from 'lucide-react';
import { Select } from '../components/ui/Input';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Card } from '../components/ui/Card';
import api from '../services/api';
import { format } from 'date-fns';

const ACTION_COLORS = {
  Create: 'text-success',
  Update: 'text-info',
  Delete: 'text-danger',
  Login:  'text-accent',
};

export default function AuditPage() {
  const [logs, setLogs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [take, setTake]     = useState(100);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    else setLoading(true);
    try {
      const r = await api.get('/audit-logs', { params: { take } });
      setLogs(r.data);
    } catch {}
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { load(); }, [take]);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Audit Logs</h1>
          <p className="text-sm text-muted mt-0.5">{logs.length} entries shown</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={take} onChange={(e) => setTake(Number(e.target.value))} className="w-32">
            <option value={50}>Last 50</option>
            <option value={100}>Last 100</option>
            <option value={500}>Last 500</option>
          </Select>
          <button
            onClick={() => load(true)}
            disabled={refreshing}
            className="p-1.5 rounded text-muted hover:text-foreground hover:bg-elevated transition-colors"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Table */}
      <Card>
        {loading ? <TableSkeleton rows={8} cols={6} /> : logs.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No audit logs yet"
            description="Actions performed in the system will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Timestamp', 'User', 'Action', 'Entity', 'ID', 'IP Address'].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-xs font-medium text-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const actionBase = log.action?.split(' ')[0];
                  return (
                    <tr key={log.id} className="border-b border-border hover:bg-surface transition-colors">
                      <td className="px-4 py-2.5 text-xs text-subtle whitespace-nowrap font-mono">
                        {format(new Date(log.timestamp), 'MMM d, yyyy HH:mm:ss')}
                      </td>
                      <td className="px-4 py-2.5 text-foreground">
                        {log.user?.name ?? <span className="text-subtle">—</span>}
                      </td>
                      <td className={`px-4 py-2.5 font-semibold ${ACTION_COLORS[actionBase] ?? 'text-foreground'}`}>
                        {log.action}
                      </td>
                      <td className="px-4 py-2.5 text-muted">{log.entityType ?? <span className="text-subtle">—</span>}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-subtle">{log.entityId ?? '—'}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-subtle">{log.ipAddress ?? '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
