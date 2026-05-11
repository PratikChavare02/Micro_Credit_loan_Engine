import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const Dashboard = () => {
  const [data, setData] = useState({ applications: [], totalItems: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/loan/history?limit=100', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="text-center py-20">Loading Dashboard...</div>;

  const applications = data.applications || [];
  const approved = applications.filter(a => a.decision === 'APPROVED').length;
  const review = applications.filter(a => a.decision === 'REVIEW').length;
  const rejected = applications.filter(a => a.decision === 'REJECTED').length;

  const pieData = [
    { name: 'Approved', value: approved },
    { name: 'Review', value: review },
    { name: 'Rejected', value: rejected },
  ];
  const COLORS = ['#22c55e', '#eab308', '#ef4444'];

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center">
          <div className="text-sm font-medium text-gray-500 uppercase">Total Applications</div>
          <div className="text-4xl font-extrabold text-blue-600 mt-2">{data.totalItems}</div>
        </div>
        <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center">
          <div className="text-sm font-medium text-gray-500 uppercase">Approval Rate</div>
          <div className="text-4xl font-extrabold text-green-600 mt-2">
            {data.totalItems > 0 ? ((approved / data.totalItems) * 100).toFixed(1) : 0}%
          </div>
        </div>
        <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center">
          <div className="text-sm font-medium text-gray-500 uppercase">High Risk</div>
          <div className="text-4xl font-extrabold text-red-600 mt-2">
            {applications.filter(a => a.riskLevel === 'HIGH' || a.riskLevel === 'CRITICAL').length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass p-6 rounded-2xl h-96 flex flex-col">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Decision Breakdown</h2>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-6 rounded-2xl overflow-y-auto h-96">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Applications</h2>
          <table className="min-w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50/50">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Applicant Name</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">DTI</th>
                <th className="px-4 py-3">Risk</th>
                <th className="px-4 py-3">Decision</th>
              </tr>
            </thead>
            <tbody>
              {applications.slice(0, 10).map((app) => (
                <tr key={app.id} className="border-b border-gray-100/50">
                  <td className="px-4 py-3">#{app.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{app.applicantName}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{app.score}</td>
                  <td className="px-4 py-3">{app.dti}%</td>
                  <td className={`px-4 py-3 font-bold ${app.riskLevel === 'HIGH' ? 'text-red-500' : app.riskLevel === 'MEDIUM' ? 'text-yellow-500' : 'text-green-500'}`}>
                    {app.riskLevel}
                  </td>
                  <td className={`px-4 py-3 font-bold ${app.decision === 'APPROVED' ? 'text-green-500' : app.decision === 'REVIEW' ? 'text-yellow-500' : 'text-red-500'}`}>
                    {app.decision}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
