import { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Btn } from '../components/FormElements';

const roleBadge = { ADMIN: 'bg-purple-100 text-purple-700', FARMER: 'bg-green-100 text-green-700', VETERINARIAN: 'bg-blue-100 text-blue-700' };

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [mrlTests, setMrlTests] = useState([]);

  const load = () => {
    api.get('/users').then(r => setUsers(r.data));
    api.get('/animals').then(r => setAnimals(r.data));
    api.get('/mrl').then(r => setMrlTests(r.data));
  };
  useEffect(() => { load(); }, []);

  const delUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    await api.delete(`/users/${id}`);
    toast.success('User deleted'); load();
  };

  const violations = mrlTests.filter(t => t.status === 'EXCEEDED').length;
  const compliance = mrlTests.length ? Math.round(((mrlTests.length - violations) / mrlTests.length) * 100) : 100;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Admin Panel</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm text-center">
          <p className="text-3xl font-bold text-green-600">{users.length}</p>
          <p className="text-sm text-gray-500">Total Users</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm text-center">
          <p className="text-3xl font-bold text-blue-600">{animals.length}</p>
          <p className="text-sm text-gray-500">Total Animals</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm text-center">
          <p className={`text-3xl font-bold ${compliance >= 80 ? 'text-green-600' : 'text-red-600'}`}>{compliance}%</p>
          <p className="text-sm text-gray-500">MRL Compliance</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b dark:border-gray-700">
          <h3 className="font-semibold">User Management</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            <tr>{['Name', 'Email', 'Role', 'Joined', 'Actions'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-gray-500">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleBadge[u.role]}`}>{u.role}</span>
                </td>
                <td className="px-4 py-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => delUser(u.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MRL Violations */}
      {violations > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 rounded-xl p-4">
          <h3 className="font-semibold text-red-700 dark:text-red-400 mb-3">🚨 MRL Violations ({violations})</h3>
          <div className="space-y-2">
            {mrlTests.filter(t => t.status === 'EXCEEDED').map(t => (
              <div key={t.id} className="flex justify-between text-sm">
                <span>Animal <strong>{t.animal?.tagId}</strong> — {t.antibioticTested}</span>
                <span className="text-red-600 font-medium">{t.residueValue} µg/kg (limit: {t.mrlLimit})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
