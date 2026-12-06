import { useState, useMemo } from 'react';
import { Fuel, Clock, ShieldAlert, CheckCircle2, TrendingUp } from 'lucide-react';
import { formatINR } from '@/lib/format';

export function SavingsCalculator() {
  const [distanceKm, setDistanceKm] = useState(3);
  const [tripsPerDay, setTripsPerDay] = useState(2);

  const stats = useMemo(() => {
    const annualKm = distanceKm * 2 * tripsPerDay * 365;
    // Average 45 km per litre on motorcycle, petrol @ ₹106 per litre in Maharashtra
    const litres = annualKm / 45;
    const fuelSavedINR = Math.round(litres * 106);
    // Average speed 25 km/h including starting/stopping
    const hoursSaved = Math.round(annualKm / 25);
    const daysEquivalent = (hoursSaved / 8).toFixed(1);
    const monthsToPayback = (2799 / (fuelSavedINR / 12)).toFixed(1);

    return {
      annualKm,
      fuelSavedINR,
      hoursSaved,
      daysEquivalent,
      monthsToPayback,
    };
  }, [distanceKm, tripsPerDay]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <div className="max-w-2xl mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">
          बचत आणि सुरक्षा कॅल्क्युलेटर (Savings &amp; Safety Calculator)
        </span>
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
          How Much Time &amp; Petrol Money Will You Save?
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          See how quickly the A2 Microtech GSM Controller recovers its cost in fuel savings alone.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Sliders */}
        <div className="lg:col-span-6 space-y-6">
          {/* Slider 1: Distance */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs sm:text-sm font-bold text-slate-800">
                Distance from Home to Farm / Well (घरापासून शेताचे अंतर):
              </label>
              <span className="rounded-lg bg-emerald-100 text-emerald-900 font-mono font-bold px-2.5 py-0.5 text-xs">
                {distanceKm} km
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={1}
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
              <span>1 km</span>
              <span>8 km</span>
              <span>15 km</span>
            </div>
          </div>

          {/* Slider 2: Trips */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs sm:text-sm font-bold text-slate-800">
                Farm Trips Saved Daily (दररोज शेतात जाण्याच्या फेऱ्या):
              </label>
              <span className="rounded-lg bg-emerald-100 text-emerald-900 font-mono font-bold px-2.5 py-0.5 text-xs">
                {tripsPerDay} trips/day
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={tripsPerDay}
              onChange={(e) => setTripsPerDay(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
              <span>1 trip</span>
              <span>3 trips</span>
              <span>5 trips</span>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Nighttime Farm Safety:</strong> In Maharashtra &amp; MP, 3-phase agricultural power is often scheduled between 11:00 PM and 5:00 AM. Control your motor comfortably from your bed, avoiding snakebite risks, muddy canals, and cold night weather.
            </p>
          </div>
        </div>

        {/* Calculated Results Card */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-emerald-300 bg-gradient-to-br from-emerald-50/70 via-teal-50/40 to-white p-6 shadow-sm space-y-5">
            <div className="border-b border-emerald-200/80 pb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-emerald-600" /> Annual Estimated Savings
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black text-slate-950 font-mono">
                  {formatINR(stats.fuelSavedINR)}
                </span>
                <span className="text-xs font-semibold text-slate-500">per year in petrol</span>
              </div>
              <p className="text-xs text-emerald-700 font-medium mt-1">
                Pays for the entire ₹2,799 controller cost in just <strong>{stats.monthsToPayback} months</strong>!
              </p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white border border-emerald-200 p-3 shadow-2xs">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1">
                  <Fuel className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Annual Travel Saved</span>
                </div>
                <strong className="text-slate-900 text-sm font-mono">{stats.annualKm.toLocaleString('en-IN')} km</strong>
              </div>

              <div className="rounded-xl bg-white border border-emerald-200 p-3 shadow-2xs">
                <div className="flex items-center gap-1.5 text-slate-500 mb-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Time Saved</span>
                </div>
                <strong className="text-slate-900 text-sm font-mono">{stats.hoursSaved} hours (~{stats.daysEquivalent} days)</strong>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Free Doorstep Delivery across India + Cash on Delivery (COD)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
