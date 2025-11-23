import { useState } from 'react';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import AttendanceControl from './components/AttendanceControl';
import HarvestControl from './components/HarvestControl';
import PaymentSummary from './components/PaymentSummary';
import FumigationControl from './components/FumigationControl';
import MaterialControl from './components/MaterialControl';
import BoxControl from './components/BoxControl';
import InvoiceControl from './components/InvoiceControl';
import LoanControl from './components/LoanControl';
import WorkReportPage from './components/WorkReportPage';

function App() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <Dashboard onSectionChange={setActiveSection} />;
      case 'attendance':
        return <AttendanceControl />;
      case 'workreport':
        return <WorkReportPage />;
      case 'harvest':
        return <HarvestControl />;
      case 'payments':
        return <PaymentSummary />;
      case 'fumigation':
        return <FumigationControl />;
      case 'material':
        return <MaterialControl />;
      case 'boxes':
        return <BoxControl />;
      case 'invoices':
        return <InvoiceControl />;
      case 'loans':
        return <LoanControl />;
      default:
        return <Dashboard onSectionChange={setActiveSection} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 relative overflow-hidden">
      {/* Animated Background Pattern */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute inset-0 dot-pattern"></div>
      </div>

      {/* Particle Effects */}
      <div className="fixed inset-0 particles-bg pointer-events-none"></div>

      {/* Main Content */}
      <div className="flex h-screen relative z-10">
        <Navigation
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
        <main className="flex-1 overflow-auto">
          {/* Content with Fade Transition */}
          <div key={activeSection} className="animate-fade-in">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;