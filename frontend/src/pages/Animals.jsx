import { useEffect, useState } from 'react';
import api from '../utils/api';
import Modal from '../components/Modal';
import { Input, Select, Btn } from '../components/FormElements';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';

const empty = { tagId: '', breed: '', age: '', weight: '', gender: 'Male', healthStatus: 'Healthy' };

export default function Animals() {
  const [animals, setAnimals] = useState([]);
  const [modal, setModal] = useState(false);
  const [qrModal, setQrModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');

  const load = () => api.get('/animals').then(r => setAnimals(r.data));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/animals/${editing}`, form);
        toast.success('Animal updated');
      } else {
        await api.post('/animals', form);
        toast.success('Animal added');
      }
      setModal(false); setForm(empty); setEditing(null); load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const del = async (id) => {
    if (!confirm('Delete this animal?')) return;
    await api.delete(`/animals/${id}`);
    toast.success('Deleted'); load();
  };

  const openEdit = (a) => {
    setForm({ tagId: a.tagId, breed: a.breed, age: a.age, weight: a.weight, gender: a.gender, healthStatus: a.healthStatus });
    setEditing(a.id); setModal(true);
  };

  const statusColor = (s) => ({ Healthy: 'bg-green-100 text-green-700', Sick: 'bg-red-100 text-red-700', 'Under Treatment': 'bg-yellow-100 text-yellow-700' }[s] || 'bg-gray-100 text-gray-700');

  const filtered = animals.filter(a => a.tagId.toLowerCase().includes(search.toLowerCase()) || a.breed.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Livestock Management</h2>
        <Btn onClick={() => { setForm(empty); setEditing(null); setModal(true); }}>+ Add Animal</Btn>
      </div>

      <input placeholder="Search by tag or breed..." value={search} onChange={e => setSearch(e.target.value)}
        className="border rounded-lg px-3 py-2 text-sm w-64 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500" />

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            <tr>{['Tag ID', 'Breed', 'Age', 'Weight', 'Gender', 'Status', 'Actions'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {filtered.map(a => (
              <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-mono font-medium">{a.tagId}</td>
                <td className="px-4 py-3">{a.breed}</td>
                <td className="px-4 py-3">{a.age} yrs</td>
                <td className="px-4 py-3">{a.weight} kg</td>
                <td className="px-4 py-3">{a.gender}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor(a.healthStatus)}`}>{a.healthStatus}</span>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => setQrModal(a.tagId)} className="text-blue-500 hover:underline text-xs">QR</button>
                  <button onClick={() => openEdit(a)} className="text-green-600 hover:underline text-xs">Edit</button>
                  <button onClick={() => del(a.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No animals found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Animal' : 'Add Animal'} onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <Input label="Tag ID" value={form.tagId} onChange={e => setForm({ ...form, tagId: e.target.value })} required disabled={!!editing} />
            <Input label="Breed" value={form.breed} onChange={e => setForm({ ...form, breed: e.target.value })} required />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Age (years)" type="number" step="0.1" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} required />
              <Input label="Weight (kg)" type="number" step="0.1" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} required />
            </div>
            <Select label="Gender" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
              <option>Male</option><option>Female</option>
            </Select>
            <Select label="Health Status" value={form.healthStatus} onChange={e => setForm({ ...form, healthStatus: e.target.value })}>
              <option>Healthy</option><option>Sick</option><option>Under Treatment</option><option>Recovered</option>
            </Select>
            <div className="flex gap-2 mt-4">
              <Btn type="submit">{editing ? 'Update' : 'Add Animal'}</Btn>
              <Btn variant="secondary" type="button" onClick={() => setModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}

      {qrModal && (
        <Modal title={`QR Code - ${qrModal}`} onClose={() => setQrModal(null)}>
          <div className="flex flex-col items-center gap-4 py-4">
            <QRCodeSVG value={qrModal} size={200} />
            <p className="text-sm text-gray-500">Scan to identify animal: <strong>{qrModal}</strong></p>
          </div>
        </Modal>
      )}
    </div>
  );
}
