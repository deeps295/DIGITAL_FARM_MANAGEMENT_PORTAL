import { useEffect, useState } from 'react';
import api from '../utils/api';
import Modal from '../components/Modal';
import { Input, Select, Btn } from '../components/FormElements';
import toast from 'react-hot-toast';

const empty = { animalId: '', sampleType: 'Milk', antibioticTested: '', residueValue: '' };

export default function MRL() {
  const [tests, setTests] = useState([]);
  const [limits, setLimits] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);

  const load = () => {
    api.get('/mrl').then(r => setTests(r.data));
    api.get('/mrl/limits').then(r => setLimits(r.data));
    api.get('/animals').then(r => setAnimals(r.data));
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.post('/mrl', form);
      toast.success('Test result saved');
      setModal(false); setForm(empty); load();
    } catch {
      toast.error('Error saving test');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">MRL Monitoring</h2>
        <Btn onClick={() => { setForm(empty); setModal(true); }}>+ Add Test Result</Btn>
      </div>

      {/* MRL Limits Reference */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
        <h3 className="font-semibold mb-3 text-sm">MRL Reference Limits</h3>
        <div className="flex flex-wrap gap-2">
          {limits.map(l => (
            <span key={l.id} className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs px-3 py-1 rounded-full">
              {l.antibiotic}: {l.limitValue} {l.unit}
            </span>
          ))}
        </div>
      </div>

      {/* Test Results Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            <tr>{['Animal', 'Sample', 'Antibiotic', 'Residue', 'MRL Limit', 'Status', 'Date'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {tests.map(t => (
              <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-mono">{t.animal?.tagId}</td>
                <td className="px-4 py-3">{t.sampleType}</td>
                <td className="px-4 py-3">{t.antibioticTested}</td>
                <td className="px-4 py-3">{t.residueValue} µg/kg</td>
                <td className="px-4 py-3">{t.mrlLimit} µg/kg</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.status === 'SAFE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {t.status === 'SAFE' ? '✅ Safe' : '🚨 Exceeded'}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">{new Date(t.testedAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {tests.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No test results</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title="Add MRL Test Result" onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <Select label="Animal" value={form.animalId} onChange={e => setForm({ ...form, animalId: e.target.value })} required>
              <option value="">Select animal...</option>
              {animals.map(a => <option key={a.id} value={a.id}>{a.tagId} - {a.breed}</option>)}
            </Select>
            <Select label="Sample Type" value={form.sampleType} onChange={e => setForm({ ...form, sampleType: e.target.value })}>
              <option>Milk</option><option>Meat</option><option>Eggs</option><option>Blood</option>
            </Select>
            <Select label="Antibiotic Tested" value={form.antibioticTested} onChange={e => setForm({ ...form, antibioticTested: e.target.value })} required>
              <option value="">Select antibiotic...</option>
              {limits.map(l => <option key={l.id} value={l.antibiotic}>{l.antibiotic} (limit: {l.limitValue} µg/kg)</option>)}
            </Select>
            <Input label="Residue Value (µg/kg)" type="number" step="0.01" value={form.residueValue} onChange={e => setForm({ ...form, residueValue: e.target.value })} required />
            <div className="flex gap-2 mt-4">
              <Btn type="submit">Save Result</Btn>
              <Btn variant="secondary" type="button" onClick={() => setModal(false)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
