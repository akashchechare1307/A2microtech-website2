import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Building,
  ShoppingBag,
  Cpu,
  Handshake,
  ArrowRight,
} from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { CORPORATE } from '@/lib/corporateData';
import { supabase } from '@/lib/supabase';
import { buildBreadcrumbSchema, SITE_URL } from '@/lib/seo';

type InquiryType =
  | 'general'
  | 'electronics-support'
  | 'partnership'
  | 'engineering-project';

export function ContactPage() {
  usePageMeta({
    title: `Contact & Inquiries — Talwade, Pune | ${CORPORATE.name}`,
    description:
      'Connect with A2 Microtech (A2Microtech) in Talwade, Pune for corporate inquiries, electronics store order support, GSM motor controller questions, or custom hardware engineering.',
    canonicalPath: '/contact',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact A2 Microtech Pvt Ltd',
        url: `${SITE_URL}/contact`,
        mainEntity: { '@id': `${SITE_URL}/#organization` },
      },
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Contact Us', path: '/contact' },
      ]),
    ],
  });

  const [searchParams] = useSearchParams();
  const initialInquiry = (searchParams.get('inquiry') || 'general') as InquiryType;

  const [inquiryType, setInquiryType] = useState<InquiryType>(
    ['general', 'electronics-support', 'partnership', 'engineering-project'].includes(initialInquiry)
      ? initialInquiry
      : 'general'
  );

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    subject: '',
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get('inquiry');
    if (q) {
      if (q === 'starter-interfacing' || q === 'iot-prototyping' || q === 'consultation' || q === 'custom-engineering') {
        setInquiryType('engineering-project');
        setForm((prev) => ({ ...prev, subject: `Technical Consultation: ${q.replace(/-/g, ' ').toUpperCase()}` }));
      } else if (q === 'partnership') {
        setInquiryType('partnership');
      } else if (q === 'electronics') {
        setInquiryType('electronics-support');
      }
    }
  }, [searchParams]);

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError('Please provide your full name.');
      return;
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Please enter a valid email address (e.g. name@domain.com).');
      return;
    }
    if (!form.message.trim() || form.message.length < 10) {
      setError('Please describe your inquiry with at least 10 characters.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const inquiryLabels: Record<InquiryType, string> = {
      general: 'General Corporate Inquiry',
      'electronics-support': 'Electronics Product & Order Support',
      partnership: 'Partnership & Collaboration Inquiry',
      'engineering-project': 'Custom Project & Solution Request',
    };

    let savedToBackend = false;

    // Attempt to log inquiry to Supabase if table is configured
    try {
      const { error: dbError } = await supabase.from('contact_inquiries').insert([
        {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          organization: form.organization.trim() || null,
          inquiry_type: inquiryLabels[inquiryType],
          subject: form.subject.trim() || inquiryLabels[inquiryType],
          message: form.message.trim(),
          created_at: new Date().toISOString(),
        },
      ]);
      if (!dbError) {
        savedToBackend = true;
      }
    } catch {
      // If table does not exist or Supabase isn't configured, we fall back to WhatsApp direct dispatch
      savedToBackend = false;
    }

    // Format WhatsApp message for instant direct technical desk notification
    const waText = `*A2 Microtech Formal Inquiry:*
*Track:* ${inquiryLabels[inquiryType]}
*Name:* ${form.name.trim()}
*Email:* ${form.email.trim()}
*Phone:* ${form.phone.trim() || 'N/A'}
*Org/Institute:* ${form.organization.trim() || 'N/A'}
*Subject:* ${form.subject.trim() || inquiryLabels[inquiryType]}

*Message:*
${form.message.trim()}

_(Dispatched from A2 Microtech Corporate Portal)_`;

    const waLink = `https://wa.me/${CORPORATE.contact.whatsapp}?text=${encodeURIComponent(waText)}`;

    setSubmitting(false);
    setSubmitted(true);
    setSubmitNotice(
      savedToBackend
        ? 'Inquiry recorded in our system and WhatsApp communication window opened.'
        : 'Inquiry prepared. Opening direct WhatsApp channel to our technical support team in Pune.'
    );

    // Open WhatsApp link
    window.open(waLink, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero */}
      <section className="relative w-full py-14 sm:py-18 bg-gradient-to-b from-orange-50/80 via-white to-slate-50 dark:from-black dark:via-[#120903] dark:to-slate-950 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800">
        <div className="container-app relative z-10 max-w-4xl text-center mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 dark:border-orange-500/30 bg-orange-50 dark:bg-orange-950/70 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 mb-4">
            <Building className="h-3.5 w-3.5" /> Corporate Inquiries & Support
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
            Contact A2 Microtech
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Reach out to our corporate headquarters and technical center in Pune for business collaborations, component inquiries, or engineering consultations.
          </p>
        </div>
      </section>

      {/* Main Body */}
      <div className="container-app py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Inquiry Selector & Form */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
                Send a Structured Inquiry
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-6">
                Select your inquiry track so your message reaches the appropriate desk.
              </p>

              {/* 4 Inquiry Tracks */}
              <div className="grid grid-cols-2 gap-2.5 mb-6">
                <button
                  type="button"
                  onClick={() => setInquiryType('general')}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex flex-col gap-1 ${
                    inquiryType === 'general'
                      ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Building className="h-4 w-4 text-blue-600" />
                  <span>General Business</span>
                </button>

                <button
                  type="button"
                  onClick={() => setInquiryType('electronics-support')}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex flex-col gap-1 ${
                    inquiryType === 'electronics-support'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4 text-emerald-600" />
                  <span>Electronics Support</span>
                </button>

                <button
                  type="button"
                  onClick={() => setInquiryType('partnership')}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex flex-col gap-1 ${
                    inquiryType === 'partnership'
                      ? 'border-purple-600 bg-purple-50 text-purple-900 ring-2 ring-purple-500/20'
                      : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Handshake className="h-4 w-4 text-purple-600" />
                  <span>Partnership / B2B</span>
                </button>

                <button
                  type="button"
                  onClick={() => setInquiryType('engineering-project')}
                  className={`p-3 rounded-xl border text-left text-xs font-bold transition-all flex flex-col gap-1 ${
                    inquiryType === 'engineering-project'
                      ? 'border-amber-600 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20'
                      : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Cpu className="h-4 w-4 text-amber-600" />
                  <span>Custom Engineering</span>
                </button>
              </div>

              {/* Form */}
              {submitted ? (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center space-y-3">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
                  <h3 className="text-lg font-bold text-emerald-900">
                    Inquiry Submitted Successfully
                  </h3>
                  <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed max-w-md mx-auto">
                    {submitNotice}
                  </p>
                  <div className="pt-3 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({
                          name: '',
                          email: '',
                          phone: '',
                          organization: '',
                          subject: '',
                          message: '',
                        });
                      }}
                      className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-50"
                    >
                      Send Another Message
                    </button>
                    <Link
                      to="/electronics"
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Explore Electronics Store
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Full Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => update('name', e.target.value)}
                        placeholder="Your Name"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Email Address <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => update('email', e.target.value)}
                        placeholder="name@example.com"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => update('phone', e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Organization / College (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.organization}
                        onChange={(e) => update('organization', e.target.value)}
                        placeholder="Company, College or Farm"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) => update('subject', e.target.value)}
                      placeholder="Brief summary of inquiry"
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Detailed Message <span className="text-rose-600">*</span>
                    </label>
                    <textarea
                      rows={5}
                      value={form.message}
                      onChange={(e) => update('message', e.target.value)}
                      placeholder="Please include details about your components, project scope, motor type, or partnership interest..."
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-xs sm:text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-6 text-sm font-bold shadow-md transition-colors disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Processing & Dispatching...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Submit Corporate Inquiry</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-slate-400 text-center">
                    Submissions are transmitted securely and routed directly to our Pune technical support team.
                  </p>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Verified Office & Channel Information */}
          <div className="lg:col-span-5 space-y-6">
            {/* Headquarters Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Building className="h-4 w-4 text-blue-600" />
                <span>Headquarters & Technical Facility</span>
              </h3>
              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">{CORPORATE.legalName}</p>
                    <p className="text-slate-600 mt-0.5">{CORPORATE.headquarters.addressLine1}</p>
                    <p className="text-slate-600">{CORPORATE.headquarters.city} - {CORPORATE.headquarters.postalCode}, {CORPORATE.headquarters.state}, India.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-slate-100 pt-3">
                  <Phone className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Direct Telephone Support</p>
                    {CORPORATE.contact.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/\s/g, '')}`}
                        className="block font-mono text-slate-700 hover:text-blue-600 mt-0.5"
                      >
                        {phone}
                      </a>
                    ))}
                    <p className="text-[11px] text-slate-400 mt-1">
                      Languages: Marathi, Hindi & English
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-slate-100 pt-3">
                  <Mail className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Official Email</p>
                    <a
                      href={`mailto:${CORPORATE.contact.primaryEmail}`}
                      className="text-slate-700 hover:text-blue-600"
                    >
                      {CORPORATE.contact.primaryEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-slate-100 pt-3">
                  <Clock className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Business Hours</p>
                    <p className="text-slate-600">{CORPORATE.contact.businessHours}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Response: {CORPORATE.contact.responseTime}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Callout */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-2xs">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Instant WhatsApp Chat</h4>
                  <p className="text-[11px] text-emerald-800">Quick inquiries & student doubts</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mt-2">
                Have a fast component doubt, urgent GSM controller question, or parts list? Chat directly with our Pune technical desk.
              </p>
              <a
                href={`https://wa.me/${CORPORATE.contact.whatsapp}?text=Hello%20A2%20Microtech%20Team%2C%20I%20have%20an%20inquiry`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 text-xs font-bold transition-colors shadow-xs"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp (+91 {CORPORATE.contact.whatsapp})</span>
              </a>
            </div>

            {/* Dedicated Student Link */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-900">Have a student project BOM?</p>
                <p className="text-slate-500 text-[11px]">Submit your parts list directly</p>
              </div>
              <Link
                to="/request/project/idea"
                className="text-blue-700 font-bold hover:underline inline-flex items-center gap-1"
              >
                <span>Submit Idea</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
