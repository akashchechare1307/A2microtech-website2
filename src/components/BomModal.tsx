import { useState } from 'react';
import { X, UploadCloud, FileSpreadsheet, CheckCircle2, MessageSquare } from 'lucide-react';
import { COMPANY } from '@/lib/company';

interface BomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BomModal({ isOpen, onClose }: BomModalProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const handleWhatsAppDirect = () => {
    const text = encodeURIComponent(
      `Hello A2 Microtech, I have a component list / inquiry.\n\nName: ${name || 'Customer'}\nPhone: ${phone || 'Not specified'}\nEmail: ${email || 'Not specified'}\nRequired Items:\n${pasteText || fileName || 'Attached component list'}\n${notes ? `Note: ${notes}` : ''}`
    );
    window.open(`https://wa.me/${COMPANY.whatsapp}?text=${text}`, '_blank');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    handleWhatsAppDirect();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 text-slate-900 shadow-2xl z-10 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-bold text-emerald-800 uppercase tracking-wider">
              <FileSpreadsheet className="h-3.5 w-3.5" /> Project & Bulk List
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-black text-slate-900">
              Submit Your Component List
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              For college projects, robotics, farm automation, or bulk orders.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              Inquiry Dispatched to WhatsApp!
            </h3>
            <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-slate-600">
              Thank you for contacting A2 Microtech. Our team will check availability and message you with pricing in Rupees (₹).
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
                className="btn-primary !px-6"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* File drop area */}
            <div className="relative rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:border-emerald-500 transition-colors">
              <input
                type="file"
                id="bom-file-input"
                accept=".csv, .xlsx, .xls, .txt, .pdf"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <UploadCloud className="mx-auto h-7 w-7 text-emerald-600" />
              <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-700">
                {fileName ? (
                  <span className="text-emerald-700 font-mono flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> {fileName}
                  </span>
                ) : (
                  'Upload Excel list, CSV or PDF (optional)'
                )}
              </p>
            </div>

            {/* Paste alternative */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Or Type / Paste Required Components & Quantities:
              </label>
              <textarea
                rows={3}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Example:
10x Arduino UNO R3
20x ESP32 Board
50x Ultrasonic Sensor HC-SR04"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Contact details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Specific Requirements / Deadline (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Needed in 3 days in Pune"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary !py-2.5 !text-xs !px-5"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Submit & Chat on WhatsApp
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
