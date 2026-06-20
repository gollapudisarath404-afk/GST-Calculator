import { InvoiceItem } from '../types/invoice';

// Round to 2 decimal places
export const roundTo = (num: number): number => {
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

// Format currency using en-IN locale
export const formatCurrency = (amount: number): string => {
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  });
  return formatter.format(amount);
};

// Validate Indian GSTIN format
// 15 characters: 2 state code, 10 PAN, 1 entity code, 1 'Z', 1 checksum
export const validateGSTIN = (gstin: string): boolean => {
  if (!gstin) return false;
  const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return regex.test(gstin.toUpperCase().trim());
};

// Calculate all tax and totals for a single invoice item
export const calculateInvoiceItem = (
  description: string,
  quantity: number,
  rate: number,
  gstPercentage: number
): Omit<InvoiceItem, 'id'> => {
  const qty = Math.max(0, quantity);
  const rt = Math.max(0, rate);
  const pct = Math.max(0, gstPercentage);

  const amount = roundTo(qty * rt);
  const taxableValue = amount;
  const totalGst = roundTo((amount * pct) / 100);
  const cgst = roundTo(totalGst / 2);
  const sgst = roundTo(totalGst / 2);
  const total = roundTo(amount + cgst + sgst);

  return {
    description,
    quantity: qty,
    rate: rt,
    gstPercentage: pct,
    amount,
    taxableValue,
    cgst,
    sgst,
    total,
  };
};
