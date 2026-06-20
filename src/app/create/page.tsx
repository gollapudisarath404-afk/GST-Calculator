'use client';
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Plus, Trash2, Download, Save, RefreshCw, FileText, ChevronDown, ChevronUp, AlertCircle
} from 'lucide-react';
import { Invoice, InvoiceItem, BusinessDetails, ClientDetails } from '@/types/invoice';
import { saveInvoice, getInvoiceById } from '@/utils/storage';
import { formatCurrency, validateGSTIN, calculateInvoiceItem, roundTo } from '@/utils/helpers';

// Helper to get today's date in YYYY-MM-DD
const getTodayDateString = () => new Date().toISOString().split('T')[0];

function InvoiceBuilderComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('edit');

  // Business Details State
  const [fromDetails, setFromDetails] = useState<BusinessDetails>({
    name: '',
    email: '',
    phone: '',
    address: '',
    gstin: '',
  });

  // Client Details State
  const [toDetails, setToDetails] = useState<ClientDetails>({
    name: '',
    email: '',
    address: '',
    gstin: '',
  });

  // Invoice Meta State
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [dueDate, setDueDate] = useState(getTodayDateString());
  const [notes, setNotes] = useState('');
  
  // Line Items State
  const [items, setItems] = useState<InvoiceItem[]>([]);

  // Accordion Toggles
  const [openSection, setOpenSection] = useState<'from' | 'to' | 'details' | 'items'>('from');

  // Validation Errors State
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Loading/Processing states
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load invoice if in edit mode
  useEffect(() => {
    if (editId) {
      const inv = getInvoiceById(editId);
      if (inv) {
        setFromDetails(inv.from);
        setToDetails(inv.to);
        setInvoiceNumber(inv.invoiceNumber);
        setDate(inv.date);
        setDueDate(inv.dueDate);
        setItems(inv.items);
        setNotes(inv.notes || '');
      }
    } else {
      // Default initial states
      setInvoiceNumber(`INV-${Date.now().toString().slice(-6)}`);
      setItems([
        {
          id: crypto.randomUUID(),
          description: 'Consulting Services',
          quantity: 1,
          rate: 5000,
          gstPercentage: 18,
          amount: 5000,
          taxableValue: 5000,
          cgst: 450,
          sgst: 450,
          total: 5900,
        }
      ]);
    }
  }, [editId]);

  // Recalculate totals
  const subtotal = roundTo(items.reduce((sum, item) => sum + item.amount, 0));
  const totalCGST = roundTo(items.reduce((sum, item) => sum + item.cgst, 0));
  const totalSGST = roundTo(items.reduce((sum, item) => sum + item.sgst, 0));
  const totalTax = roundTo(totalCGST + totalSGST);
  const grandTotal = roundTo(subtotal + totalTax);

  // Form Validation
  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    // Business Details Validation
    if (!fromDetails.name.trim()) newErrors.fromName = 'Business Name is required';
    if (fromDetails.gstin.trim() && !validateGSTIN(fromDetails.gstin)) {
      newErrors.fromGstin = 'Invalid GSTIN format (15 alphanumeric characters required)';
    }

    // Client Details Validation
    if (!toDetails.name.trim()) newErrors.toName = 'Client Name is required';
    if (toDetails.gstin.trim() && !validateGSTIN(toDetails.gstin)) {
      newErrors.toGstin = 'Invalid GSTIN format (15 alphanumeric characters required)';
    }

    // Invoice Meta Validation
    if (!invoiceNumber.trim()) newErrors.invoiceNumber = 'Invoice Number is required';
    if (!date) newErrors.date = 'Invoice Date is required';
    if (!dueDate) newErrors.dueDate = 'Due Date is required';

    // Items Validation
    if (items.length === 0) {
      newErrors.items = 'At least one line item is required';
    } else {
      items.forEach((item, index) => {
        if (!item.description.trim()) {
          newErrors[`item_${index}_desc`] = 'Description is required';
        }
        if (item.quantity <= 0) {
          newErrors[`item_${index}_qty`] = 'Must be > 0';
        }
        if (item.rate < 0) {
          newErrors[`item_${index}_rate`] = 'Cannot be negative';
        }
      });
    }

    setErrors(newErrors);
    
    // Focus or expand sections with errors
    if (newErrors.fromName || newErrors.fromGstin) {
      setOpenSection('from');
    } else if (newErrors.toName || newErrors.toGstin) {
      setOpenSection('to');
    } else if (newErrors.invoiceNumber || newErrors.date || newErrors.dueDate) {
      setOpenSection('details');
    } else if (newErrors.items || Object.keys(newErrors).some(k => k.startsWith('item_'))) {
      setOpenSection('items');
    }

    return Object.keys(newErrors).length === 0;
  };

  // Add new blank item
  const handleAddItem = () => {
    const newItem: InvoiceItem = {
      id: crypto.randomUUID(),
      description: '',
      quantity: 1,
      rate: 0,
      gstPercentage: 18,
      amount: 0,
      taxableValue: 0,
      cgst: 0,
      sgst: 0,
      total: 0,
    };
    setItems([...items, newItem]);
  };

  // Remove line item
  const handleRemoveItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  // Update item field and recalculate math inline
  const handleUpdateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(
      items.map((item) => {
        if (item.id !== id) return item;

        const updatedItem = { ...item, [field]: value };
        
        // Re-run math helper
        const calcs = calculateInvoiceItem(
          updatedItem.description,
          Number(updatedItem.quantity),
          Number(updatedItem.rate),
          Number(updatedItem.gstPercentage)
        );

        return {
          ...updatedItem,
          ...calcs,
        } as InvoiceItem;
      })
    );
  };

  // Submit form, save to history, and trigger PDF download
  const handleSaveAndDownload = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);

    const invoiceData: Invoice = {
      id: editId || crypto.randomUUID(),
      invoiceNumber,
      date,
      dueDate,
      from: fromDetails,
      to: toDetails,
      items,
      subtotal,
      totalCGST,
      totalSGST,
      totalTax,
      grandTotal,
      notes,
      createdAt: new Date().toISOString(),
    };

    try {
      // 1. Save to local storage
      saveInvoice(invoiceData);

      // 2. Call PDF API Route
      const response = await fetch('/api/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invoiceData),
      });

      if (!response.ok) {
        throw new Error('PDF Compiler failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      // Redirect to history page
      router.push('/invoices');
    } catch (err) {
      console.error(err);
      alert('Error generating PDF or saving invoice. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {editId ? 'Edit Invoice' : 'Create Invoice'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Fill in business, client, and item configurations below to calculate and generate a compliant invoice.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Side: Builder Form Controls */}
        <div className="space-y-4">
          
          {/* Section 1: Business Details (From) */}
          <div className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'from' ? 'details' : 'from')}
              className="flex w-full items-center justify-between px-6 py-4 text-left font-bold text-slate-800 hover:bg-slate-50 transition-colors border-b border-slate-50"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-600">1</span>
                <span>Business Details (From)</span>
              </div>
              {openSection === 'from' ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
            </button>

            {openSection === 'from' && (
              <div className="p-6 space-y-4 bg-white">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Business Name *</label>
                  <input
                    type="text"
                    value={fromDetails.name}
                    onChange={(e) => setFromDetails({ ...fromDetails, name: e.target.value })}
                    placeholder="e.g. Acme Corporation"
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      errors.fromName ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.fromName && <p className="mt-1 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.fromName}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Email</label>
                    <input
                      type="email"
                      value={fromDetails.email}
                      onChange={(e) => setFromDetails({ ...fromDetails, email: e.target.value })}
                      placeholder="billing@acme.com"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Phone</label>
                    <input
                      type="text"
                      value={fromDetails.phone}
                      onChange={(e) => setFromDetails({ ...fromDetails, phone: e.target.value })}
                      placeholder="+91 9988776655"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Address</label>
                  <textarea
                    rows={2}
                    value={fromDetails.address}
                    onChange={(e) => setFromDetails({ ...fromDetails, address: e.target.value })}
                    placeholder="Street, City, State, ZIP"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">GSTIN (Indian GST Number)</label>
                  <input
                    type="text"
                    value={fromDetails.gstin}
                    onChange={(e) => setFromDetails({ ...fromDetails, gstin: e.target.value })}
                    placeholder="27AAAAA1111A1Z1"
                    className={`w-full rounded-lg border px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-1 ${
                      errors.fromGstin ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.fromGstin && <p className="mt-1 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.fromGstin}</p>}
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Client Details (To) */}
          <div className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'to' ? 'details' : 'to')}
              className="flex w-full items-center justify-between px-6 py-4 text-left font-bold text-slate-800 hover:bg-slate-50 transition-colors border-b border-slate-50"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-600">2</span>
                <span>Client Details (To)</span>
              </div>
              {openSection === 'to' ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
            </button>

            {openSection === 'to' && (
              <div className="p-6 space-y-4 bg-white">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Client Name *</label>
                  <input
                    type="text"
                    value={toDetails.name}
                    onChange={(e) => setToDetails({ ...toDetails, name: e.target.value })}
                    placeholder="e.g. Client Enterprise"
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      errors.toName ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.toName && <p className="mt-1 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.toName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Client Email</label>
                  <input
                    type="email"
                    value={toDetails.email}
                    onChange={(e) => setToDetails({ ...toDetails, email: e.target.value })}
                    placeholder="accounts@client.com"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Client Address</label>
                  <textarea
                    rows={2}
                    value={toDetails.address}
                    onChange={(e) => setToDetails({ ...toDetails, address: e.target.value })}
                    placeholder="Street, City, State, ZIP"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Client GSTIN (Optional)</label>
                  <input
                    type="text"
                    value={toDetails.gstin}
                    onChange={(e) => setToDetails({ ...toDetails, gstin: e.target.value })}
                    placeholder="27BBBBB2222B2Z2"
                    className={`w-full rounded-lg border px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-1 ${
                      errors.toGstin ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.toGstin && <p className="mt-1 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.toGstin}</p>}
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Invoice Meta (Dates/ID) */}
          <div className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'details' ? 'items' : 'details')}
              className="flex w-full items-center justify-between px-6 py-4 text-left font-bold text-slate-800 hover:bg-slate-50 transition-colors border-b border-slate-50"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-600">3</span>
                <span>Invoice Metadata</span>
              </div>
              {openSection === 'details' ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
            </button>

            {openSection === 'details' && (
              <div className="p-6 space-y-4 bg-white">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Invoice Number *</label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    placeholder="e.g. INV-0021"
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      errors.invoiceNumber ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.invoiceNumber && <p className="mt-1 text-xs text-red-500 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.invoiceNumber}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Invoice Date *</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                        errors.date ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                      }`}
                    />
                    {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Due Date *</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                        errors.dueDate ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                      }`}
                    />
                    {errors.dueDate && <p className="mt-1 text-xs text-red-500">{errors.dueDate}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Notes / Terms</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter payment instructions, terms of service, or bank details here..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Line Items */}
          <div className="rounded-xl border border-slate-100 bg-white shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenSection(openSection === 'items' ? 'details' : 'items')}
              className="flex w-full items-center justify-between px-6 py-4 text-left font-bold text-slate-800 hover:bg-slate-50 transition-colors border-b border-slate-50"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-600">4</span>
                <span>Line Items *</span>
              </div>
              {openSection === 'items' ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
            </button>

            {openSection === 'items' && (
              <div className="p-6 bg-white space-y-4">
                {errors.items && (
                  <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700 flex items-center gap-2 border border-red-100">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span>{errors.items}</span>
                  </div>
                )}

                <div className="space-y-4 divide-y divide-slate-100">
                  {items.map((item, idx) => (
                    <div key={item.id} className="pt-4 first:pt-0 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Item Description *</label>
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                            placeholder="Consulting / Licensing"
                            className={`w-full rounded-lg border px-3 py-1.5 text-sm focus:outline-none focus:ring-1 ${
                              errors[`item_${idx}_desc`] ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                            }`}
                          />
                          {errors[`item_${idx}_desc`] && <p className="mt-0.5 text-[10px] text-red-500">{errors[`item_${idx}_desc`]}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="rounded-lg p-2 text-slate-400 hover:text-red-500 hover:bg-slate-50 transition-colors mt-5"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Qty *</label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={item.quantity === 0 ? '' : item.quantity}
                            onChange={(e) => handleUpdateItem(item.id, 'quantity', Number(e.target.value))}
                            className={`w-full rounded-lg border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 ${
                              errors[`item_${idx}_qty`] ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                            }`}
                          />
                          {errors[`item_${idx}_qty`] && <p className="mt-0.5 text-[10px] text-red-500">{errors[`item_${idx}_qty`]}</p>}
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Rate (₹) *</label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={item.rate === 0 ? '' : item.rate}
                            onChange={(e) => handleUpdateItem(item.id, 'rate', Number(e.target.value))}
                            className={`w-full rounded-lg border px-2 py-1.5 text-sm focus:outline-none focus:ring-1 ${
                              errors[`item_${idx}_rate`] ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500'
                            }`}
                          />
                          {errors[`item_${idx}_rate`] && <p className="mt-0.5 text-[10px] text-red-500">{errors[`item_${idx}_rate`]}</p>}
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">GST Rate</label>
                          <select
                            value={item.gstPercentage}
                            onChange={(e) => handleUpdateItem(item.id, 'gstPercentage', Number(e.target.value))}
                            className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm bg-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          >
                            <option value={0}>0% (Exempt)</option>
                            <option value={5}>5%</option>
                            <option value={12}>12%</option>
                            <option value={18}>18%</option>
                            <option value={28}>28%</option>
                          </select>
                        </div>
                      </div>

                      {/* Display Row Totals Info */}
                      <div className="flex justify-end gap-4 text-xs font-semibold text-slate-500 bg-slate-50/50 p-2 rounded-lg">
                        <div>Taxable: {formatCurrency(item.amount)}</div>
                        <div>CGST: {formatCurrency(item.cgst)}</div>
                        <div>SGST: {formatCurrency(item.sgst)}</div>
                        <div className="text-emerald-700">Total: {formatCurrency(item.total)}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleAddItem}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 py-3 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 hover:border-slate-400"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Line Item</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: High Fidelity Live Preview Sheet */}
        <div className="space-y-6 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Live Invoice Preview</h3>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
              <RefreshCw className="h-3 w-3 animate-spin-slow" />
              <span>Updates Instantly</span>
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-md relative min-h-[500px]">
            {/* Ribbon watermark */}
            <div className="absolute top-0 right-0 left-0 h-1.5 bg-emerald-600 rounded-t-2xl" />

            {/* Inner invoice structure */}
            <div className="flex flex-col md:flex-row justify-between border-b border-slate-100 pb-6 mb-6 gap-4">
              <div>
                <span className="font-extrabold text-sm tracking-tight uppercase text-emerald-600 flex items-center gap-1.5">
                  <FileText className="h-4.5 w-4.5" />
                  <span>GST Compliant Bill</span>
                </span>
                <p className="text-[10px] text-slate-400 mt-1 leading-none">Bill of Supply</p>
              </div>
              <div className="text-left md:text-right">
                <h4 className="text-xl font-extrabold text-slate-800 tracking-tight leading-none mb-2">INVOICE</h4>
                <div className="text-xs text-slate-500 space-y-1">
                  <div>No: <span className="font-bold text-slate-700">{invoiceNumber || 'INV-XXXX'}</span></div>
                  <div>Date: <span className="font-medium text-slate-700">{date || 'YYYY-MM-DD'}</span></div>
                  <div>Due: <span className="font-semibold text-red-500">{dueDate || 'YYYY-MM-DD'}</span></div>
                </div>
              </div>
            </div>

            {/* Address grids */}
            <div className="grid gap-6 sm:grid-cols-2 mb-8 text-xs">
              <div>
                <h5 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5">Bill From</h5>
                <div className="text-slate-600 space-y-1">
                  <div className="font-bold text-slate-800 text-sm leading-snug">{fromDetails.name || 'Your Company Name'}</div>
                  <div>{fromDetails.address || 'Company Address Line'}</div>
                  <div>{fromDetails.email || 'billing@yourcompany.com'}</div>
                  <div>{fromDetails.phone || 'Phone Number'}</div>
                  {fromDetails.gstin && (
                    <div className="font-semibold text-slate-900 mt-1 font-mono uppercase bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100 inline-block">
                      GSTIN: {fromDetails.gstin.toUpperCase()}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h5 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5">Bill To</h5>
                <div className="text-slate-600 space-y-1">
                  <div className="font-bold text-slate-800 text-sm leading-snug">{toDetails.name || 'Client Name / Entity'}</div>
                  <div>{toDetails.address || 'Client Address Line'}</div>
                  <div>{toDetails.email || 'accounts@clientcompany.com'}</div>
                  {toDetails.gstin && (
                    <div className="font-semibold text-slate-900 mt-1 font-mono uppercase bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100 inline-block">
                      GSTIN: {toDetails.gstin.toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Table elements */}
            <div className="overflow-x-auto mb-8 border-b border-slate-50 pb-6">
              <table className="w-full text-left text-xs text-slate-500 border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 font-bold text-slate-700">
                    <th className="py-2 pr-2">Description</th>
                    <th className="py-2 px-1 text-center">Qty</th>
                    <th className="py-2 px-1 text-right">Rate</th>
                    <th className="py-2 px-1 text-center">GST</th>
                    <th className="py-2 pl-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400">
                        No line items added yet. Click &quot;Add Line Item&quot;.
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr key={item.id} className="align-top">
                        <td className="py-3 pr-2 font-medium text-slate-800 max-w-[150px] truncate">{item.description || 'Untitled Item'}</td>
                        <td className="py-3 px-1 text-center text-slate-600">{item.quantity}</td>
                        <td className="py-3 px-1 text-right text-slate-600">{item.rate.toFixed(2)}</td>
                        <td className="py-3 px-1 text-center text-slate-600">{item.gstPercentage}%</td>
                        <td className="py-3 pl-2 text-right font-semibold text-slate-800">{item.total.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Notes & Totals block */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-6 text-xs">
              <div className="flex-1 max-w-xs">
                {notes && (
                  <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 text-[10px] text-slate-500 whitespace-pre-wrap leading-relaxed">
                    <div className="font-bold text-slate-700 uppercase tracking-wider mb-1">Notes / Terms</div>
                    {notes}
                  </div>
                )}
              </div>

              <div className="w-full sm:w-60 space-y-2.5 text-right font-medium text-slate-500">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="text-slate-800">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>CGST (Total):</span>
                  <span className="text-slate-800">{formatCurrency(totalCGST)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SGST (Total):</span>
                  <span className="text-slate-800">{formatCurrency(totalSGST)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total GST:</span>
                  <span className="text-slate-800">{formatCurrency(totalTax)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2.5 text-sm">
                  <span className="font-bold text-slate-800">Grand Total:</span>
                  <span className="font-extrabold text-emerald-600">{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Download action block */}
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-md flex items-center justify-between gap-4">
            <div className="text-xs text-slate-500 font-medium">
              Calculated Total: <span className="font-bold text-slate-800 text-sm">{formatCurrency(grandTotal)}</span>
            </div>
            <button
              onClick={handleSaveAndDownload}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Compiling PDF...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Download PDF & Save</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InvoiceBuilderPage() {
  return (
    <Suspense 
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-24 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
          <p className="mt-4 text-sm text-slate-500">Loading invoice configuration...</p>
        </div>
      }
    >
      <InvoiceBuilderComponent />
    </Suspense>
  );
}
