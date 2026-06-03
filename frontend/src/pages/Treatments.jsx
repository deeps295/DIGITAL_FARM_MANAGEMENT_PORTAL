import { useEffect, useState } from 'react';
import api from '../utils/api';
import Modal from '../components/Modal';
import { Input, Select, Btn } from '../components/FormElements';
import toast from 'react-hot-toast';

const empty = { animalId: '', drugName: '', dosage: '', method: 'Oral', startDate: '', endDate: '', withdrawalDays: 0, notes: '' };

export default function Treatments() {
  const [treatments, setTreatments] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  const load = () => {
    api.get('/treatments').then(r => setTreatments(r.data));
    api.get('/animals').then(r => setAnimals(r.data));
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/treatments/${editing}`, form);
        toast.success('Updated');
      } else {
        await api.post('/treatments', form);
        toast.success('Treatment recorded');
      }
      setModal(false); setForm(empty); setEditing(null); load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const del = async (id) => {
    if (!confirm('Delete?')) return;
    await api.delete(`/treatments/${id}`);
    toast.success('Deleted'); load();
  };

  const duration = (start, end) => {
    const d = Math.ceil((new Date(end) - new Date(start)) / 86400000);
    return `${d} day${d !== 1 ? 's' : ''}`;
  };

  const withdrawalStatus = (t) => {
    if (!t.withdrawalEnd) return null;
    const daysLeft = Math.ceil((new Date(t.withdrawalEnd) - new Date()) / 86400000);
    if (daysLeft <= 0) return <span className="text-green-600 text-xs font-medium">✅ Cleared</span>;
    return <span className={`text-xs font-medium ${daysLeft <= 3 ? 'text-red-600' : 'text-yellow-600'}`}>⏳ {daysLeft}d left</span>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">AMU Monitoring</h2>
        <Btn onClick={() => { setForm(empty); setEditing(null); setModal(true); }}>+ Record Treatment</Btn>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            <tr>{['Animal', 'Drug', 'Dosage', 'Method', 'Duration', 'Withdrawal', 'Actions'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {treatments.map(t => (
              <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-mono">{t.animal?.tagId}</td>
                <td className="px-4 py-3 font-medium">{t.drugName}</td>
                <td className="px-4 py-3">{t.dosage}</td>
                <td className="px-4 py-3">{t.method}</td>
                <td className="px-4 py-3">{duration(t.startDate, t.endDate)}</td>
                <td className="px-4 py-3">{withdrawalStatus(t)}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => { setForm({ animalId: t.animalId, drugName: t.drugName, dosage: t.dosage, method: t.method, startDate: t.startDate?.slice(0,10), endDate: t.endDate?.slice(0,10), withdrawalDays: t.withdrawalDays, notes: t.notes || '' }); setEditing(t.id); setModal(true); }} className="text-green-600 hover:underline text-xs">Edit</button>
                  <button onClick={() => del(t.id)} className="text-red-500 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
            {treatments.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No treatments recorded</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Treatment' : 'Record Treatment'} onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <Select label="Animal" value={form.animalId} onChange={e => setForm({ ...form, animalId: e.target.value })} required>
              <option value="">Select animal...</option>
              {animals.map(a => <option key={a.id} value={a.id}>{a.tagId} - {a.breed}</option>)}
            </Select>
            <Input label="Drug Name" value={form.drugName} onChange={e => setForm({ ...form, drugName: e.target.value })} required />
            <Input label="Dosage (e.g. 10mg/kg)" value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })} required />
            <Select label="Method" value={form.method} onChange={e => setForm({ ...form, method: e.target.value })}>
              <option>Oral</option><option>Injection</option><option>Topical</option><option>IV</option>
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Start Date" type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required />
              <Input label="End Date" type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required />
            </div>
            <Input label="Withdrawal Period (days)" type="number" value={form.withdrawalDays} onChange={e => setForm({ ...form, withdrawalDays: e.target.value })} />
            <Input label="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            <div className="flex gap-2 mt-4">
              <Btn type="submit">{editing ? 'Update' : 'Save'}</Btn>
              <Btn variant="secondary" type="button" onClick={() => setModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
