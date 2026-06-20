export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-100 bg-white py-12 px-6">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-slate-500">
        <div className="flex flex-col gap-1 items-center md:items-start text-center md:text-left">
          <p className="font-semibold text-slate-800">Invoice & GST Calculator</p>
          <p className="text-xs text-slate-400">
            A secure client-side billing application. Zero tracking, zero storage.
          </p>
        </div>
        
        <div className="flex flex-col gap-1 items-center md:items-center text-center">
          <p className="text-xs">Developed by</p>
          <p className="font-medium text-slate-800">Gollapudi Sarath Chandra</p>
          <a
            href="mailto:gollapudisarath404@gmail.com"
            className="text-xs text-emerald-600 hover:text-emerald-700 hover:underline transition-all"
          >
            gollapudisarath404@gmail.com
          </a>
        </div>

        <div className="flex items-center">
          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:bg-slate-100"
          >
            Built for Digital Heroes
          </a>
        </div>
      </div>
    </footer>
  );
}
