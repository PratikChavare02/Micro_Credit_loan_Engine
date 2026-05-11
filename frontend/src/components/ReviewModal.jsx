import React, { useState } from 'react';
import { X, CheckCircle, XCircle, AlertCircle, MessageSquare } from 'lucide-react';
import axios from 'axios';

const ReviewModal = ({ application, onClose, onRefresh }) => {
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  
  if (!application) return null;

  const handleAction = async (status) => {
    // Validation: Require comment if rejecting an APPROVED recommendation
    if (status === 'REJECTED' && application.recommendation === 'APPROVE' && !comment.trim()) {
      setError('A comment is mandatory when rejecting a loan that was recommended for approval.');
      return;
    }

    // Validation: Require comment if approving a REJECTED/REVIEW recommendation
    if (status === 'APPROVED' && application.recommendation !== 'APPROVE' && !comment.trim()) {
      setError('A comment is mandatory when approving a loan that was NOT recommended for approval.');
      return;
    }
    
    setError('');

    try {
      await axios.put(`/api/admin/loan/${application.id}/status`, { 
        status, 
        adminDecision: comment 
      });
      onRefresh();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const getStatusColor = (val) => {
    if (val === 'APPROVE' || val === 'APPROVED' || val === 'LOW') return 'text-green-600';
    if (val === 'REJECT' || val === 'REJECTED' || val === 'HIGH') return 'text-red-600';
    return 'text-yellow-600';
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Application Review</h2>
            <p className="text-sm text-gray-500">ID: #{application.id} • {application.applicantName}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Financial Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
              <p className="text-xs text-gray-500 uppercase font-bold">Income</p>
              <p className="text-lg font-bold text-gray-900">${application.monthlyIncome}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
              <p className="text-xs text-gray-500 uppercase font-bold">Expense</p>
              <p className="text-lg font-bold text-gray-900">${application.monthlyExpense}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
              <p className="text-xs text-gray-500 uppercase font-bold">Requested</p>
              <p className="text-lg font-bold text-gray-900">${application.requestedLoanAmount}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
              <p className="text-xs text-gray-500 uppercase font-bold">Tenure</p>
              <p className="text-lg font-bold text-gray-900">{application.loanTenureMonths} mo</p>
            </div>
          </div>

          {/* Engine Analysis */}
          <div className="bg-blue-50/50 rounded-3xl p-6 border border-blue-100">
            <h3 className="text-sm font-bold text-blue-800 uppercase mb-4 tracking-wider">Engine Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-xs text-blue-600 font-bold mb-1">CREDIT SCORE</p>
                <p className="text-3xl font-black text-gray-900">{application.score}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-blue-600 font-bold mb-1">RISK LEVEL</p>
                <p className={`text-xl font-black uppercase ${getStatusColor(application.riskLevel)}`}>{application.riskLevel}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-blue-600 font-bold mb-1">RECOMMENDATION</p>
                <p className={`text-xl font-black uppercase ${getStatusColor(application.recommendation)}`}>{application.recommendation}</p>
              </div>
            </div>
          </div>

          {/* Explanation Reasons */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase mb-3 flex items-center gap-2">
              <AlertCircle size={16} className="text-blue-600" />
              Explainability Insights
            </h3>
            <div className="space-y-2">
              {application.reasons?.map((reason, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                  <p className="text-sm text-gray-700">{reason}</p>
                </div>
              ))}
            </div>
          </div>
          
          {/* Admin Decision Comment */}
          <div className="pt-4 border-t border-gray-100">
             <label className="text-sm font-bold text-gray-900 uppercase mb-2 flex items-center gap-2">
                <MessageSquare size={16} className="text-gray-500" />
                Admin Override / Decision Notes
             </label>
             <textarea 
               value={comment}
               onChange={(e) => setComment(e.target.value)}
               placeholder="Add context for your decision (Mandatory if overriding engine recommendation)"
               className="w-full mt-2 p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
               rows={3}
             />
             {error && <p className="text-red-500 text-xs mt-2 font-bold flex items-center gap-1"><AlertCircle size={14} />{error}</p>}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-6 border-t border-gray-100 bg-white grid grid-cols-2 gap-4">
          <button 
            onClick={() => handleAction('REJECTED')}
            className="flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-all border border-red-100"
          >
            <XCircle size={20} /> Reject Loan
          </button>
          <button 
            onClick={() => handleAction('APPROVED')}
            className="flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-green-600 text-white font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-200"
          >
            <CheckCircle size={20} /> Approve Loan
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
