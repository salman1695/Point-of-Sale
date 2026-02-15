
import React, { useState , useEffect } from 'react';

import { AppData, Product, Purchase, PurchaseItem } from '../types';
// Fixed: Added missing 'Package' import from lucide-react
import { Plus, Search, Trash2, Save, History, Truck, Package } from 'lucide-react';

const Purchases: React.FC = () => {
const [data, setData] = useState<AppData>({
  products: [],
  suppliers: [],
  employees: [],
  sales: [],
  purchases: []
});

  const [supplierName, setSupplierName] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showHistory, setShowHistory] = useState(false);

const loadData = async () => {
  const d = await window.api.getAllData();
  setData({
  products: d.products || [],
  suppliers: d.suppliers || [],
  employees: d.employees || [],
  sales: d.sales || [],
  purchases: d.purchases || []
});

};
useEffect(() => {
  loadData();
}, []);


  const filteredProducts = data.products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addItem = (product: Product) => {
    const existing = items.find(i => i.productId === product.id);
    if (existing) {
      setItems(items.map(i => i.productId === product.id ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.purchasePrice } : i));
    } else {
      setItems([...items, {
        productId: product.id,
        name: product.name,
        quantity: 1,
        purchasePrice: product.costPrice,
        total: product.costPrice
      }]);
    }
    setSearchTerm('');
  };

  const updateItem = (productId: string, field: keyof PurchaseItem, value: any) => {
    setItems(items.map(item => {
      if (item.productId === productId) {
        const updated = { ...item, [field]: value };
        updated.total = updated.quantity * updated.purchasePrice;
        return updated;
      }
      return item;
    }));
  };

   const handleSave = async () => {
  if (!supplierName || items.length === 0) {
    alert("Please enter supplier name and at least one item.");
    return;
  }

  const purchase: Purchase = {
    id: 'PUR-' + Date.now().toString().slice(-6),
    supplierName,
    invoiceNumber,
    date: new Date().toISOString(),
    items,
    totalAmount: items.reduce((sum, i) => sum + i.total, 0),
    notes
  };

  await window.api.addPurchase(purchase);
  await loadData();

  setItems([]);
  setSupplierName('');  
  setInvoiceNumber('');
  setNotes('');

  alert("Stock-In successful. Inventory levels updated.");
};


  if (showHistory) {
    return (
      <div className="space-y-6">
        <header className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-slate-800">Purchase History</h1>
          <button onClick={() => setShowHistory(false)} className="bg-slate-800 text-white px-4 py-2 rounded-lg flex items-center gap-2">
            <Plus size={18} /> New Stock-In
          </button>
        </header>
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs uppercase font-bold text-slate-500">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Supplier</th>
                <th className="px-6 py-3">Invoice #</th>
                <th className="px-6 py-3">Items</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.purchases.slice().reverse().map(p => (
                <tr key={p.id} className="text-sm hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono font-bold text-xs">{p.id}</td>
                  <td className="px-6 py-4">{p.supplierName}</td>
                  <td className="px-6 py-4">{p.invoiceNumber || 'N/A'}</td>
                  <td className="px-6 py-4">{p.items.length} types</td>
                  <td className="px-6 py-4 font-bold">₨ {p.totalAmount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-500">{new Date(p.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-6 h-[calc(100vh-120px)]">
      <div className="col-span-8 flex flex-col gap-4">
        <div className="bg-white p-4 rounded-xl border shadow-sm space-y-4">
          <h2 className="font-black uppercase tracking-widest text-xs flex items-center gap-2">
            <Truck size={16} /> Supplier & Invoice Details
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <input 
              placeholder="Supplier Name" 
              className="border p-2 rounded-lg outline-none focus:ring-2 focus:ring-slate-800 text-sm"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
            />
            <input 
              placeholder="Supplier Invoice #" 
              className="border p-2 rounded-lg outline-none focus:ring-2 focus:ring-slate-800 text-sm"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white flex-1 rounded-xl border shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
            <h2 className="font-bold text-sm uppercase">Items to Stock-In</h2>
            <button onClick={() => setShowHistory(true)} className="text-xs flex items-center gap-1 text-slate-500 hover:text-slate-900 font-bold">
              <History size={14} /> View Recent
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {items.map(item => (
              <div key={item.productId} className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg border">
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-800">{item.name}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex flex-col">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Cost Price</label>
                    <input 
                      type="number" 
                      className="w-24 border rounded px-2 py-1 text-xs font-black"
                      value={item.purchasePrice}
                      onChange={(e) => updateItem(item.productId, 'purchasePrice', Number(e.target.value))}
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-[9px] font-bold text-slate-400 uppercase">Qty</label>
                    <input 
                      type="number" 
                      className="w-16 border rounded px-2 py-1 text-xs font-black"
                      value={item.quantity}
                      onChange={(e) => updateItem(item.productId, 'quantity', Number(e.target.value))}
                    />
                  </div>
                  <div className="w-20 text-right font-black text-sm">₨ {item.total}</div>
                  <button onClick={() => setItems(items.filter(i => i.productId !== item.productId))} className="text-red-400 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-2 opacity-50">
                <Package size={48} />
                <p>Search and select products to increase stock</p>
              </div>
            )}
          </div>
          <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
            <div className="text-sm font-bold">Grand Total: ₨ {items.reduce((sum, i) => sum + i.total, 0).toLocaleString()}</div>
            <button 
              onClick={handleSave}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-black uppercase text-xs flex items-center gap-2 shadow-lg shadow-emerald-900/40"
            >
              <Save size={16} /> Complete Purchase
            </button>
          </div>
        </div>
      </div>

      <div className="col-span-4 flex flex-col gap-4">
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              placeholder="Search product..." 
              className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-slate-800 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 bg-white rounded-xl border shadow-sm overflow-y-auto p-4 space-y-2">
          {filteredProducts.map(p => (
            <button 
              key={p.id} 
              onClick={() => addItem(p)}
              className="w-full text-left p-3 hover:bg-slate-50 border border-transparent hover:border-slate-200 rounded-lg transition-all flex justify-between items-center group"
            >
              <div>
                <p className="text-sm font-bold group-hover:text-emerald-600">{p.name}</p>
                <p className="text-[10px] text-slate-400 font-mono">Stock: {p.stock}</p>
              </div>
              <Plus size={16} className="text-slate-300 group-hover:text-emerald-500" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Purchases;
