import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { CheckCircle, AlertTriangle, XCircle, ShieldCheck } from 'lucide-react';

const Application = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const onSubmit = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('/api/loan/apply', {
        applicantName: data.applicantName,
        applicantEmail: data.applicantEmail,
        requestedLoanAmount: parseFloat(data.requestedLoanAmount),
        loanTenureMonths: parseInt(data.loanTenureMonths),
        monthlyIncome: parseFloat(data.monthlyIncome),
        monthlyExpense: parseFloat(data.monthlyExpense),
        existingLoans: parseInt(data.existingLoans),
        creditHistoryMonths: parseInt(data.creditHistoryMonths),
        defaults: parseInt(data.defaults)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error processing application');
    } finally {
      setLoading(false);
    }
  };

  const StatusIcon = ({ status }) => {
    if (status === 'APPROVED') return <CheckCircle className="h-16 w-16 text-green-500" />;
    if (status === 'REVIEW') return <AlertTriangle className="h-16 w-16 text-yellow-500" />;
    return <XCircle className="h-16 w-16 text-red-500" />;
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="glass p-8 rounded-2xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Loan Application</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Applicant Name</label>
              <input type="text" {...register('applicantName', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Applicant Email</label>
              <input type="email" {...register('applicantEmail', { required: true })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Requested Loan Amount ($)</label>
              <input type="number" {...register('requestedLoanAmount', { required: true, min: 1 })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Loan Tenure (Months)</label>
              <input type="number" {...register('loanTenureMonths', { required: true, min: 1, max: 120 })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Monthly Income ($)</label>
              <input type="number" {...register('monthlyIncome', { required: true, min: 0 })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Monthly Expense ($)</label>
              <input type="number" {...register('monthlyExpense', { required: true, min: 0 })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Existing Loans</label>
              <input type="number" {...register('existingLoans', { required: true, min: 0 })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Credit History (Months)</label>
              <input type="number" {...register('creditHistoryMonths', { required: true, min: 0 })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Previous Defaults</label>
              <input type="number" {...register('defaults', { required: true, min: 0 })} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <button disabled={loading} type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors mt-6">
              {loading ? 'Evaluating Engine...' : 'Evaluate Application'}
            </button>
            {error && <div className="text-red-500 mt-2 text-sm">{error}</div>}
          </form>
        </div>

        {/* Result Section */}
        {result ? (
          <div className="glass p-8 rounded-2xl flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Engine Result</h2>
              <div className="flex items-center gap-6 mb-8 bg-white/50 p-6 rounded-xl">
                <StatusIcon status={result.decision} />
                <div>
                  <div className="text-sm font-medium text-gray-500 uppercase">Decision Status</div>
                  <div className={`text-3xl font-extrabold ${result.decision === 'APPROVED' ? 'text-green-600' : result.decision === 'REVIEW' ? 'text-yellow-600' : 'text-red-600'}`}>
                    {result.decision}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-white/50 p-4 rounded-xl text-center">
                  <div className="text-xs text-gray-500 uppercase">Credit Score</div>
                  <div className="text-2xl font-bold text-blue-900">{result.score}</div>
                </div>
                <div className="bg-white/50 p-4 rounded-xl text-center">
                  <div className="text-xs text-gray-500 uppercase">DTI Ratio</div>
                  <div className="text-2xl font-bold text-blue-900">{result.dti}%</div>
                </div>
                <div className="bg-white/50 p-4 rounded-xl text-center">
                  <div className="text-xs text-gray-500 uppercase">Risk Level</div>
                  <div className="text-xl font-bold text-blue-900 mt-1">{result.riskLevel}</div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-3">Explainability Report</h3>
                <ul className="space-y-2">
                  {result.reasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                      <div className="min-w-2 mt-1.5 h-2 rounded-full bg-blue-400"></div>
                      <span className="text-sm text-gray-700">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="glass p-8 rounded-2xl flex items-center justify-center opacity-50">
            <div className="text-center">
              <ShieldCheck className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-lg text-gray-500">Fill out the form to see the engine evaluation.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Application;
