'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  Briefcase,
  ShieldCheck,
  TrendingUp,
  Users,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Cpu,
  Layers,
  FileCheck2,
  Building2,
  Lock
} from 'lucide-react';
import { JobRequisition, User } from '../lib/api';

interface HomePageProps {
  jobs: JobRequisition[];
  currentUser: User | null;
  language: 'EN' | 'FR';
  setActivePage: (page: string) => void;
  openApplyModal: (job: JobRequisition) => void;
  openLoginModal: () => void;
  openRegisterModal: () => void;
  formatFCFA: (amount?: number | null) => string;
}

export default function HomePage({
  jobs,
  currentUser,
  language,
  setActivePage,
  openApplyModal,
  openLoginModal,
  openRegisterModal,
  formatFCFA
}: HomePageProps) {
  const [heroSearch, setHeroSearch] = useState('');

  const t = {
    badge: language === 'EN' ? '🚀 NEXT-GEN AI RECRUITING & TALENT CLOUD' : '🚀 RECRUTEMENT INTELLIGENT DE NOUVELLE GÉNÉRATION',
    heroTitle1: language === 'EN' ? 'Hire World-Class Talent.' : 'Recrutez des Talents d’Élite.',
    heroTitle2: language === 'EN' ? 'Evaluated by Unbiased AI.' : 'Évalués par une IA sans Biais.',
    heroSubtitle: language === 'EN'
      ? 'Connecting ambitious tech companies with top software engineers, architects, and product builders from Cameroon (Douala, Yaoundé, Buea) and across the globe. Calibrated in FCFA.'
      : 'Connecter les entreprises ambitieuses aux meilleurs développeurs, architectes et ingénieurs du Cameroun (Douala, Yaoundé, Buea) et du monde entier. Rémunérations en FCFA.',
    searchPlaceholder: language === 'EN' ? 'Search by title, skill, or keyword (e.g. Next.js, Python, DevOps)...' : 'Rechercher par titre, compétence ou mot-clé (ex: Next.js, Python)...',
    exploreBtn: language === 'EN' ? 'Explore Jobs' : 'Explorer les Postes',
    postJobBtn: language === 'EN' ? 'Post a Job' : 'Publier une Offre',
    statsJobs: language === 'EN' ? 'Active Jobs' : 'Offres Actives',
    statsCurrency: language === 'EN' ? 'All in FCFA' : 'En FCFA',
    statsAccuracy: language === 'EN' ? 'AI Matching Precision' : 'Précision Match IA',
    statsAccuracySub: language === 'EN' ? 'Zero demographic bias' : 'Zéro biais démographique',
    statsSpeed: language === 'EN' ? 'Avg. Time to Shortlist' : 'Délai Moyen de Sélection',
    statsSpeedSub: language === 'EN' ? 'Under 48 Hours' : 'Moins de 48 Heures',
    statsVerified: language === 'EN' ? 'Blind Screened' : 'Criblage Anonymisé',
    statsVerifiedSub: language === 'EN' ? 'PII Sanitized' : 'Données PII Masquées',
    pipelineTitle: language === 'EN' ? 'The AI Backbone: How Our Evaluation Pipeline Operates' : 'Le Moteur IA : Fonctionnement de notre Pipeline d’Évaluation',
    pipelineSubtitle: language === 'EN'
      ? 'Deterministic, transparent, and auditable. We scrub demographic identifiers to ensure only verified capability determines candidate ranking.'
      : 'Déterministe, transparent et auditable. Nous masquons les identifiants personnels pour que seules les compétences réelles comptent.',
    featuredJobsTitle: language === 'EN' ? 'Featured Opportunities in Cameroon & Worldwide' : 'Opportunités en Vedette au Cameroun & International',
    featuredJobsSubtitle: language === 'EN' ? 'Verified compensation packages benchmarked in FCFA' : 'Rémunérations vérifiées indexées en FCFA',
    viewAllJobs: language === 'EN' ? 'View All Open Positions' : 'Voir Toutes les Offres',
    applyNow: language === 'EN' ? 'Apply Now' : 'Postuler',
    loginRequired: language === 'EN' ? 'Sign in to apply' : 'Connectez-vous pour postuler',
    ctaEmployerTitle: language === 'EN' ? 'Are you an Employer or Hiring Manager?' : 'Vous êtes Employeur ou Recruteur ?',
    ctaEmployerText: language === 'EN' ? 'Create job requisitions with custom weighted rubrics and receive AI-ranked candidates in seconds.' : 'Créez vos offres avec des rubriques pondérées et recevez des candidats classés par IA en quelques secondes.',
    ctaCandidateTitle: language === 'EN' ? 'Looking for Your Next High-Impact Role?' : 'À la recherche de votre prochain défi tech ?',
    ctaCandidateText: language === 'EN' ? 'Upload your CV and let our blind AI match you directly with premier companies paying competitive FCFA salaries.' : 'Téléversez votre CV et laissez notre IA vous matcher directement avec les meilleures entreprises en FCFA.',
  };

  const openJobs = jobs.filter((j) => j.status === 'OPEN').slice(0, 4);

  return (
    <div className="space-y-16 py-4 animate-in fade-in duration-300">
      {/* ----------------- 1. HERO SECTION ----------------- */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 text-white p-8 sm:p-14 border border-rose-900/40 shadow-2xl">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-rose-700/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-rose-600/20 border border-rose-500/40 text-rose-300 text-xs font-bold tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-rose-400 animate-spin" style={{ animationDuration: '8s' }} />
            <span>{t.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            <span>{t.heroTitle1}</span>{' '}
            <span className="bg-gradient-to-r from-rose-400 via-rose-300 to-rose-100 bg-clip-text text-transparent">
              {t.heroTitle2}
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
            {t.heroSubtitle}
          </p>

          {/* Upwork/Fiverr Inspired Search Bar */}
          <div className="pt-2">
            <div className="flex flex-col sm:flex-row items-center bg-white rounded-2xl p-2 shadow-2xl border border-slate-200 text-slate-800 gap-2">
              <div className="flex items-center space-x-2 px-3 py-2 flex-1 w-full">
                <Search className="w-5 h-5 text-rose-600 shrink-0" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setActivePage('explore');
                  }}
                />
              </div>
              <button
                onClick={() => setActivePage('explore')}
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md shadow-rose-600/30 transition flex items-center justify-center space-x-2 shrink-0"
              >
                <span>{t.exploreBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Chips */}
            <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] text-slate-300">
              <span className="text-slate-400 font-medium">Popular:</span>
              {['FastAPI / Python', 'Next.js & React', 'System Architecture', 'DevOps & AWS', 'Cameroon Remote'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActivePage('explore')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-rose-900/60 border border-slate-700/80 text-slate-200 transition"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActivePage('explore')}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-rose-600/40 transition flex items-center space-x-2"
            >
              <Briefcase className="w-4 h-4" />
              <span>{t.exploreBtn}</span>
            </button>

            <button
              onClick={() => {
                if (!currentUser) openLoginModal();
                else if (currentUser.role === 'ADMIN') setActivePage('admin');
                else if (currentUser.role === 'RECRUITER' || currentUser.role === 'HIRING_MANAGER') setActivePage('employer');
                else openLoginModal();
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-semibold text-xs sm:text-sm border border-slate-700 transition flex items-center space-x-2"
            >
              <Building2 className="w-4 h-4 text-rose-400" />
              <span>{t.postJobBtn}</span>
            </button>
          </div>
        </div>

        {/* Hero KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-10 pt-8 border-t border-slate-800/80 relative z-10">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>{t.statsJobs}</span>
              <Briefcase className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">
              {jobs.filter((j) => j.status === 'OPEN').length}
            </div>
            <div className="text-[11px] text-rose-300 mt-0.5 font-mono">{t.statsCurrency}</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>{t.statsAccuracy}</span>
              <Sparkles className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">94.8%</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{t.statsAccuracySub}</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>{t.statsSpeed}</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">48 Hrs</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{t.statsSpeedSub}</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>{t.statsVerified}</span>
              <ShieldCheck className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">100%</div>
            <div className="text-[11px] text-rose-300 mt-0.5 font-mono">{t.statsVerifiedSub}</div>
          </div>
        </div>
      </section>

      {/* ----------------- 2. AI PIPELINE ARCHITECTURE (AI IS BACKBONE) ----------------- */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
            <Cpu className="w-3.5 h-3.5 text-rose-600" />
            <span>{language === 'EN' ? 'Algorithmic Evaluation Engine' : 'Moteur d’Évaluation Algorithmique'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.pipelineTitle}
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm">
            {t.pipelineSubtitle}
          </p>
        </div>

        {/* 4 Steps Visual Flow */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-rose-300 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-rose-400 flex items-center justify-center font-bold text-sm">
              01
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              {language === 'EN' ? 'Document Intake & OCR' : 'Extraction & OCR de CV'}
            </h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              {language === 'EN'
                ? 'Resume files (.pdf, .docx, .txt) are parsed into standardized text streams. File checksum is cryptographically indexed.'
                : 'Les fichiers de CV sont convertis en flux textuels standardisés avec empreinte numérique intègre.'}
            </p>
            <div className="text-[10px] font-mono text-rose-600 bg-rose-50 px-2 py-1 rounded-md inline-block">
              SHA-256 Intake Verified
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-rose-300 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-rose-600/30">
              02
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              {language === 'EN' ? 'Blind PII Sanitization' : 'Criblage Anonymisé (PII)'}
            </h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              {language === 'EN'
                ? 'Names, gender, ethnicity, age, and phone numbers are scrubbed prior to scoring to eliminate unconscious demographic bias.'
                : 'Noms, genre, âge et coordonnées personnelles sont masqués avant l’analyse pour supprimer tout biais inconscient.'}
            </p>
            <div className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md inline-block">
              Zero Demographic Bias
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-rose-300 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-rose-400 flex items-center justify-center font-bold text-sm">
              03
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              {language === 'EN' ? 'Multi-Factor Rubric Engine' : 'Scoring Multi-Critères'}
            </h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              {language === 'EN'
                ? 'Weighted mathematical evaluation against employer-defined criteria (Frameworks, Architecture, Concurrency, Testing).'
                : 'Calcul pondéré mathématique selon les exigences de l’employeur (Frameworks, Architecture, Tests).'}
            </p>
            <div className="text-[10px] font-mono text-rose-600 bg-rose-50 px-2 py-1 rounded-md inline-block">
              Weights Sum to 1.00
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-rose-300 transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center font-bold text-sm">
              04
            </div>
            <h3 className="font-extrabold text-slate-900 text-base">
              {language === 'EN' ? 'Audit Cryptographic Seal' : 'Sceau Cryptographique'}
            </h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              {language === 'EN'
                ? 'The final evaluation score, criteria breakdown, and rationale are sealed into an immutable compliance hash.'
                : 'La note finale, le détail par critère et la justification sont scellés dans un hachage immuable.'}
            </p>
            <div className="text-[10px] font-mono text-slate-700 bg-slate-100 px-2 py-1 rounded-md inline-block">
              Audit Trail Immutable
            </div>
          </div>
        </div>
      </section>

      {/* ----------------- 3. FEATURED JOBS (UPWORK / FIVERR CARDS IN FCFA) ----------------- */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">
              {language === 'EN' ? 'Marketplace' : 'Marché de l’Emploi'}
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-0.5">
              {t.featuredJobsTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {t.featuredJobsSubtitle}
            </p>
          </div>
          <button
            onClick={() => setActivePage('explore')}
            className="flex items-center space-x-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 self-start sm:self-auto transition"
          >
            <span>{t.viewAllJobs}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {openJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:border-rose-400 hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg leading-snug hover:text-rose-600 cursor-pointer transition">
                      {job.title}
                    </h3>
                    <div className="flex items-center space-x-2 text-xs text-slate-500 mt-1">
                      <span className="font-medium text-slate-700">{job.department || 'Engineering'}</span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-rose-500" />
                        <span>{job.location || 'Douala, Cameroon / Remote'}</span>
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider shrink-0">
                    {job.employment_type}
                  </span>
                </div>

                <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                  {job.description}
                </p>

                {/* Rubric Criteria Chips */}
                {job.rubric?.criteria && job.rubric.criteria.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {job.rubric.criteria.slice(0, 3).map((crit, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 text-[10px] font-semibold border border-rose-100"
                      >
                        {crit.name} ({(crit.weight * 100).toFixed(0)}%)
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Card Footer with FCFA Salary and Action */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {language === 'EN' ? 'Compensation Band' : 'Grille Salariale'}
                  </div>
                  <div className="text-sm font-black text-rose-600">
                    {formatFCFA(job.salary_min)} - {formatFCFA(job.salary_max)}
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!currentUser) {
                      openLoginModal();
                    } else {
                      openApplyModal(job);
                    }
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                  <span>{currentUser ? t.applyNow : t.loginRequired}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ----------------- 4. DUAL CALL TO ACTION ----------------- */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-slate-900 text-white p-8 border border-slate-800 space-y-4 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold">
            <Building2 className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-black">{t.ctaEmployerTitle}</h3>
          <p className="text-slate-300 text-xs leading-relaxed">{t.ctaEmployerText}</p>
          <button
            onClick={() => {
              if (!currentUser) openLoginModal();
              else if (currentUser.role === 'ADMIN') setActivePage('admin');
              else if (currentUser.role === 'RECRUITER' || currentUser.role === 'HIRING_MANAGER') setActivePage('employer');
              else openLoginModal();
            }}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition inline-flex items-center space-x-2"
          >
            <span>{t.postJobBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-rose-900 via-rose-950 to-slate-900 text-white p-8 border border-rose-800/40 space-y-4 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-white text-rose-700 flex items-center justify-center font-bold">
            <Briefcase className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-black">{t.ctaCandidateTitle}</h3>
          <p className="text-slate-200 text-xs leading-relaxed">{t.ctaCandidateText}</p>
          <button
            onClick={() => setActivePage('explore')}
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-rose-900 font-bold text-xs transition inline-flex items-center space-x-2 shadow-lg"
          >
            <span>{t.exploreBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
