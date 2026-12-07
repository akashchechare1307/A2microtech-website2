import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Cpu,
  Truck,
  ShieldCheck,
  Headphones,
  MessageCircle,
  ArrowRight,
  Building,
} from 'lucide-react';
import { Logo } from './Logo';
import { CORPORATE } from '@/lib/corporateData';
import { GSM_PATH } from '@/lib/routes';

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#070e1b] text-slate-300">
      {/* Top Value Assurance Ribbon */}
      <div className="border-b border-slate-800/80 bg-[#0b1527]">
        <div className="container-app grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wide text-white">
                Practical Engineering
              </p>
              <p className="text-[11px] text-slate-400">Grounded Pune hardware design</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wide text-white">
                Tested Components
              </p>
              <p className="text-[11px] text-slate-400">Verified electronics division</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wide text-white">
                Pan-India Delivery
              </p>
              <p className="text-[11px] text-slate-400">COD available across India</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wide text-white">
                Direct Technical Support
              </p>
              <p className="text-[11px] text-slate-400">Marathi, Hindi & English help</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="container-app grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        {/* Brand & Corporate Overview */}
        <div className="lg:col-span-2">
          <div className="mb-4">
            <Logo variant="dark" mode="corporate" to="/" />
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-400 max-w-sm">
            {CORPORATE.aboutSummary}
          </p>

          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 max-w-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-white mb-1">
              <Building className="h-3.5 w-3.5 text-blue-400" />
              <span>{CORPORATE.legalName}</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal">
              {CORPORATE.headquarters.addressLine1}, {CORPORATE.headquarters.city} - {CORPORATE.headquarters.postalCode}, {CORPORATE.headquarters.state}, India.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              to="/electronics"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-600/30 transition-colors"
            >
              <span>Visit Electronics Store</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white transition-colors"
            >
              <span>Corporate Inquiries</span>
            </Link>
          </div>
        </div>

        {/* Corporate Navigation */}
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">
            Corporate
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <Link to="/" className="text-slate-400 transition-colors hover:text-white">
                Corporate Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="text-slate-400 transition-colors hover:text-white">
                About A2 Microtech
              </Link>
            </li>
            <li>
              <Link to="/businesses" className="text-slate-400 transition-colors hover:text-white">
                Our Businesses
              </Link>
            </li>
            <li>
              <Link to="/solutions" className="text-slate-400 transition-colors hover:text-white">
                Products & Solutions
              </Link>
            </li>
            <li>
              <Link to="/portfolio" className="text-slate-400 transition-colors hover:text-white">
                Projects & Portfolio
              </Link>
            </li>
            <li>
              <Link to="/news" className="text-slate-400 transition-colors hover:text-white">
                News & Updates
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-slate-400 transition-colors hover:text-white">
                Corporate Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* E-Commerce Division Links */}
        <div>
          <div className="flex items-center gap-1.5 mb-4">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Electronics Store
            </h3>
          </div>
          <ul className="space-y-2 text-xs">
            <li>
              <Link to="/electronics" className="text-emerald-400 font-bold hover:underline">
                Electronics Division Home →
              </Link>
            </li>
            <li>
              <Link to="/products" className="text-slate-400 hover:text-emerald-400">
                All Products (200+ Components)
              </Link>
            </li>
            <li>
              <Link to={GSM_PATH} className="text-slate-400 hover:text-emerald-400">
                GSM Motor Controller (शेतकरी)
              </Link>
            </li>
            <li>
              <Link to="/request/project/idea" className="text-slate-400 hover:text-emerald-400">
                Submit Project Requirement
              </Link>
            </li>
            <li>
              <Link to="/myorders" className="text-slate-400 hover:text-emerald-400">
                Track Order / Order History
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="text-slate-400 hover:text-emerald-400">
                Saved Wishlist
              </Link>
            </li>
            <li>
              <a
                href={`https://wa.me/${CORPORATE.contact.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="text-slate-400 hover:text-emerald-400 flex items-center gap-1"
              >
                <MessageCircle className="h-3 w-3 text-emerald-400" />
                <span>WhatsApp Store Support</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Official Contact & Technical Center */}
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-white">
            Contact & Support
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span>
                {CORPORATE.headquarters.addressLine1}, {CORPORATE.headquarters.city} - {CORPORATE.headquarters.postalCode}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-blue-400" />
              <div>
                <a href={`tel:${CORPORATE.contact.phones[0].replace(/\s/g, '')}`} className="block hover:text-white font-mono">
                  {CORPORATE.contact.phones[0]}
                </a>
                <a href={`tel:${CORPORATE.contact.phones[1].replace(/\s/g, '')}`} className="block hover:text-white font-mono text-[11px] text-slate-500">
                  {CORPORATE.contact.phones[1]}
                </a>
              </div>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-blue-400" />
              <a href={`mailto:${CORPORATE.contact.primaryEmail}`} className="hover:text-white">
                {CORPORATE.contact.primaryEmail}
              </a>
            </li>
            <li className="pt-2 text-[11px] text-slate-500">
              Hours: {CORPORATE.contact.businessHours}
            </li>
          </ul>
        </div>
      </div>

      {/* Sub-Brand Distinction & Copyright Bar */}
      <div className="border-t border-slate-800 bg-[#040811]">
        <div className="container-app flex flex-col items-center justify-between gap-4 py-5 text-xs text-slate-500 sm:flex-row">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <p className="font-medium text-slate-400">
              © 2026 {CORPORATE.legalName}. All rights reserved.
            </p>
            <span className="hidden sm:inline text-slate-700">|</span>
            <p className="text-[11px] text-slate-500">
              A2 Microtech Electronics operates as an e-commerce business division of {CORPORATE.legalName}.
            </p>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-4 text-[11px] text-slate-500">
            <Link to="/about" className="hover:text-slate-300">About</Link>
            <span>·</span>
            <Link to="/businesses" className="hover:text-slate-300">Divisions</Link>
            <span>·</span>
            <Link to="/contact" className="hover:text-slate-300">Contact</Link>
            <span>·</span>
            <span className="text-slate-600">Pune, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
