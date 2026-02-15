
import { Product, Sale, Purchase, Employee } from '../types';

declare global {
  interface Window {
    api: any;
  }
}

export const DB = {
  // 🔹 BASE
  getAll: async () => {
    return await window.api.getAllData();
  },

  // 🔹 PRODUCTS
  upsertProduct: async (product: Product) => {
    return await window.api.saveProduct(product);
  },

  deleteProduct: async (id: string) => {
    return await window.api.deleteProduct(id);
  },

  // 🔹 EMPLOYEES
  upsertEmployee: async (emp: Employee) => {
    return await window.api.saveEmployee(emp);
  },

  deleteEmployee: async (id: string) => {
    return await window.api.deleteEmployee(id);
  },

  // 🔹 SALES
  addSale: async (sale: Sale) => {
    return await window.api.addSale(sale);
  },

  // 🔹 PURCHASES
  addPurchase: async (purchase: Purchase) => {
    return await window.api.addPurchase(purchase);
  },

  // 🔹 DASHBOARD
  getStats: async () => {
    const data = await window.api.getAllData();

    const sales = data.sales ?? [];
    const products = data.products ?? [];
    const employees = data.employees ?? [];

    const today = new Date().toISOString().split('T')[0];

    const todaySales = sales.filter(
      (s: Sale) => s.date?.startsWith(today)
    );

    const totalSalesToday = todaySales.reduce(
      (sum: number, s: Sale) => sum + (s.total ?? 0),
      0
    );

    return {
      totalSalesToday,
      totalProducts: products.length,
      totalEmployees: employees.length,
      lowStockCount: products.filter(
        (p: Product) => (p.stock ?? 0) <= (p.minStockLevel ?? 0)
      ).length
    };
  }
};
