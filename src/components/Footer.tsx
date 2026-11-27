'use client';

import React from 'react';
import { Shield, Sparkles, MapPin, Globe } from 'lucide-react';

interface FooterProps {
  language: 'EN' | 'FR';
  setActivePage: (page: string) => void;
}

export default function Footer({ language, setActivePage }: FooterProps) {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-700 flex items-center justify-center text-white font-extrabold text-base shadow-md shadow-rose-600/30">
                V
              </div>
              <span className="font-extrabold text-white text-base tracking-tight">Vortex ATS</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              {language === 'EN'
                ? 'The AI-powered recruitment cloud connecting engineering & business talent from Cameroon and across Africa to premier global opportunities.'
                : 'La plateforme de recrutement intelligent reliant les talents du Cameroun et d’Afrique aux opportunités mondiales.'}
            </p>
            <div className="flex items-center space-x-2 text-[10px] text-rose-300 font-medium">
              <MapPin className="w-3.5 h-3.5 text-rose-400" />
              <span>Douala • Yaoundé • Buea Silicon Mountain • Remote</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">
              {language === 'EN' ? 'Navigation' : 'Navigation'}
            </h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>
                <button onClick={() => setActivePage('home')} className="hover:text-rose-400 transition">
                  {language === 'EN' ? 'Home' : 'Accueil'}
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('explore')} className="hover:text-rose-400 transition">
                  {language === 'EN' ? 'Explore Jobs (FCFA)' : 'Explorer les Postes (FCFA)'}
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('about')} className="hover:text-rose-400 transition">
                  {language === 'EN' ? 'About Vortex ATS' : 'À Propos de Vortex'}
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('faq')} className="hover:text-rose-400 transition">
                  {language === 'EN' ? 'FAQ & Help' : 'FAQ & Assistance'}
                </button>
              </li>
            </ul>
          </div>

          {/* AI Architecture */}
          <div className="space-y-2">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>{language === 'EN' ? 'AI Backbone' : 'Moteur IA'}</span>
            </h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>• Blind PII Sanitization</li>
              <li>• Weighted Rubric Calculation</li>
              <li>• SHA-256 Audit Trail Hash</li>
              <li>• Anti-Hallucination Guardrails</li>
            </ul>
          </div>

          {/* System Specs & Compliance */}
          <div className="space-y-2">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5">
              <Shield className="w-3.5 h-3.5 text-rose-400" />
              <span>{language === 'EN' ? 'Compliance' : 'Conformité'}</span>
            </h4>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Currencies calibrated in <strong className="text-rose-400 font-mono">FCFA</strong> (Central African CFA Franc / XAF).
              Full tenant isolation, encrypted sessions, and GDPR-aligned blind screening.
            </p>
            <div className="text-[10px] text-slate-500 font-mono pt-1">
              Admin: <code>admin@ats-system.com</code>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-3">
          <div>
            © {new Date().getFullYear()} Vortex ATS Inc. All rights reserved. Enterprise AI Recruitment Platform.
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-rose-400 font-bold">FastAPI + Next.js + MySQL</span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Globe className="w-3 h-3 text-slate-400" />
              <span>Built for High Performance</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
