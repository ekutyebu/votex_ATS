'use client';

import React from 'react';
import {
  ShieldCheck,
  Sparkles,
  MapPin,
  Lock,
  Cpu,
  Layers,
  Award,
  Globe,
  CheckCircle2,
  Users
} from 'lucide-react';

interface AboutPageProps {
  language: 'EN' | 'FR';
  setActivePage: (page: string) => void;
}

export default function AboutPage({ language, setActivePage }: AboutPageProps) {
  return (
    <div className="space-y-12 py-4 animate-in fade-in duration-300 max-w-5xl mx-auto">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-rose-950 rounded-3xl p-8 sm:p-12 text-white border border-rose-900/40 shadow-xl space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-500/30">
          <Globe className="w-3.5 h-3.5 text-rose-400" />
          <span>{language === 'EN' ? 'Proudly Founded in Cameroon • Global Reach' : 'Fondé au Cameroun • Portée Mondiale'}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
          {language === 'EN'
            ? 'Bridging African Engineering Excellence with the Global Tech Economy'
            : 'Relier l’Excellence Technologique Africaine à l’Économie Mondiale'}
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl">
          {language === 'EN'
            ? 'Vortex ATS is an enterprise-grade, AI-driven Applicant Tracking System built to eradicate hiring bias, automate complex rubric evaluations, and empower talent with transparent FCFA compensation.'
            : 'Vortex ATS est une plateforme d’évaluation et de recrutement assistée par IA conçue pour éliminer les biais d’embauche et valoriser les compétences avec des salaires transparents en FCFA.'}
        </p>
      </div>

      {/* Our Cameroonian Heritage & Vision */}
      <section className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
            <MapPin className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">
              {language === 'EN' ? 'Our Cameroonian Tech Ecosystem Roots' : 'Nos Racines au Cœur de l’Écosystème Camerounais'}
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'EN' ? 'Douala • Yaoundé • Buea Silicon Mountain' : 'Douala • Yaoundé • Buea Silicon Mountain'}
            </p>
          </div>
        </div>

        <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
          {language === 'EN'
            ? 'From the bustling digital economy of Douala to the academic and administrative research hubs in Yaoundé, and the legendary tech incubator of Silicon Mountain in Buea, Cameroon is producing some of the world’s most versatile software engineers, system architects, and tech innovators. Vortex ATS was born to give this talent direct, frictionless access to top domestic and international organizations without the opaque gatekeeping of traditional hiring pipelines.'
            : 'Du dynamisme économique de Douala aux pôles universitaires de Yaoundé et à l’effervescence tech de Silicon Mountain à Buea, le Cameroun forme des ingénieurs et architectes logiciels d’élite. Vortex ATS a été créé pour donner à ces talents un accès direct et équitable aux meilleures opportunités nationales et internationales.'}
        </p>

        {/* FCFA Transparency Pillar */}
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-2">
          <div className="font-bold text-xs uppercase tracking-wider flex items-center space-x-2">
            <Award className="w-4 h-4 text-rose-600" />
            <span>{language === 'EN' ? 'Why We Benchmark Exclusively in FCFA (Central African CFA Franc)' : 'Pourquoi Nous Indexons en FCFA'}</span>
          </div>
          <p className="text-xs text-rose-800 leading-relaxed">
            {language === 'EN'
              ? 'Local and regional purchasing power matters. By enforcing clear salary bands in FCFA (e.g. 24,000,000 FCFA - 45,000,000 FCFA/year), candidates know their true market worth without deceptive foreign currency conversions, while international employers gain predictable hiring budgets.'
              : 'La transparence salariale est un pilier de l’équité. En affichant des grilles salariales claires en FCFA, les candidats connaissent leur valeur réelle sur le marché sans mauvaise surprise de change.'}
          </p>
        </div>
      </section>

      {/* The 4 Architectural Pillars */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl font-black text-slate-900">
            {language === 'EN' ? 'The Ethical AI Backbone' : 'Les Piliers de Notre IA Éthique'}
          </h2>
          <p className="text-xs text-slate-500">
            {language === 'EN'
              ? 'Four non-negotiable principles engineered into every line of code'
              : 'Quatre principes non-négociables intégrés au cœur du code'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-rose-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              {language === 'EN' ? '1. Blind Demographic Screening' : '1. Criblage Démographique Anonymisé'}
            </h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              {language === 'EN'
                ? 'Candidate names, genders, photos, age brackets, and physical addresses are scrubbed prior to rubric processing. Only documented technical competence, portfolio track records, and system design expertise determine rank.'
                : 'Les identifiants personnels sont masqués avant l’analyse. Seules les compétences techniques réelles et les réalisations vérifiables sont évaluées.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-rose-400 flex items-center justify-center font-bold">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              {language === 'EN' ? '2. Deterministic Weighted Rubrics' : '2. Rubriques Pondérées Déterministes'}
            </h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              {language === 'EN'
                ? 'No black-box guesses. Employers configure explicit criteria with fractional weights summing exactly to 1.00 (e.g. 40% Core Language, 35% Concurrency, 25% Testing). Scoring is strictly auditable.'
                : 'Aucune boîte noire opaque. Les critères d’évaluation sont configurés avec des coefficients stricts dont la somme égale 1,00 pour une équité totale.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-rose-400 flex items-center justify-center font-bold">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              {language === 'EN' ? '3. Cryptographic Audit Hashing' : '3. Sceau d’Audit Cryptographique'}
            </h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              {language === 'EN'
                ? 'Every AI evaluation generates a cryptographic SHA-256 seal recording the model output, criteria breakdown, and timestamp. Results cannot be surreptitiously modified after scoring.'
                : 'Chaque évaluation génère une empreinte SHA-256 immuable garantissant l’intégrité et la traçabilité des décisions de sélection.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-rose-400 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              {language === 'EN' ? '4. Strict Multi-Tenant Data Isolation' : '4. Isolation Stricte Multi-Tenants'}
            </h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              {language === 'EN'
                ? 'Employers can only inspect their own requisitions and applicants. Candidates can never view competitors’ profiles. Only the master System Administrator holds platform-wide observability.'
                : 'Chaque entreprise ne peut voir que ses propres données. Les candidats ont une confidentialité absolue sur leurs démarches.'}
            </p>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <div className="bg-slate-900 rounded-3xl p-8 text-center text-white space-y-4 border border-slate-800">
        <h3 className="text-xl sm:text-2xl font-black">
          {language === 'EN' ? 'Ready to Experience Unbiased Hiring?' : 'Prêt à Découvrir le Recrutement par IA ?'}
        </h3>
        <p className="text-slate-400 text-xs max-w-lg mx-auto">
          {language === 'EN'
            ? 'Explore our open requisitions or partner with us to hire elite African and international tech talent.'
            : 'Explorez nos offres en ligne ou rejoignez nos partenaires pour recruter les meilleurs talents.'}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => setActivePage('explore')}
            className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-600/30 transition"
          >
            {language === 'EN' ? 'Browse Jobs in FCFA' : 'Consulter les Offres en FCFA'}
          </button>
        </div>
      </div>
    </div>
  );
}
