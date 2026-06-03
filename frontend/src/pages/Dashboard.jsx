import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../utils/api';
import StatCard from '../components/StatCard';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then(r => setData(r.data)).catch(() => {});
  }, []);

  if (!data) return <div className="flex items-center justify-center h-64 text-gray-400">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Dashboard Overview</h2>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Livestock" value={data.totalAnimals} icon="🐄" color="green" />
        <StatCard label="Under Treatment" value={data.underTreatment} icon="💊" color="yellow" />
        <StatCard label="MRL Violations" value={data.mrlViolations} icon="⚠️" color="red" />
        <StatCard label="Compliance Rate" value={`${data.complianceRate}%`} icon="✅" color="blue" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AMU Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Monthly AMU Usage</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.monthlyAMU}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} name="Treatments" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Withdrawal Alerts */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Active Withdrawal Periods</h3>
          {data.withdrawalAlerts.length === 0 ? (
            <p className="text-gray-400 text-sm">No active withdrawal periods</p>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {data.withdrawalAlerts.map(t => {
                const daysLeft = Math.ceil((new Date(t.withdrawalEnd) - new Date()) / 86400000);
                return (
                  <div key={t.id} className={`flex items-center justify-between p-3 rounded-lg text-sm ${daysLeft <= 3 ? 'bg-red-50 dark:bg-red-900/20' : 'bg-yellow-50 dark:bg-yellow-900/20'}`}>
                    <div>
                      <span className="font-medium">{t.animal?.tagId}</span>
                      <span className="text-gray-500 ml-2">{t.drugName}</span>
                    </div>
                    <span className={`font-bold ${daysLeft <= 3 ? 'text-red-600' : 'text-yellow-600'}`}>
                      {daysLeft}d left
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Compliance bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
        <div className="flex justify-between mb-2">
          <span className="font-semibold">MRL Compliance</span>
          <span className="font-bold text-green-600">{data.complianceRate}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all ${data.complianceRate >= 80 ? 'bg-green-500' : data.complianceRate >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
            style={{ width: `${data.complianceRate}%` }}
          />
        </div>
      </div>
    </div>
  );
}
