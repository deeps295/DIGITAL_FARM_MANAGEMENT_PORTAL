import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../utils/api';
import { Btn } from '../components/FormElements';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const COLORS = ['#16a34a', '#2563eb', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];

export default function Reports() {
  const [amuData, setAmuData] = useState(null);
  const [mrlTests, setMrlTests] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    api.get(`/treatments/report?year=${year}`).then(r => setAmuData(r.data));
    api.get('/mrl').then(r => setMrlTests(r.data));
  }, [year]);

  const drugChartData = amuData ? Object.entries(amuData.summary).map(([name, count]) => ({ name, count })) : [];
  const mrlPieData = [
    { name: 'Safe', value: mrlTests.filter(t => t.status === 'SAFE').length },
    { name: 'Exceeded', value: mrlTests.filter(t => t.status === 'EXCEEDED').length },
  ];

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`AMU Report - ${year}`, 14, 20);
    autoTable(doc, {
      startY: 30,
      head: [['Animal', 'Drug', 'Dosage', 'Method', 'Start Date', 'End Date']],
      body: (amuData?.treatments || []).map(t => [
        t.animal?.tagId, t.drugName, t.dosage, t.method,
        new Date(t.startDate).toLocaleDateString(),
        new Date(t.endDate).toLocaleDateString(),
      ]),
    });
    doc.save(`AMU_Report_${year}.pdf`);
  };

  const exportCSV = () => {
    const rows = [['Animal', 'Drug', 'Dosage', 'Method', 'Start Date', 'End Date']];
    (amuData?.treatments || []).forEach(t => rows.push([
      t.animal?.tagId, t.drugName, t.dosage, t.method,
      new Date(t.startDate).toLocaleDateString(),
      new Date(t.endDate).toLocaleDateString(),
    ]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `AMU_Report_${year}.csv`; a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Reports & Analytics</h2>
        <div className="flex items-center gap-3">
          <select value={year} onChange={e => setYear(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600">
            {[2022, 2023, 2024, 2025].map(y => <option key={y}>{y}</option>)}
          </select>
          <Btn onClick={exportPDF}>📄 PDF</Btn>
          <Btn variant="secondary" onClick={exportCSV}>📊 CSV</Btn>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Drug Usage Bar Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Drug Usage Frequency ({year})</h3>
          {drugChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={drugChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} name="Uses" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm">No data for {year}</p>}
        </div>

        {/* MRL Compliance Pie */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold mb-4">MRL Compliance Overview</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={mrlPieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {mrlPieData.map((_, i) => <Cell key={i} fill={i === 0 ? '#16a34a' : '#dc2626'} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Treatment Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-x-auto">
        <div className="p-4 border-b dark:border-gray-700">
          <h3 className="font-semibold">Treatment Records ({year})</h3>
          <p className="text-sm text-gray-500">{amuData?.treatments?.length || 0} records</p>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
            <tr>{['Animal', 'Drug', 'Dosage', 'Method', 'Start', 'End'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y dark:divide-gray-700">
            {(amuData?.treatments || []).map(t => (
              <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-4 py-3 font-mono">{t.animal?.tagId}</td>
                <td className="px-4 py-3">{t.drugName}</td>
                <td className="px-4 py-3">{t.dosage}</td>
                <td className="px-4 py-3">{t.method}</td>
                <td className="px-4 py-3">{new Date(t.startDate).toLocaleDateString()}</td>
                <td className="px-4 py-3">{new Date(t.endDate).toLocaleDateString()}</td>
              </tr>
            ))}
            {!amuData?.treatments?.length && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No records</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
