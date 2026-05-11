import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { FileText, CheckCircle, XCircle, Clock, ArrowRight, TrendingUp, Users, ShieldAlert } from 'lucide-react';
import ReviewModal from '../components/ReviewModal';

const Dashboard = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchData = async () => {
    try {
      const endpoint = user.role === 'ADMIN' ? '/api/admin/loan-requests' : '/api/loan/my-applications';
      const res = await axios.get(endpoint);
      const fetched = res.data.data;
      
      const statusOrder = { 'PENDING': 1, 'APPROVED': 2, 'REJECTED': 3 };
      fetched.sort((a, b) => {
        if (statusOrder[a.status] !== statusOrder[b.status]) {
          return statusOrder[a.status] - statusOrder[b.status];
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      
      setApplications(fetched);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.role]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse">
      <div className="h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-gray-500 font-medium">Loading your dashboard...</p>
    </div>
  );

  const getStatusBadge = (status) => {
    const base = "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider";
    if (status === 'APPROVED') return `${base} bg-green-100 text-green-700`;
    if (status === 'REJECTED') return `${base} bg-red-100 text-red-700`;
    return `${base} bg-yellow-100 text-yellow-700`;
  };

  const AdminDashboard = () => {
    const approved = applications.filter(a => a.status === 'APPROVED').length;
    const pending = applications.filter(a => a.status === 'PENDING').length;
    const rejected = applications.filter(a => a.status === 'REJECTED').length;

    const pieData = [
      { name: 'Approved', value: approved },
      { name: 'Pending', value: pending },
      { name: 'Rejected', value: rejected },
    ];
    const COLORS = ['#22c55e', '#eab308', '#ef4444'];

    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <header className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Review Center</h1>
            <p className="text-gray-500 mt-1">Enterprise Underwriting Management</p>
          </div>
          <div className="flex gap-4">
            <div className="text-right">
              <p className="text-xs font-bold text-gray-400 uppercase">System Status</p>
              <p className="text-green-500 font-bold flex items-center gap-1 justify-end">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Live Engine
              </p>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard icon={<Users className="text-blue-600" />} label="Total Requests" value={applications.length} />
          <StatCard icon={<Clock className="text-yellow-600" />} label="Awaiting Review" value={pending} color="text-yellow-600" />
          <StatCard icon={<TrendingUp className="text-green-600" />} label="Approval Rate" value={`${applications.length ? ((approved / applications.length) * 100).toFixed(0) : 0}%`} color="text-green-600" />
          <StatCard icon={<ShieldAlert className="text-red-600" />} label="High Risk" value={applications.filter(a => a.riskLevel === 'HIGH').length} color="text-red-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Charts */}
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col h-[450px]">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Volume Analytics</h2>
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={8} dataKey="value" stroke="none">
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {pieData.map((d, i) => (
                <div key={d.name} className="text-center">
                  <div className="text-[10px] uppercase font-bold text-gray-400">{d.name}</div>
                  <div className="text-sm font-bold" style={{ color: COLORS[i] }}>{d.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[450px]">
            <div className="p-6 border-b border-gray-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900">Recent Applications</h2>
              <button className="text-blue-600 text-sm font-bold hover:underline">View All</button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50/50 sticky top-0">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Applicant</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Score</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Rec.</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-gray-900">{app.applicantName}</p>
                        <p className="text-xs text-gray-400">{app.applicantEmail}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-black text-gray-700 bg-gray-100 px-2 py-1 rounded-lg">{app.score}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-bold ${app.recommendation === 'APPROVE' ? 'text-green-600' : 'text-yellow-600'}`}>
                          {app.recommendation}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={getStatusBadge(app.status)}>{app.status}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => setSelectedApp(app)}
                          className="p-2 bg-blue-50 text-blue-600 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <ArrowRight size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getFeedbackMessage = (app) => {
    const { status, recommendation, adminDecision, reasons } = app;
    
    // If the admin agreed with the engine, show the engine's actual generated reasons
    if ((status === 'REJECTED' && recommendation !== 'APPROVE') || 
        (status === 'APPROVED' && recommendation === 'APPROVE')) {
      if (reasons && reasons.length > 0) {
        return reasons.join(' ');
      }
    }
    
    // Fallback to explicit admin comments for overrides or manual reviews
    return adminDecision || 'Processed by administration.';
  };

  const UserDashboard = () => {
    return (
      <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
        <header className="flex justify-between items-center bg-blue-600 p-8 rounded-[2rem] text-white shadow-xl shadow-blue-100">
          <div>
            <h1 className="text-3xl font-black tracking-tight">Welcome back, {user.name}!</h1>
            <p className="text-blue-100 mt-1 opacity-80">Track your micro-credit applications in real-time.</p>
          </div>
          <button 
            onClick={() => window.location.href = '/apply'}
            className="bg-white text-blue-600 font-bold px-6 py-3 rounded-2xl hover:bg-blue-50 transition-all shadow-lg"
          >
            Apply New Loan
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {applications.length === 0 ? (
            <div className="lg:col-span-3 text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
              <FileText size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 font-medium">You haven't applied for any loans yet.</p>
            </div>
          ) : (
            applications.map(app => (
              <div key={app.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4">
                   <span className={getStatusBadge(app.status)}>{app.status}</span>
                </div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Amount Requested</p>
                    <p className="text-xl font-black text-gray-900">${app.requestedLoanAmount}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 text-center">
                  <div className="bg-gray-50 p-3 rounded-2xl">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Tenure</p>
                    <p className="text-sm font-bold">{app.loanTenureMonths} mo</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-2xl">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Credit Score</p>
                    <p className="text-sm font-bold text-blue-600">{app.score}</p>
                  </div>
                </div>

                {app.status !== 'PENDING' && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                     <p className="text-[10px] font-black text-gray-400 uppercase mb-2">
                       {app.status === 'REJECTED' ? 'Reason for Rejection' : 'Feedback'}
                     </p>
                     <div className="space-y-1 bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <p className="text-xs text-gray-700 font-medium leading-relaxed">
                           {getFeedbackMessage(app)}
                        </p>
                     </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      {user.role === 'ADMIN' ? <AdminDashboard /> : <UserDashboard />}
      {selectedApp && (
        <ReviewModal 
          application={selectedApp} 
          onClose={() => setSelectedApp(null)} 
          onRefresh={fetchData} 
        />
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value, color = "text-gray-900" }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 transition-all hover:scale-[1.02]">
    <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-2xl shadow-inner">
      {icon}
    </div>
    <div>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</p>
      <p className={`text-2xl font-black ${color}`}>{value}</p>
    </div>
  </div>
);

export default Dashboard;
