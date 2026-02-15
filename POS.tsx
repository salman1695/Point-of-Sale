
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Product, Sale, SaleItem, Employee, AppData } from '../types';
import { 
  Search, 
  Trash2, 
  Plus, 
  Minus, 
  Printer, 
  CreditCard, 
  Banknote,
  UserRound,
  ShoppingCart,
  Percent,
  X
} from 'lucide-react';
import Logo from '../components/Logo';

const POS: React.FC = () => {
  const [data, setData] = useState<AppData>({
  products: [],
  suppliers: [],
  employees: [],
  sales: [],
  purchases: []
});

  const [cart, setCart] = useState<SaleItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(data.employees[0]?.id || '');
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(5);
  const [cashReceived, setCashReceived] = useState<number | string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const loadData = async () => {
    const d = await window.api.getAllData();
    
    setData(d);
    };

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
     searchInputRef.current?.focus();
  }, []);

  useEffect(() => {
  if (data.employees.length && !selectedEmployeeId) {
    setSelectedEmployeeId(data.employees[0].id);
  }
}, [data.employees]);

 

  const filteredProducts = data.products.filter(p => 
  p.stock > 0 && (
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.sku || '').toLowerCase().includes(search.toLowerCase())
  )
);


  const addToCart = (product: Product) => {
     if (product.stock <= 0) return; // 🔒 safety lock
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item => item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) *   item.price }
          : item
        );
      }
      return [...prev, {
        productId: product.id,
        name: product.name,
        quantity: 1,
        price: product.salePrice,
        total: product.salePrice
      }];
    });
    setSearch('');
    searchInputRef.current?.focus();
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.productId === productId) {
        const product = data.products.find(p => p.id === productId);
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        if (product && newQty > product.stock) return item;
        return { ...item, quantity: newQty, total: newQty * item.price };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  // Calculation Flow: Subtotal -> Discount -> Tax -> Grand Total
  const round = (n: number) => Math.round(n);

const subtotal = useMemo(
  () => round(cart.reduce((sum, item) => sum + item.total, 0)),
  [cart]
);

const afterDiscount = useMemo(
  () => round(subtotal - discount),
  [subtotal, discount]
);

const taxAmount = useMemo(
  () => round(afterDiscount * (taxRate / 100)),
  [afterDiscount, taxRate]
);

const total = useMemo(
  () => round(afterDiscount + taxAmount),
  [afterDiscount, taxAmount]
);

  const changeDue = useMemo(() => {
  const cash = Number(cashReceived) || 0;
  return round(Math.max(0, cash - total));
}, [cashReceived, total]);


 
const handleCheckout = async (method: 'Cash' | 'Card') => {
  if (cart.length === 0) return;

  const cash = typeof cashReceived === 'number'
    ? cashReceived
    : parseFloat(cashReceived) || 0;

  if (method === 'Cash' && cash < total) {
    alert('Insufficient cash received');
    return;
  }
    
   setIsProcessing(true);
  const invoiceNo = 'INV-' + Date.now().toString().slice(-6);

const sale: Sale = {
  id: invoiceNo,
  invoiceNumber: invoiceNo,
  employeeId: selectedEmployeeId,
  date: new Date().toISOString(),
  items: cart,

  subtotal,
  discount,
  taxRate,
  tax:taxAmount,
  total,

  paymentMethod: method,
  cashReceived: method === 'Cash' ? cash : undefined
};

 try {
    await window.api.addSale(sale);      // ✅ SAVE SALE
    await loadData();            // ✅ REFRESH PRODUCTS (stock update)

    setLastSale(sale);
    setShowInvoice(true);

    // RESET STATE
    setCart([]);
    setDiscount(0);
    setCashReceived('');
  } catch (err) {
    console.error(err);
    alert('Checkout failed');
  } finally {
    setIsProcessing(false);
  }




  };
if (!data.products.length || !data.employees.length) {
  return <div className="p-6">Loading POS...</div>;
}



  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-120px)]">
      {/* Selection */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="bg-white p-4 rounded-xl border shadow-sm">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search product..."
              className="w-full pl-12 pr-10 py-3 border-2 border-slate-100 rounded-xl focus:border-emerald-500 outline-none text-lg transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-white rounded-xl border shadow-sm p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filteredProducts.map(product => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="group p-4 bg-slate-50 border rounded-xl text-left hover:border-emerald-500 hover:bg-emerald-50 transition-all flex flex-col justify-between h-36 relative shadow-sm"
              >
                <div>
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{product.category}</p>
                  <p className="font-bold text-slate-800 line-clamp-2 leading-tight mt-1">{product.name}</p>
                </div>
                <div className="flex justify-between items-end border-t border-slate-200/50 pt-2 mt-2">
                  <p className="font-black text-lg text-slate-900">₨ {product.salePrice}</p>
                  <p className={`text-[10px] font-bold ${product.stock < 5 ? 'text-red-500' : 'text-slate-400'}`}>Stock: {product.stock}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cart & Calc */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="bg-white flex-1 rounded-xl border shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="font-black text-slate-800 uppercase tracking-wide text-xs">Checkout</h2>
            <select 
              className="bg-white border rounded px-2 py-1 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
            >
              {data.employees.map(e => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.map(item => (
              <div key={item.productId} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-800 line-clamp-1">{item.name}</p>
                  <p className="text-[10px] text-slate-400">₨ {item.price}</p>
                </div>
                <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border">
                  <button onClick={() => updateQuantity(item.productId, -1)} className="p-1 hover:text-emerald-600"><Minus size={12}/></button>
                  <span className="w-8 text-center text-xs font-black">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, 1)} className="p-1 hover:text-emerald-600"><Plus size={12}/></button>
                </div>
                <div className="w-16 text-right font-black text-sm">₨ {item.total}</div>
                <button onClick={() => setCart(cart.filter(c => c.productId !== item.productId))} className="text-slate-200 hover:text-red-500"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>

          <div className="p-5 bg-slate-900 text-white space-y-3">
            <div className="flex justify-between text-xs text-slate-400 font-bold uppercase tracking-widest">
              <span>Subtotal</span>
              <span className="text-white">₨ {subtotal.toLocaleString()}</span>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-400 font-bold uppercase tracking-widest">
              <span>Discount</span>
              <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded px-2 py-0.5">
                <span className="text-[10px] text-slate-600 font-black">₨</span>
                <input 
                  type="number" 
                  className="w-20 text-right outline-none bg-transparent text-[10px] font-black text-amber-400"
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                />
              </div>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-400 font-bold uppercase tracking-widest">
              <div className="flex items-center gap-2">
                <span>Tax</span>
                <div className="flex items-center bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5">
                  <input 
                    type="number" 
                    className="w-8 text-center text-[10px] outline-none bg-transparent text-emerald-400 font-black"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Math.max(0, Number(e.target.value)))}
                  />
                  <Percent size={8} className="text-slate-500" />
                </div>
              </div>
              <span className="text-white font-bold">₨ {taxAmount.toLocaleString()}</span>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-800 mt-2">
              <span className="text-sm font-black uppercase tracking-widest">Grand Total</span>
              <span className="text-2xl font-black text-emerald-400">₨ {total.toLocaleString()}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 items-end pt-2">
              <div>
                <label className="text-[10px] text-slate-500 font-black uppercase mb-1 block">Cash Received</label>
                <input 
                  type="number" 
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 outline-none text-emerald-400 font-black text-lg"
                  placeholder="0"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                />
              </div>
              <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-right">
                <label className="text-[9px] text-slate-500 uppercase block">Change</label>
                <span className={`text-xl font-black ${changeDue > 0 ? 'text-amber-400' : 'text-slate-600'}`}>
                  ₨ {changeDue.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3">
              <button 
                disabled={cart.length === 0 || isProcessing || (Number(cashReceived) < total && cashReceived !== '')}
                onClick={() => handleCheckout('Cash')}
                className="flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white rounded-xl font-black uppercase tracking-widest text-xs hover:bg-emerald-700 disabled:opacity-30 transition-all shadow-lg"
              >
                <Banknote size={16} /> Pay Cash
              </button>
              <button 
                disabled={cart.length === 0 || isProcessing}
                onClick={() => handleCheckout('Card')}
                className="flex items-center justify-center gap-2 py-3 bg-slate-800 text-white rounded-xl font-black uppercase tracking-widest text-xs hover:bg-slate-700 disabled:opacity-30 transition-all"
              >
                <CreditCard size={16} /> Pay Card
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Modal - Thermal Optimized */}
      
      {showInvoice && lastSale && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100] no-print">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 bg-white" id="printable-invoice">
              <style>{`
  @media print {
    body * {
      visibility: hidden;
    }

    #printable-invoice,
    #printable-invoice * {
      visibility: visible;
    }

    #printable-invoice {
      position: absolute;
      left: 0;
      top: 0;
      width: 80mm;
      padding: 5mm;
      margin: 0;
    }

    .no-print {
      display: none !important;
    }
  }
`}</style>

              <div className="text-center space-y-1">
                <Logo className="mx-auto text-slate-900 mb-2" size={60} />
                <h1 className="text-xl font-black text-slate-900 uppercase italic">AK Sports & Stationers</h1>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Sales Receipt</p>
                <p className="text-[8px] text-slate-400">Jauhar Road, Karachi | PH: +92 21 3456789</p>
              </div>

              <div className="border-y border-dashed border-slate-900 my-4 py-2 text-[9px] font-bold uppercase flex justify-between">
                <div>
                  <p>Inv: #{lastSale.id}</p>
                  <p>Date: {new Date(lastSale.date).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p>Staff: {data.employees.find(e => e.id === lastSale.employeeId)?.name}</p>
                  <p>Pay: {lastSale.paymentMethod}</p>
                </div>
              </div>

              <table className="w-full text-[10px] thermal-text">
                <thead className="border-b border-slate-200">
                  <tr className="text-left font-black uppercase">
                    <th className="py-2">Item</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {lastSale.items.map((item, i) => (
                    <tr key={i} className="font-bold">
                      <td className="py-2 pr-2">{item.name}</td>
                      <td className="text-center py-2">{item.quantity}</td>
                      <td className="text-right py-2">{item.total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="space-y-1.5 pt-4 border-t border-dashed border-slate-900 text-[10px] thermal-text">
                <div className="flex justify-between">
                  <span>Gross Subtotal</span>
                  <span>₨ {lastSale.subtotal.toLocaleString()}</span>
                </div>
                {lastSale.discount > 0 && (
                  <div className="flex justify-between text-red-600 font-black">
                    <span>Discount</span>
                    <span>- ₨ {lastSale.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Sales Tax ({lastSale.taxRate}%)</span>
                  <span>₨ {lastSale.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-black pt-2 text-slate-900 border-t border-slate-100">
                  <span>NET TOTAL</span>
                  <span>₨ {Math.round(lastSale.total).toLocaleString()}</span>
                </div>
                
                {lastSale.paymentMethod === 'Cash' && (
                  <div className="pt-2 text-[9px] border-t border-slate-100 mt-2">
                    <div className="flex justify-between text-slate-500">
                      <span>Cash Received</span>
                      <span>₨ {Number(lastSale.cashReceived).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-900 font-bold">
                      <span>Change Due</span>
                      <span>₨ {(Number(lastSale.cashReceived) - lastSale.total).toLocaleString()}</span>
                    </div>
                  </div>
                )}  
              </div>

              <div className="text-center pt-8 border-t border-slate-100 mt-6">
                <p className="text-[9px] font-black text-slate-900 uppercase italic">Your visit made our day!</p>
                <p className="text-[7px] text-slate-400 mt-1 font-bold">EXCHANGE WITHIN 3 DAYS WITH RECEIPT</p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t flex gap-3 no-print">
              <button 
                onClick={() => {
                setTimeout(() => {
                  window.print();
                }, 100);
              }}

                className="flex-1 bg-slate-900 text-white py-3 rounded-lg font-black uppercase text-[10px] flex items-center justify-center gap-2"
              >
                <Printer size={16} /> Print Receipt
              </button>
              <button 
                onClick={() => setShowInvoice(false)}
                className="flex-1 bg-emerald-600 text-white py-3 rounded-lg font-black uppercase text-[10px]"
              >
                New Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
