import { ShieldCheck, Database, Layers, Mail, ExternalLink } from 'lucide-react';

export const metadata = {
  title: 'About & Contact | GST Invoice Generator',
  description: 'Learn about our privacy-first GST Compliant Invoice and Calculator tool, built for modern digital businesses.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 md:py-24">
      {/* Header */}
      <div className="text-center md:text-left mb-16">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Built for Digital Heroes
        </h1>
        <p className="mt-4 text-lg text-slate-500">
          A high-performance, privacy-first tool to calculate GST and generate professional invoices instantly.
        </p>
      </div>

      {/* Grid of Values */}
      <div className="grid gap-8 sm:grid-cols-2 mb-16">
        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 mb-4">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">Privacy First</h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Your business data, client details, and financial figures never leave your device. All calculations and history are stored locally in your browser&apos;s <code className="bg-slate-50 px-1 py-0.5 rounded text-emerald-600 font-mono text-xs">localStorage</code>.
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 mb-4">
            <Database className="h-5 w-5" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No Sign-ups or Subscriptions</h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Get instant access to a fully functional billing suite without entering your credit card, registering an account, or signing up for newsletters. It is 100% free and open.
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 mb-4">
            <Layers className="h-5 w-5" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">Modern Architecture</h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Built using Next.js 14 App Router, TypeScript, and Tailwind CSS. PDF compiles dynamically on Vercel&apos;s serverless environment using a pure Javascript layout engine.
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 mb-4">
              <Mail className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">Get in Touch</h3>
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">
              Have questions, feedback, or need customization assistance? Reach out directly via email.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-50">
            <p className="text-xs text-slate-400">Developer</p>
            <p className="font-semibold text-slate-800">Gollapudi Sarath Chandra</p>
            <a
              href="mailto:gollapudisarath404@gmail.com"
              className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              gollapudisarath404@gmail.com
            </a>
          </div>
        </div>
      </div>

      {/* Hero CTA Footer Banner */}
      <div className="rounded-2xl bg-slate-950 p-8 text-white relative overflow-hidden shadow-xl shadow-slate-950/10">
        <div className="relative z-10 max-w-xl">
          <h2 className="text-2xl font-bold tracking-tight">Need a professional web development partner?</h2>
          <p className="mt-3 text-slate-400 text-sm leading-relaxed">
            I craft ultra-responsive web applications, bespoke design systems, and robust APIs tailored to your product goals. Let&apos;s work together to build your next breakthrough product.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <a
              href="https://digitalheroesco.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-emerald-500 shadow-lg shadow-emerald-600/10 hover:shadow-emerald-600/20 active:scale-[0.98]"
            >
              <span>Visit Digital Heroes</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
