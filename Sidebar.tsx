
import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  UserRound, 
  BarChart3,
  Truck
} from 'lucide-react';
import Logo from './Logo';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', label: 'Point of Sale', icon: ShoppingCart },
    { id: 'inventory', label: 'Inventory List', icon: Package },
    { id: 'purchases', label: 'Stock Entry', icon: Truck },
    { id: 'employees', label: 'Employees', icon: UserRound },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col no-print">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="bg-white text-slate-900 p-1 rounded-full overflow-hidden">
          <Logo size={40} />
        </div>
        <div className="font-bold text-sm leading-tight uppercase tracking-tighter">
          AK Sports<br/>
          <span className="text-[10px] text-slate-400 font-normal tracking-normal">& Stationers</span>
        </div>
      </div>
      
      <nav className="flex-1 mt-6 px-3">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 mb-1 rounded-lg transition-colors ${
              currentView === item.id 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 p-2">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold border border-slate-600">
            AK
          </div>
          <div>
            <p className="text-sm font-medium text-slate-200">Admin User</p>
            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Manager</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
