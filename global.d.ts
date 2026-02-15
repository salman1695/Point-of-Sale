export {};

declare global {
  interface Window {
    api: {
      getAllData: () => Promise<any>;
      saveProduct: (p: any) => Promise<boolean>;
      deleteProduct: (id: string) => Promise<boolean>;
    };
  }
}
