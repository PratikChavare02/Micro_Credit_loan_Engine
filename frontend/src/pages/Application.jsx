import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { CheckCircle, AlertTriangle, XCircle, ShieldCheck, FileText, Send, ArrowRight } from 'lucide-react';

const Application = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const onSubmit = async (data) => {
    setLoading(true);
    setError(null);
    try {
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
      });
      setResult(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error processing application');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (rec) => {
    if (rec === 'APPROVE') return <CheckCircle className="h-16 w-16 text-green-500" />;
    if (rec === 'REVIEW') return <AlertTriangle className="h-16 w-16 text-yellow-500" />;
    return <XCircle className="h-16 w-16 text-red-500" />;
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Section */}
        <div className="lg:col-span-5 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
              <FileText size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Loan Application</h2>
              <p className="text-sm text-gray-500">Provide your financial details for evaluation</p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Full Name</label>
                <input type="text" {...register('applicantName', { required: true })} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Email</label>
                <input type="email" {...register('applicantEmail', { required: true })} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm" placeholder="john@example.com" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Loan Amount ($)</label>
                <input type="number" {...register('requestedLoanAmount', { required: true, min: 1 })} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-bold" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Tenure (Months)</label>
                <input type="number" {...register('loanTenureMonths', { required: true, min: 1, max: 120 })} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-bold" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Monthly Income ($)</label>
                <input type="number" {...register('monthlyIncome', { required: true, min: 0 })} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-bold" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Monthly Expense ($)</label>
                <input type="number" {...register('monthlyExpense', { required: true, min: 0 })} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-bold" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-50">
               <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Existing Loans</label>
                <input type="number" {...register('existingLoans', { required: true, min: 0 })} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Credit (Mo.)</label>
                <input type="number" {...register('creditHistoryMonths', { required: true, min: 0 })} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Defaults</label>
                <input type="number" {...register('defaults', { required: true, min: 0 })} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm" />
              </div>
            </div>

            <button 
              disabled={loading} 
              type="submit" 
              className="w-full flex items-center justify-center gap-2 py-4 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-100 transition-all transform hover:-translate-y-0.5 disabled:bg-gray-400 disabled:transform-none mt-6"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Submit Application <Send size={18} /></>
              )}
            </button>
            {error && <div className="text-red-500 mt-4 text-center bg-red-50 p-3 rounded-xl text-xs font-bold">{error}</div>}
          </form>
        </div>

        {/* Result Section */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 animate-in zoom-in-95 duration-500 h-full flex flex-col">
              <div className="flex-1">
                <div className="flex justify-between items-start mb-8">
                   <div>
                      <h2 className="text-3xl font-black text-gray-900 tracking-tight">Success!</h2>
                      <p className="text-gray-500 font-medium">Your application is now <span className="text-yellow-600 font-bold">Pending Review</span></p>
                   </div>
                   <div className="px-4 py-2 bg-yellow-50 text-yellow-600 rounded-2xl font-bold text-xs border border-yellow-100 uppercase tracking-widest">
                      In Queue
                   </div>
                </div>

                <div className="bg-gray-50 rounded-3xl p-8 mb-8 border border-gray-100 flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle size={40} />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 mb-2">Application Received</h3>
                  <p className="text-gray-500 font-medium max-w-sm">
                    We have successfully received your micro-credit application. Our underwriters will review your financial details shortly.
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-gray-100">
                 <button 
                  onClick={() => window.location.href = '/dashboard'}
                  className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
                 >
                   Go to My Dashboard <ArrowRight size={18} />
                 </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-100/50 rounded-[2.5rem] border-4 border-dashed border-gray-200 h-full flex flex-col items-center justify-center text-center p-10 opacity-60">
              <div className="p-6 bg-white rounded-full shadow-lg mb-6">
                 <ShieldCheck className="h-16 w-16 text-blue-100" />
              </div>
              <h3 className="text-2xl font-black text-gray-400 tracking-tight">System Ready</h3>
              <p className="text-gray-400 mt-2 font-medium max-w-xs">Fill out the loan application details on the left to trigger the underwriting engine evaluation.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Application;
