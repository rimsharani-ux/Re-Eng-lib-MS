import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LayoutDashboard, Book, Users, ClipboardList, LogOut, Menu, X } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import BookManagement from '../components/BookManagement';
import MemberManagement from '../components/MemberManagement';
import BorrowManagement from '../components/BorrowManagement';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const [books, setBooks] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [borrows, setBorrows] = useState<any[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Fetch real data for stats
    const fetchStats = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [booksRes, membersRes, borrowsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/books', { headers }),
          axios.get('http://localhost:5000/api/members', { headers }),
          axios.get('http://localhost:5000/api/borrow', { headers })
        ]);
        setBooks(booksRes.data);
        setMembers(membersRes.data);
        setBorrows(borrowsRes.data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      }
    };
    fetchStats();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
    navigate('/login');
  };

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'books', label: 'Book Management', icon: Book },
    { id: 'members', label: 'Member Management', icon: Users },
    { id: 'borrow', label: 'Borrow & Return', icon: ClipboardList },
  ];

  // Calculate dynamic stats
  const totalBooks = books.length;
  const activeMembers = members.filter(m => m.isActive).length;
  const activeBorrows = borrows.filter(b => !b.isReturned);
  const totalFine = borrows.reduce((acc, curr) => acc + (curr.fine || 0), 0);

  // Prepare Chart Data
  const chartData = borrows.map(b => ({
    name: b.borrowDate.split('-').slice(1).join('/'),
    fine: b.fine
  })).slice(-10); // last 10 records

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between p-6 border-b">
            <h1 className="text-xl font-bold text-blue-600 flex items-center space-x-2">
              <Book className="w-6 h-6" />
              <span>Library Admin</span>
            </h1>
            <button className="md:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
          
          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                    activeTab === item.id 
                      ? 'bg-blue-50 text-blue-600 font-medium' 
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${activeTab === item.id ? 'text-blue-600' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all font-medium"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="bg-white shadow-sm border-b z-10">
          <div className="flex items-center justify-between p-4">
            <button className="md:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-6 h-6 text-gray-500" />
            </button>
            <div className="ml-auto flex items-center space-x-4">
              <span className="text-sm text-gray-500">Welcome, Admin</span>
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                A
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { title: 'Total Books', value: totalBooks, color: 'bg-blue-500' },
                  { title: 'Active Members', value: activeMembers, color: 'bg-green-500' },
                  { title: 'Active Borrows', value: activeBorrows.length, color: 'bg-purple-500' },
                  { title: 'Total Fines', value: `$${totalFine.toFixed(2)}`, color: 'bg-red-500' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full ${stat.color} bg-opacity-10 flex items-center justify-center`}>
                      <div className={`w-4 h-4 rounded-full ${stat.color}`}></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                      <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                 <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                   <h3 className="text-lg font-bold text-gray-800 mb-4">Fine Accumulation Trend</h3>
                   <div className="h-64 w-full">
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                         <defs>
                           <linearGradient id="colorFine" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                           </linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                         <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                         <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} tickFormatter={(value) => `$${value}`} />
                         <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                         <Area type="monotone" dataKey="fine" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorFine)" />
                       </AreaChart>
                     </ResponsiveContainer>
                   </div>
                 </div>

                 <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
                   <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Borrows & Fines</h3>
                   <div className="flex-1 overflow-y-auto space-y-4">
                     {activeBorrows.slice(0, 5).map((borrow) => (
                       <div key={borrow._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                         <div>
                           <p className="text-sm font-semibold text-gray-900">Book #{borrow.bookId}</p>
                           <p className="text-xs text-gray-500">Member #{borrow.memberId}</p>
                         </div>
                         <div className="text-right">
                           <p className={`text-sm font-bold ${borrow.fine > 0 ? 'text-red-500' : 'text-green-500'}`}>
                             {borrow.fine > 0 ? `$${borrow.fine.toFixed(2)}` : 'On Time'}
                           </p>
                           <p className="text-xs text-gray-400">Due: {borrow.dueDate}</p>
                         </div>
                       </div>
                     ))}
                     {activeBorrows.length === 0 && <p className="text-gray-500 text-sm">No active borrows.</p>}
                   </div>
                 </div>
              </div>
            </div>
          )}
          {activeTab === 'books' && (
            <BookManagement />
          )}
          {activeTab === 'members' && (
             <MemberManagement />
          )}
          {activeTab === 'borrow' && (
             <BorrowManagement />
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
