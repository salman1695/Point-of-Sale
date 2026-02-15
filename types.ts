  export type Category = 'Sport' | 'Stationery';

  // =====================
  // PRODUCT & SUPPLIER
  // =====================

  export interface Product {
    id: string;
    sku: string;
    name: string;
    category: Category;
    costPrice: number;
    salePrice: number;
    stock: number;
    minStockLevel: number;
    supplierId: string;
    
  }

  export interface Supplier {
    id: string;
    name: string;
    contact?: string;
    phone: string;
  }

  // =====================
  // EMPLOYEE
  // =====================

  export interface Employee {
    id: string;
    name: string;
    role: 'Admin' | 'Manager' | 'Sales';
    phone: string;
    email: string;
  }

  // =====================
  // SALES / INVOICE
  // =====================

export interface SaleItem {
  id: string;           // Naya, unique id for each sale item
  productId: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
}


export interface Sale {
  id: string;
  invoiceNumber: string;
  employeeId: string;
  date: string;
  items: SaleItem[];   // Ye required ho, optional nahi
  subtotal: number;
  discount: number;
  taxRate: number;
  tax: number;
  total: number;
  paymentMethod: 'Cash' | 'Card';
  cashReceived?: number;
}




  // =====================
  // PURCHASE / STOCK IN
  // =====================

  export interface PurchaseItem {
    productId: string;
    name: string;
    quantity: number;
    purchasePrice: number;
    total: number;
  }

  export interface Purchase {
    id: string;

    supplierName: string;
    invoiceNumber: string;
    date: string;
    items: PurchaseItem[];
    totalAmount: number;
    notes?: string;
  }

  // =====================
  // APP STORAGE
  // =====================

  export interface AppData {
    products: Product[];
    suppliers: Supplier[];
    employees: Employee[];
    sales: Sale[];
    purchases: Purchase[];
  }
