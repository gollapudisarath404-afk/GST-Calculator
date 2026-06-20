import Link from 'next/link';
import { PlusCircle, History, Sparkles, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="relative overflow-hidden bg-slate-50">
      {/* Decorative background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-24 sm:pt-28 lg:px-8">
        {/* Badge */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
            <Sparkles className="h-3 w-3" />
            <span>100% Free & Unlimited GST Bills</span>
          </div>
        </div>

        {/* Hero Title */}
        <div className="mx-auto max-w-3xl text-center mt-6">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl leading-[1.1] text-balance">
            Create GST Compliant Invoices <span className="text-emerald-600">Instantly</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-slate-500 max-w-2xl mx-auto">
            Generate professional, print-ready, and GST-compliant invoices directly in your browser. No subscription, no signups, and absolute privacy.
          </p>

          {/* Action buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-500 hover:shadow-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-[0.98]"
            >
              <PlusCircle className="h-5 w-5" />
              <span>Create Invoice</span>
            </Link>
            <Link
              href="/invoices"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:border-slate-300 focus:outline-none active:scale-[0.98]"
            >
              <History className="h-5 w-5" />
              <span>Saved History</span>
            </Link>
          </div>
        </div>

        {/* Value Proposition Grid */}
        <div className="mx-auto mt-24 max-w-5xl">
          <div className="grid gap-8 sm:grid-cols-3">
            {/* Card 1 */}
            <div className="rounded-xl border border-slate-100 bg-white p-8 shadow-sm transition-all hover:shadow-md hover:border-slate-200/80">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-6">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Instant GST Splitting</h3>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                Enter item details with standard rates (0%, 5%, 12%, 18%, 28%). The engine automatically calculates the taxable amount and splits the tax equally into CGST and SGST.
              </p>
            </div>

            {/* Card 2 */}
            <div className="rounded-xl border border-slate-100 bg-white p-8 shadow-sm transition-all hover:shadow-md hover:border-slate-200/80">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-6">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">High-Fidelity PDF Output</h3>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                Download beautifully formatted PDF documents that match your preview perfectly. Print-optimized structures with proper layout grids and business headers.
              </p>
            </div>

            {/* Card 3 */}
            <div className="rounded-xl border border-slate-100 bg-white p-8 shadow-sm transition-all hover:shadow-md hover:border-slate-200/80">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-6">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">100% Client-Side Privacy</h3>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                All business history and customer lists are kept directly inside your browser storage. We do not transmit or store any financial records on our servers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
