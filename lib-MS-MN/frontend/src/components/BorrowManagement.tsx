import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowRightLeft, CornerDownLeft, X, AlertCircle } from 'lucide-react';

interface BorrowRecord {
  _id: string;
  recordId: number;
  bookId: number;
  memberId: number;
  borrowDate: string;
  dueDate: string;
  returnDate: string;
  fine: number;
  isReturned: boolean;
}

const BorrowManagement = () => {
  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  
  const [borrowData, setBorrowData] = useState({ bookId: '', memberId: '' });
  const [returnData, setReturnData] = useState({ recordId: '' });
  const [error, setError] = useState('');

  const fetchRecords = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/borrow', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecords(res.data);
    } catch (error) {
      console.error('Error fetching records', error);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/borrow/issue', {
        bookId: parseInt(borrowData.bookId),
        memberId: parseInt(borrowData.memberId)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsBorrowModalOpen(false);
      fetchRecords();
      setBorrowData({ bookId: '', memberId: '' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to issue book');
    }
  };

  const handleReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/borrow/return', {
        recordId: parseInt(returnData.recordId)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`Book returned! Fine: $${res.data.record.fine.toFixed(2)}`);
      setIsReturnModalOpen(false);
      fetchRecords();
      setReturnData({ recordId: '' });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to return book');
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Borrow & Return</h2>
        <div className="flex gap-3">
          <button 
            onClick={() => { setError(''); setIsBorrowModalOpen(true); }}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition"
          >
            <ArrowRightLeft className="w-5 h-5" /> Issue Book
          </button>
          <button 
            onClick={() => { setError(''); setIsReturnModalOpen(true); }}
            className="bg-white border-2 border-purple-600 text-purple-600 hover:bg-purple-50 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition"
          >
            <CornerDownLeft className="w-5 h-5" /> Return Book
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm">
                <th className="p-4 font-semibold">Record ID</th>
                <th className="p-4 font-semibold">Book ID</th>
                <th className="p-4 font-semibold">Member ID</th>
                <th className="p-4 font-semibold">Borrow Date</th>
                <th className="p-4 font-semibold">Due Date</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Fine</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                  <td className="p-4 font-medium text-gray-900">#{record.recordId}</td>
                  <td className="p-4 text-gray-600">#{record.bookId}</td>
                  <td className="p-4 text-gray-600">#{record.memberId}</td>
                  <td className="p-4 text-gray-600">{record.borrowDate}</td>
                  <td className="p-4 text-gray-600">{record.dueDate}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${record.isReturned ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                      {record.isReturned ? 'Returned' : 'Active'}
                    </span>
                  </td>
                  <td className="p-4 text-gray-900 font-medium">
                    ${record.fine.toFixed(2)}
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">No borrowing records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Borrow Modal */}
      {isBorrowModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">Issue Book</h3>
              <button onClick={() => setIsBorrowModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleBorrow} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Member ID</label>
                <input required type="number" value={borrowData.memberId} onChange={e => setBorrowData({...borrowData, memberId: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Book ID</label>
                <input required type="number" value={borrowData.bookId} onChange={e => setBorrowData({...borrowData, bookId: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="submit" className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition">Issue Book</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return Modal */}
      {isReturnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">Return Book</h3>
              <button onClick={() => setIsReturnModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleReturn} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Record ID</label>
                <input required type="number" value={returnData.recordId} onChange={e => setReturnData({recordId: e.target.value})} placeholder="Enter the active Record ID" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="submit" className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition">Return Book</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BorrowManagement;
