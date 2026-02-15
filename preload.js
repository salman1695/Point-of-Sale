const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getAllData: () => ipcRenderer.invoke('get-all-data'),

  saveProduct: (p) => ipcRenderer.invoke('save-product', p),
  deleteProduct: (id) => ipcRenderer.invoke('delete-product', id),

  saveEmployee: (e) => ipcRenderer.invoke('save-employee', e),
  deleteEmployee: (id) => ipcRenderer.invoke('delete-employee', id),

  addSale: (s) => ipcRenderer.invoke('add-sale', {
  ...s,
  items: s.items || []
}),
  addPurchase: (p) => ipcRenderer.invoke('add-purchase', p),
});
