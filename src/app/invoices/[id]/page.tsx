'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Download, Edit2, AlertCircle, FileText } from 'lucide-react';
import { Invoice } from '@/types/invoice';
import { getInvoiceById } from '@/utils/storage';
import { formatCurrency } from '@/utils/helpers';

export default function SingleInvoicePage() {
  const params = useParams();
  const id = params.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (id) {
      const found = getInvoiceById(id);
      if (found) {
        setInvoice(found);
      }
      setIsLoading(false);
    }
  }, [id]);

  const handleDownloadPDF = async () => {
    if (!invoice) return;
    setIsDownloading(true);
    
    try {
      const response = await fetch('/api/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invoice),
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${invoice.invoiceNumber || 'draft'}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Error generating or downloading PDF. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-24 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        <p className="mt-4 text-sm text-slate-500">Loading invoice details...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-500 mb-4">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Invoice not found</h3>
        <p className="mt-2 text-sm text-slate-500">
          The invoice with ID &quot;{id}&quot; could not be found. It may have been deleted.
        </p>
        <div className="mt-6">
          <Link
            href="/invoices"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back to Saved Invoices</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      {/* Top Navigation bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to Invoices</span>
        </Link>
        
        <div className="flex items-center gap-3">
          <Link
            href={`/create?edit=${invoice.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-[0.98]"
          >
            <Edit2 className="h-4 w-4" />
            <span>Edit Invoice</span>
          </Link>
          <button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>{isDownloading ? 'Downloading...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* Invoice Layout Sheet */}
      <div className="rounded-2xl border border-slate-100 bg-white p-8 md:p-12 shadow-md">
        {/* Invoice Top Header */}
        <div className="flex flex-col md:flex-row justify-between border-b border-slate-100 pb-8 mb-8 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-emerald-600 mb-2">
              <FileText className="h-6 w-6" />
              <span className="font-extrabold text-lg tracking-tight uppercase">GST Bill</span>
            </div>
            <p className="text-xs text-slate-400 font-medium">GST Compliant Bill of Supply</p>
          </div>
          
          <div className="text-left md:text-right">
            <h2 className="text-2xl font-bold text-slate-900">INVOICE</h2>
            <div className="mt-2 text-sm text-slate-600 space-y-1">
              <div><span className="text-slate-400">Invoice No:</span> <span className="font-bold text-slate-800">{invoice.invoiceNumber}</span></div>
              <div><span className="text-slate-400">Date:</span> <span className="font-medium text-slate-800">{invoice.date}</span></div>
              <div><span className="text-slate-400">Due Date:</span> <span className="font-medium text-slate-800 text-red-500">{invoice.dueDate}</span></div>
            </div>
          </div>
        </div>

        {/* Addresses Box */}
        <div className="grid gap-8 sm:grid-cols-2 mb-10 border-b border-slate-50 pb-8">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Bill From</h4>
            <div className="text-sm text-slate-600 space-y-1">
              <div className="font-bold text-base text-slate-900">{invoice.from.name}</div>
              {invoice.from.address && <div>{invoice.from.address}</div>}
              {invoice.from.email && <div>Email: {invoice.from.email}</div>}
              {invoice.from.phone && <div>Phone: {invoice.from.phone}</div>}
              {invoice.from.gstin && (
                <div className="mt-2 text-xs font-semibold bg-slate-50 text-slate-800 px-2 py-1 rounded inline-block border border-slate-100">
                  GSTIN: <span className="font-mono">{invoice.from.gstin.toUpperCase()}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Bill To</h4>
            <div className="text-sm text-slate-600 space-y-1">
              <div className="font-bold text-base text-slate-900">{invoice.to.name}</div>
              {invoice.to.address && <div>{invoice.to.address}</div>}
              {invoice.to.email && <div>Email: {invoice.to.email}</div>}
              {invoice.to.gstin && (
                <div className="mt-2 text-xs font-semibold bg-slate-50 text-slate-800 px-2 py-1 rounded inline-block border border-slate-100">
                  GSTIN: <span className="font-mono">{invoice.to.gstin.toUpperCase()}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Table items */}
        <div className="overflow-x-auto mb-10">
          <table className="w-full text-left text-sm text-slate-500 border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-700 bg-slate-50/50">
                <th className="py-3 px-4">Item / Description</th>
                <th className="py-3 px-4 text-center">Qty</th>
                <th className="py-3 px-4 text-right">Rate</th>
                <th className="py-3 px-4 text-center">GST %</th>
                <th className="py-3 px-4 text-right">Taxable Val</th>
                <th className="py-3 px-4 text-right">CGST</th>
                <th className="py-3 px-4 text-right">SGST</th>
                <th className="py-3 px-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/30 transition-colors">
                  <td className="py-4 px-4 font-medium text-slate-900">{item.description}</td>
                  <td className="py-4 px-4 text-center">{item.quantity}</td>
                  <td className="py-4 px-4 text-right">{item.rate.toFixed(2)}</td>
                  <td className="py-4 px-4 text-center">{item.gstPercentage}%</td>
                  <td className="py-4 px-4 text-right">{item.amount.toFixed(2)}</td>
                  <td className="py-4 px-4 text-right">{item.cgst.toFixed(2)}</td>
                  <td className="py-4 px-4 text-right">{item.sgst.toFixed(2)}</td>
                  <td className="py-4 px-4 text-right font-semibold text-slate-800">{item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Totals */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          <div className="flex-1 max-w-md">
            {invoice.notes && (
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Notes / Terms</h5>
                <p className="text-xs text-slate-500 leading-relaxed whitespace-pre-wrap">{invoice.notes}</p>
              </div>
            )}
          </div>
          
          <div className="w-full md:w-80 space-y-3 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal (Taxable):</span>
              <span className="font-semibold text-slate-800">{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>CGST:</span>
              <span className="font-semibold text-slate-800">{formatCurrency(invoice.totalCGST)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>SGST:</span>
              <span className="font-semibold text-slate-800">{formatCurrency(invoice.totalSGST)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Total Tax (GST):</span>
              <span className="font-semibold text-slate-800">{formatCurrency(invoice.totalTax)}</span>
            </div>
            
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
              <span className="font-bold text-slate-900">Grand Total:</span>
              <span className="font-extrabold text-emerald-600">{formatCurrency(invoice.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
