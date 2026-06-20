'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  FileText, Plus, Search, Trash2, Edit, Copy, Download, Eye 
} from 'lucide-react';
import { Invoice } from '@/types/invoice';
import { getInvoices, deleteInvoice, saveInvoice } from '@/utils/storage';
import { formatCurrency } from '@/utils/helpers';

export default function InvoicesHistoryPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    setInvoices(getInvoices());
    setIsLoading(false);
  }, []);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this invoice?')) {
      deleteInvoice(id);
      setInvoices(getInvoices());
    }
  };

  const handleDuplicate = (invoice: Invoice, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const today = new Date().toISOString().split('T')[0];
    const duplicatedInvoice: Invoice = {
      ...invoice,
      id: crypto.randomUUID(),
      invoiceNumber: `${invoice.invoiceNumber}-COPY`,
      date: today,
      dueDate: today,
      createdAt: new Date().toISOString(),
    };
    
    saveInvoice(duplicatedInvoice);
    setInvoices(getInvoices());
  };

  const handleDownloadPDF = async (invoice: Invoice, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDownloadingId(invoice.id);
    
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
      setDownloadingId(null);
    }
  };

  const filteredInvoices = invoices.filter((inv) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      inv.invoiceNumber.toLowerCase().includes(searchLower) ||
      inv.to.name.toLowerCase().includes(searchLower) ||
      inv.from.name.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-24 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        <p className="mt-4 text-sm text-slate-500">Loading invoices history...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Saved Invoices</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your saved invoices. All data is saved inside your local browser cache.
          </p>
        </div>
        <Link
          href="/create"
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New Invoice</span>
        </Link>
      </div>

      {/* Search and stats bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4 mb-6 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by invoice number or client name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 pl-10 pr-4 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <div className="text-sm font-medium text-slate-500 whitespace-nowrap">
          Total Saved: <span className="text-slate-900 font-semibold">{invoices.length}</span>
        </div>
      </div>

      {/* Invoices List / Grid */}
      {filteredInvoices.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white py-16 px-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-400 mb-4">
            <FileText className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No invoices found</h3>
          <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
            {searchQuery 
              ? `No invoices match your search query "${searchQuery}"`
              : 'Create your first invoice to view and manage it in history.'
            }
          </p>
          <div className="mt-6">
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create Invoice</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white shadow-sm">
          <table className="w-full border-collapse text-left text-sm text-slate-500">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-700 border-b border-slate-100">
              <tr>
                <th scope="col" className="px-6 py-4">Invoice No.</th>
                <th scope="col" className="px-6 py-4">Client / To</th>
                <th scope="col" className="px-6 py-4">Created Date</th>
                <th scope="col" className="px-6 py-4 text-right">Grand Total</th>
                <th scope="col" className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    <Link href={`/invoices/${invoice.id}`} className="hover:text-emerald-600 transition-colors">
                      {invoice.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-800">{invoice.to.name}</div>
                    <div className="text-xs text-slate-400 font-mono">{invoice.to.gstin || 'No GSTIN'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div>{invoice.date}</div>
                    <div className="text-xs text-red-500 font-medium">Due: {invoice.dueDate}</div>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-slate-900">
                    {formatCurrency(invoice.grandTotal)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/invoices/${invoice.id}`}
                        title="View details"
                        className="rounded-lg p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100/50 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      
                      <Link
                        href={`/create?edit=${invoice.id}`}
                        title="Edit Invoice"
                        className="rounded-lg p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100/50 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>

                      <button
                        onClick={(e) => handleDuplicate(invoice, e)}
                        title="Duplicate Invoice"
                        className="rounded-lg p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100/50 transition-colors"
                      >
                        <Copy className="h-4 w-4" />
                      </button>

                      <button
                        onClick={(e) => handleDownloadPDF(invoice, e)}
                        disabled={downloadingId === invoice.id}
                        title="Download PDF"
                        className={`rounded-lg p-2 text-slate-400 hover:text-emerald-600 hover:bg-slate-100/50 transition-colors ${
                          downloadingId === invoice.id ? 'animate-pulse text-emerald-600' : ''
                        }`}
                      >
                        <Download className="h-4 w-4" />
                      </button>

                      <button
                        onClick={(e) => handleDelete(invoice.id, e)}
                        title="Delete Invoice"
                        className="rounded-lg p-2 text-slate-400 hover:text-red-600 hover:bg-slate-100/50 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
