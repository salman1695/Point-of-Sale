
import React, { useMemo, useEffect, useState } from 'react';

import { 
  TrendingUp, 
  AlertCircle, 
  Package, 
  UserRound,
  Calendar
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const Dashboard: React.FC = () => {
const [stats, setStats] = useState({
  totalSalesToday: 0,
  lowStockCount: 0,
  totalProducts: 0,
  totalEmployees: 0
});

const [data, setData] = useState({
  sales: [],
  products: [],
  employees: []
});




useEffect(() => {
  const loadData = async () => {
    const allData = await window.api.getAllData();

    const today = new Date().toISOString().split('T')[0];
const totalSalesToday = (allData.sales || [])
  .filter(s => {
    const d = new Date(s.date).toISOString().split('T')[0];
    return d === today;
  })
  .reduce((sum, s) => sum + Number(s.total || 0), 0);


    const lowStockCount = (allData.products || [])
      .filter(p => p.stock <= p.minStockLevel).length;

    setStats({
      totalSalesToday,
      lowStockCount,
      totalProducts: allData.products?.length || 0,
      totalEmployees: allData.employees?.length || 0
    });

    setData({
      sales: allData.sales || [],
      products: allData.products || [],
      employees: allData.employees || []
    });
  };

  loadData();
}, []);


  const salesData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const daySales = (data.sales || []).filter(
  s => s?.date && s.date.startsWith(date)
);

      return {
        name: date.split('-').slice(2).join('/'),
        total: Math.round(
  daySales.reduce((sum, s) => sum + (s.total || 0), 0)
)
      };
    });
  }, [data?.sales]);

 const recentSales = (data.sales || []).slice(-5).reverse();

  const lowStock = (data.products || []).filter(
  p => p.stock <= p.minStockLevel
);



  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">Shop Overview</h1>
        <div className="flex items-center gap-2 text-sm text-slate-500 bg-white px-3 py-1 rounded-lg border">
          <Calendar size={16} />
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </div>
      </header>


      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={<TrendingUp className="text-emerald-600" />} 
          label="Today's Sales" 
          value={`₨ ${Math.floor(stats.totalSalesToday).toLocaleString()}`}

         
          color="bg-emerald-50"
        />
        <StatCard 
          icon={<AlertCircle className="text-amber-600" />} 
          label="Low Stock Alert" 
          value={stats.lowStockCount.toString()}
          color="bg-amber-50"
        />
        <StatCard 
          icon={<Package className="text-blue-600" />} 
          label="Total Products" 
          value={stats.totalProducts.toString()}
          color="bg-blue-50"
        />
        <StatCard 
          icon={<UserRound className="text-purple-600" />} 
          label="Employees" 
          value={stats.totalEmployees.toString()}
          color="bg-purple-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-semibold mb-6">Weekly Sales Performance</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" >
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Low Stock Items</h2>
          <div className="space-y-4">
            {lowStock.length > 0 ? (
              lowStock.slice(0, 5).map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600">{item.stock} left</p>
                    <p className="text-[10px] text-slate-400">Min: {item.minStockLevel}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 text-center py-8">All stock levels are healthy.</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-lg font-semibold">Recent Sales</h2>
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-medium">
            <tr>
              <th className="px-6 py-3">Order ID</th>
              <th className="px-6 py-3">Served By</th>
              <th className="px-6 py-3">Payment</th>
              <th className="px-6 py-3">Total</th>
              <th className="px-6 py-3">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recentSales.map(sale => (
              <tr key={sale.id} className="text-sm hover:bg-slate-50">
                <td className="px-6 py-4 font-mono text-xs">{sale.id}</td>
                <td className="px-6 py-4 font-medium">{data.employees.find(e => e.id === sale.employeeId)?.name || 'N/A'}</td>
               {/* <td className="px-6 py-4">{sale.items?.length || 0} items</td> */}
       <td className="px-6 py-4">
  {sale.paymentMethod || 'Cash' }
</td>


                <td className="px-6 py-4 font-semibold text-slate-900">₨ {sale.total.toLocaleString()}</td>
                <td className="px-6 py-4 text-slate-500">{new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: string, color: string }) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
    <div className={`p-3 rounded-lg ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium">{label}</p>
      <p className="text-xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

export default Dashboard;
