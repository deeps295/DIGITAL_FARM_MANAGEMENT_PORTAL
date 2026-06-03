import { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const typeIcon = { MRL_EXCEEDED: '🚨', WITHDRAWAL: '⏳', OVERDOSE: '⚠️', VACCINATION: '💉' };
const typeColor = {
  MRL_EXCEEDED: 'border-red-300 bg-red-50 dark:bg-red-900/20',
  WITHDRAWAL: 'border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20',
  OVERDOSE: 'border-orange-300 bg-orange-50 dark:bg-orange-900/20',
  VACCINATION: 'border-blue-300 bg-blue-50 dark:bg-blue-900/20',
};

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);

  const load = () => api.get('/alerts').then(r => setAlerts(r.data));
  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await api.put(`/alerts/${id}/read`);
    load();
  };

  const markAll = async () => {
    await api.put('/alerts/read-all');
    toast.success('All marked as read');
    load();
  };

  const unread = alerts.filter(a => !a.isRead).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">
          Alerts & Notifications
          {unread > 0 && <span className="ml-2 bg-red-500 text-white text-sm rounded-full px-2 py-0.5">{unread}</span>}
        </h2>
        {unread > 0 && (
          <button onClick={markAll} className="text-sm text-green-600 hover:underline">Mark all as read</button>
        )}
      </div>

      <div className="space-y-3">
        {alerts.map(a => (
          <div key={a.id} className={`border rounded-xl p-4 flex items-start gap-3 ${typeColor[a.type] || 'border-gray-200 bg-white dark:bg-gray-800'} ${a.isRead ? 'opacity-60' : ''}`}>
            <span className="text-2xl">{typeIcon[a.type] || '🔔'}</span>
            <div className="flex-1">
              <p className="text-sm font-medium">{a.message}</p>
              <p className="text-xs text-gray-500 mt-1">{new Date(a.createdAt).toLocaleString()}</p>
            </div>
            {!a.isRead && (
              <button onClick={() => markRead(a.id)} className="text-xs text-gray-500 hover:text-gray-700 whitespace-nowrap">
                Mark read
              </button>
            )}
          </div>
        ))}
        {alerts.length === 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center text-gray-400">
            <p className="text-4xl mb-2">🎉</p>
            <p>No alerts — everything looks good!</p>
          </div>
        )}
      </div>
    </div>
  );
}
