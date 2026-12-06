import { useState, useEffect } from 'react';
import { MapPin, CheckCircle2, Truck, AlertCircle, ArrowRight } from 'lucide-react';

interface PincodeResult {
  pincode: string;
  serviceable: boolean;
  region: string;
  estimate: string;
  codAvailable: boolean;
}

export function PincodeChecker({ className = '' }: { className?: string }) {
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState<PincodeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('a2m_checked_pincode');
    if (saved && /^[1-9][0-9]{5}$/.test(saved)) {
      setPincode(saved);
      evaluatePincode(saved);
    }
  }, []);

  const evaluatePincode = (code: string) => {
    if (!/^[1-9][0-9]{5}$/.test(code)) {
      setError('Please enter a valid 6-digit Indian PIN code');
      setResult(null);
      return;
    }

    setError(null);
    const prefix = parseInt(code.slice(0, 2), 10);
    let region = 'Pan-India Express';
    let estimate = '3-5 Business Days';

    if (prefix >= 40 && prefix <= 44) {
      region = 'Maharashtra (Local Dispatch)';
      estimate = '24-48 Hours Fast Delivery';
    } else if (prefix >= 36 && prefix <= 39) {
      region = 'Gujarat';
      estimate = '2-3 Business Days';
    } else if (prefix >= 45 && prefix <= 49) {
      region = 'Madhya Pradesh';
      estimate = '2-3 Business Days';
    } else if (prefix >= 56 && prefix <= 59) {
      region = 'Karnataka';
      estimate = '2-3 Business Days';
    } else if (prefix >= 50 && prefix <= 53) {
      region = 'Andhra Pradesh & Telangana';
      estimate = '2-4 Business Days';
    } else if (prefix >= 11 && prefix <= 13) {
      region = 'Delhi NCR / Haryana';
      estimate = '3-4 Business Days';
    } else if (prefix >= 30 && prefix <= 34) {
      region = 'Rajasthan';
      estimate = '3-4 Business Days';
    }

    const res: PincodeResult = {
      pincode: code,
      serviceable: true,
      region,
      estimate,
      codAvailable: true,
    };

    setResult(res);
    localStorage.setItem('a2m_checked_pincode', code);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    evaluatePincode(pincode.trim());
  };

  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs ${className}`}>
      <div className="flex items-center gap-2 mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">
        <Truck className="h-4 w-4 text-emerald-600" />
        <span>Check Delivery Speed &amp; Cash on Delivery</span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            maxLength={6}
            value={pincode}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '');
              setPincode(val);
              if (val.length === 6) evaluatePincode(val);
            }}
            placeholder="Enter 6-digit PIN code (e.g. 411062)"
            className="w-full rounded-xl border border-slate-300 bg-slate-50/70 pl-8 pr-3 py-2 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-slate-900 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold transition-colors flex items-center gap-1"
        >
          <span>Check</span>
          <ArrowRight className="h-3 w-3" />
        </button>
      </form>

      {error && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-rose-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-3 rounded-xl bg-emerald-50/80 border border-emerald-200/80 p-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between font-bold text-emerald-900">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Serviceable to {result.pincode} ({result.region})
            </span>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-200 text-emerald-900">
              COD Available
            </span>
          </div>
          <p className="text-slate-600 text-[11px]">
            Expected Delivery: <strong className="text-slate-900">{result.estimate}</strong> via Speed Post / Courier. Pay cash when package reaches your door.
          </p>
        </div>
      )}
    </div>
  );
}
