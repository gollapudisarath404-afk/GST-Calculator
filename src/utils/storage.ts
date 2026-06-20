import { Invoice } from '../types/invoice';

const STORAGE_KEY = 'gst_invoices_history';

export const getInvoices = (): Invoice[] => {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to read invoices from localStorage:', error);
    return [];
  }
};

export const getInvoiceById = (id: string): Invoice | undefined => {
  const invoices = getInvoices();
  return invoices.find((inv) => inv.id === id);
};

export const saveInvoice = (invoice: Invoice): void => {
  if (typeof window === 'undefined') return;
  try {
    const invoices = getInvoices();
    const index = invoices.findIndex((inv) => inv.id === invoice.id);
    
    if (index > -1) {
      invoices[index] = invoice;
    } else {
      // New invoice goes to the top of the list
      invoices.unshift(invoice);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
  } catch (error) {
    console.error('Failed to save invoice to localStorage:', error);
  }
};

export const deleteInvoice = (id: string): void => {
  if (typeof window === 'undefined') return;
  try {
    const invoices = getInvoices();
    const filtered = invoices.filter((inv) => inv.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to delete invoice from localStorage:', error);
  }
};
