import { useState } from 'react';
import {
  Lightbulb,
  Send,
  Sparkles,
  CheckCircle2,
  Cpu,
  HelpCircle,
} from 'lucide-react';
import { COMPANY } from '@/lib/company';
import { usePageMeta } from '@/hooks/usePageMeta';
import { buildBreadcrumbSchema } from '@/lib/seo';

export function ProjectIdeaPage() {
  usePageMeta({
    title: 'Submit Custom Project Idea | Student & Farmer Electronics Guidance | A2 Microtech',
    description:
      'Submit your custom electronic project requirement, college mini/major project idea, or farm automation concept to A2 Microtech Pune for components and guidance.',
    canonicalPath: '/request/project/idea',
    jsonLd: buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Electronics Store', path: '/electronics' },
      { name: 'Submit Project Requirement', path: '/request/project/idea' },
    ]),
  });

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    title: '',
    type: 'College Project (Student)',
    description: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.title || !formData.description) return;

    const message = `*Hello A2 Microtech Team,*

I would like to submit a Custom Project Requirement:

*Name:* ${formData.name}
*Phone:* ${formData.phone}
*Project Category:* ${formData.type}
*Project Title:* ${formData.title}

*Description & Requirements:*
${formData.description}

Please let me know about component availability, pricing, and project guidance. Thank you!`;

    const whatsappUrl = `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(
      message
    )}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    setSubmitted(true);
  };

  const sampleIdeas = [
    {
      title: 'Smart Agricultural Pump with GSM & Moisture Sensor',
      tag: 'Agriculture',
      components: 'GSM SIM800L, Soil Sensor, Relay Module, Arduino Uno',
    },
    {
      title: 'Obstacle Avoiding Robot with Ultrasonic Sensor',
      tag: 'Robotics',
      components: 'HC-SR04, L298N Motor Driver, BO Motors, Arduino Nano',
    },
    {
      title: 'IoT Weather Station with ESP32 & OLED Display',
      tag: 'IoT',
      components: 'ESP32 Wi-Fi, DHT11, BMP280, 0.96 OLED Display',
    },
    {
      title: 'Water Level Indicator & Auto-Cut Pump Controller',
      tag: 'Automation',
      components: 'Float Switch / Transistor Sensor, 555 Timer, Buzzer, Relay',
    },
  ];

  return (
    <div className="animate-fade-in min-h-screen bg-slate-50 py-10 lg:py-16">
      <div className="container-app max-w-5xl">
        {/* Header Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-8 text-white shadow-lg sm:p-12">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Free Technical Guidance &amp; Parts BOM
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Submit Your <span className="text-amber-300">Custom Project Idea</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100 sm:text-base">
              Whether you are an engineering/diploma student preparing for your final year project, or a farmer looking for custom pump automation, share your idea below. Our team in Talwade, Pune will provide components, schematics, and guidance.
            </p>
          </div>
          <div className="absolute -right-10 -bottom-10 opacity-10 text-white pointer-events-none">
            <Cpu className="h-80 w-80" />
          </div>
        </div>

        {/* Form and Side Info */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">Project Requirement Form</h2>
              <p className="mt-1 text-xs text-slate-500">
                Fill the details below. It will open directly in WhatsApp for instant chat with our technical engineer.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Your Name / नाव *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="e.g. Rahul Shinde"
                      value={formData.name}
                      onChange={handleChange}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      WhatsApp Mobile Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      placeholder="e.g. 9876543210"
                      value={formData.phone}
                      onChange={handleChange}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Who Are You? *
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      className="input-field"
                    >
                      <option value="College Project (Student)">🎓 College / Diploma Student</option>
                      <option value="Farmer Irrigation / Pump">🚜 Farmer (Agricultural Automation)</option>
                      <option value="Hobbyist / Maker">🛠️ DIY Maker / Electronics Hobbyist</option>
                      <option value="Industrial / Commercial">🏭 Industrial / Commercial Client</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Project Title / विषय *
                    </label>
                    <input
                      type="text"
                      name="title"
                      required
                      placeholder="e.g. Smart Borewell Starter via Mobile"
                      value={formData.title}
                      onChange={handleChange}
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Describe Your Project Requirements / कल्पना व तपशील *
                  </label>
                  <textarea
                    name="description"
                    required
                    rows={5}
                    placeholder="Describe how the project should work, what sensors or motors you need, your budget, or any specific college submission deadline..."
                    value={formData.description}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>

                {submitted && (
                  <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs font-medium text-emerald-900 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span>WhatsApp opened! Click "Send" in WhatsApp to submit your request directly to our Pune team.</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-kisan w-full flex items-center justify-center gap-2 !py-3.5 text-base shadow-md"
                >
                  <Send className="h-5 w-5" />
                  Submit Project via WhatsApp
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Why choose us & examples */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-emerald-600" />
                What We Provide
              </h3>
              <ul className="mt-4 space-y-3 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>100% Tested Components:</strong> Arduino, ESP32, Sensors, Servos, ICs tested before dispatch.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Complete Circuit Diagrams:</strong> Clear pinout and breadboard wiring schematics.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Cash on Delivery (COD):</strong> Receive all parts at home or college hostel, pay cash.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Pune Laboratory Support:</strong> Direct call line with engineers in Talwade, Pune.</span>
                </li>
              </ul>
            </div>

            {/* Popular Student & Farm Ideas */}
            <div className="rounded-3xl border border-slate-200 bg-emerald-50/50 p-6">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                Popular Project Ideas
              </h3>
              <div className="mt-3 space-y-3">
                {sampleIdeas.map((idea) => (
                  <div
                    key={idea.title}
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        title: idea.title,
                        description: `I want to build: ${idea.title}.\nRequired components: ${idea.components}.\nPlease share pricing and availability.`,
                      }));
                    }}
                    className="cursor-pointer rounded-xl border border-emerald-200 bg-white p-3 hover:border-emerald-500 hover:shadow-xs transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {idea.tag}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700 hover:underline">Use this →</span>
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-slate-900">{idea.title}</p>
                    <p className="mt-1 text-[11px] text-slate-500">Parts: {idea.components}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
