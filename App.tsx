
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import Inventory from './views/Inventory';
import POS from './views/POS';
import Reports from './views/Reports';
import Employees from './views/Employees';
import Purchases from './views/Purchases';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'inventory': return <Inventory />;
      case 'purchases': return <Purchases />;
      case 'pos': return <POS />;
      case 'reports': return <Reports />;
      case 'employees': return <Employees />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <main className="flex-1 p-8 overflow-y-auto max-h-screen">
        <div className="max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>
      
      {/* Hidden Global Print Overlay Support */}
      <style>{`
        @media print {
          #root > div { display: none !important; }
          #printable-invoice { display: block !important; position: absolute; top: 0; left: 0; width: 100%; z-index: 1000; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  );
};

export default App;
