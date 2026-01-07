import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { FiHome, FiFileText, FiBarChart2 } from 'react-icons/fi';
import Dashboard from './components/Dashboard';
import InvoiceList from './components/InvoiceList';
import InvoiceDetail from './components/InvoiceDetail';
import InvoiceForm from './components/InvoiceForm';

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <Link to="/" className="flex items-center gap-2">
                  <div className="p-2 bg-blue-600 rounded-lg">
                    <FiFileText className="text-white text-xl" />
                  </div>
                  <span className="text-xl font-bold text-gray-900">SmartInvoice</span>
                </Link>
              </div>

              <div className="flex items-center gap-6">
                <NavLink to="/" icon={<FiHome size={18} />} text="Dashboard" />
                <NavLink to="/invoices" icon={<FiFileText size={18} />} text="Invoices" />
                <NavLink to="/reports" icon={<FiBarChart2 size={18} />} text="Reports" />
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/invoices" element={<InvoiceList />} />
            <Route path="/invoices/new" element={<InvoiceForm />} />
            <Route path="/invoices/:id" element={<InvoiceDetail />} />
            <Route path="/invoices/:id/edit" element={<InvoiceForm />} />
          </Routes>
        </main>

        <Toaster position="top-right" />
      </div>
    </Router>
  );
};

const NavLink: React.FC<{ to: string; icon: React.ReactNode; text: string }> = ({ to, icon, text }) => (
  <Link
    to={to}
    className="flex items-center gap-2 text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors"
  >
    {icon}
    <span className="font-medium">{text}</span>
  </Link>
);

export default App;
