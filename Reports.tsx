
import React, { useMemo, useState } from 'react';

import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  PieChart as PieIcon, 
  Download,
  Filter
} from 'lucide-react';

const Reports: React.FC = () => {
//  const data = window.api.getAllData();
  const [timeRange, setTimeRange] = useState<'Day' | 'Week' | 'Month'>('Week');
  const [data, setData] = useState<any>({
    products: [],
    sales: [],
  });
  const stats = useMemo(() => {
  // agar data.sales undefined ya null ho to empty array use karo
  const sales = data.sales || [];

  const totalSales = sales.reduce((sum, s) => sum + (s.total || 0), 0);

  const totalProfit = sales.reduce((sum, s) => {
    const items = s.items || [];
    const saleProfit = items.reduce((pSum, item) => {
      const product = data.products.find(p => p.id === item.productId);
      const cost = product ? product.costPrice : 0;
      return pSum + ((item.price || 0) - cost) * (item.quantity || 0);
    }, 0);
    return sum + saleProfit - (s.discount || 0);
  }, 0);

  const categorySales = sales.reduce((acc: any, s) => {
    const items = s.items || [];
    items.forEach(item => {
      const p = data.products.find(prod => prod.id === item.productId);
      const cat = p?.category || 'Unknown';
      acc[cat] = (acc[cat] || 0) + (item.total || 0);
    });
    return acc;
  }, {});

  const pieData = Object.keys(categorySales).map(key => ({
    name: key,
    value: categorySales[key]
  }));

  return { totalSales, totalProfit, pieData };
}, [data]);




  const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Business Analytics</h1>
          <p className="text-sm text-slate-500">Comprehensive overview of sales and profitability</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border bg-white rounded-lg text-sm font-medium hover:bg-slate-50">
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
              <TrendingUp size={24} />
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+12.5%</span>
          </div>
          <p className="text-sm text-slate-500 font-medium">Total Revenue</p>
          <p className="text-2xl font-black text-slate-900">₨ {stats.totalSales.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
              <DollarSign size={24} />
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">+8.2%</span>
          </div>
          <p className="text-sm text-slate-500 font-medium">Net Profit</p>
          <p className="text-2xl font-black text-slate-900">₨ {stats.totalProfit.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
              <PieIcon size={24} />
            </div>
          </div>
          <p className="text-sm text-slate-500 font-medium">Margin Rate</p>
          <p className="text-2xl font-black text-slate-900">
            {stats.totalSales > 0 ? ((stats.totalProfit / stats.totalSales) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold">Revenue by Category</h2>
            <div className="flex gap-2">
              <button onClick={() => setTimeRange('Day')} className={`text-xs px-2 py-1 rounded ${timeRange === 'Day' ? 'bg-slate-800 text-white' : 'bg-slate-100'}`}>Day</button>
              <button onClick={() => setTimeRange('Week')} className={`text-xs px-2 py-1 rounded ${timeRange === 'Week' ? 'bg-slate-800 text-white' : 'bg-slate-100'}`}>Week</button>
              <button onClick={() => setTimeRange('Month')} className={`text-xs px-2 py-1 rounded ${timeRange === 'Month' ? 'bg-slate-800 text-white' : 'bg-slate-100'}`}>Month</button>
            </div>
          </div>
          <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {stats.pieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="text-xs font-medium text-slate-600">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold mb-6">Profitability Trend</h2>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.sales.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(val) => val.split('T')[0].split('-').slice(2).join('/')} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
