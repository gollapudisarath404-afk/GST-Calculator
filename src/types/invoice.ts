export interface BusinessDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  gstin: string;
}

export interface ClientDetails {
  name: string;
  email: string;
  address: string;
  gstin: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  gstPercentage: number; // 0, 5, 12, 18, 28
  amount: number;        // rate * quantity (taxable value)
  taxableValue: number;  // same as amount
  cgst: number;          // amount * (gstPercentage / 100) / 2
  sgst: number;          // amount * (gstPercentage / 100) / 2
  total: number;         // amount + cgst + sgst
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  from: BusinessDetails;
  to: ClientDetails;
  items: InvoiceItem[];
  subtotal: number;      // sum of all items amount
  totalCGST: number;     // sum of all items cgst
  totalSGST: number;     // sum of all items sgst
  totalTax: number;      // totalCGST + totalSGST
  grandTotal: number;    // subtotal + totalTax
  notes?: string;
  createdAt: string;
}
