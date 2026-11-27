'use client';

import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, Shield, Briefcase, Building2 } from 'lucide-react';

interface FAQPageProps {
  language: 'EN' | 'FR';
}

interface FAQItem {
  qEn: string;
  qFr: string;
  aEn: string;
  aFr: string;
  category: 'candidates' | 'employers' | 'security';
}

export default function FAQPage({ language }: FAQPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<'all' | 'candidates' | 'employers' | 'security'>('all');

  const faqs: FAQItem[] = [
    {
      category: 'candidates',
      qEn: 'How does Vortex ATS evaluate my resume?',
      qFr: 'Comment Vortex ATS évalue-t-il mon CV ?',
      aEn: 'Our AI engine extracts your skills, work history, and engineering accomplishments into a structured format. It scrubs all demographic PII (name, gender, age, photo) and computes a weighted mathematical score against the employer’s explicit rubric criteria (such as framework proficiency, system architecture, and testing).',
      aFr: 'Notre moteur IA extrait vos compétences et réalisations techniques sous un format structuré. Il masque vos données personnelles (nom, genre, âge) et calcule une note pondérée selon les critères définis par l’employeur.'
    },
    {
      category: 'candidates',
      qEn: 'Why are all salaries and compensations displayed in FCFA?',
      qFr: 'Pourquoi tous les salaires sont-ils affichés en FCFA ?',
      aEn: 'Vortex ATS is rooted in Cameroon and built for global reach. By benchmarking compensation in FCFA (Central African CFA Franc / XAF), we provide transparent, honest, and realistic purchasing power metrics for Cameroonian and African tech talent, while ensuring international employers pay competitive rates without exchange confusion.',
      aFr: 'Vortex ATS valorise l’écosystème camerounais et africain. L’indexation en FCFA offre une transparence totale sur le pouvoir d’achat réel sans confusion de taux de change.'
    },
    {
      category: 'candidates',
      qEn: 'Can other applicants see my score or my resume?',
      qFr: 'D’autres candidats peuvent-ils voir ma note ou mon CV ?',
      aEn: 'Strictly no. Multi-tenant privacy guardrails ensure candidates can only view their own applications, scores, and AI recommendations. Your data is never visible to other applicants.',
      aFr: 'Absolument pas. L’isolation des données garantit que chaque candidat ne peut voir que ses propres candidatures et scores.'
    },
    {
      category: 'employers',
      qEn: 'How do employers customize job rubrics?',
      qFr: 'Comment les employeurs personnalisent-ils les rubriques d’évaluation ?',
      aEn: 'When creating or updating a job requisition, employers define specific evaluation criteria (e.g. Core Frameworks, Distributed Systems, Testing). Each criterion has an assigned fractional weight (such as 0.40, 0.35, 0.25). The sum of all weights must equal exactly 1.00, ensuring objective and consistent ranking.',
      aFr: 'Lors de la création d’une offre, l’employeur définit ses critères et leur attribue un coefficient pondéré. La somme des poids doit être égale à 1,00 pour garantir un classement objectif.'
    },
    {
      category: 'employers',
      qEn: 'How does the AI generate candidate-specific interview questions?',
      qFr: 'Comment l’IA génère-t-elle des questions d’entretien personnalisées ?',
      aEn: 'The AI Matching Service analyzes the candidate’s rubric breakdown, identifies specific technical areas that scored below the maximum threshold, and dynamically suggests targeted interview questions to test those exact areas during technical rounds.',
      aFr: 'L’IA identifie les points perfectibles du candidat par rapport à la rubrique du poste et formule des questions d’entretien ciblées pour approfondir ces aspects lors de l’entretien.'
    },
    {
      category: 'security',
      qEn: 'What is the SHA-256 cryptographic compliance seal?',
      qFr: 'Qu’est-ce que le sceau d’audit cryptographique SHA-256 ?',
      aEn: 'Every AI evaluation produces a deterministic SHA-256 hash incorporating the application ID, evaluation breakdown, timestamp, and model decision. This seal is saved permanently to ensure full traceability and regulatory compliance.',
      aFr: 'Chaque évaluation IA produit une empreinte de hachage SHA-256 intégrant les scores et justifications, garantissant l’intégrité et la traçabilité des décisions de recrutement.'
    },
    {
      category: 'security',
      qEn: 'Who has access to the full system data?',
      qFr: 'Qui a accès à l’ensemble des données du système ?',
      aEn: 'Only the System Administrator (Project Owner) holds unrestricted master oversight. Employers only see their own company’s requisitions and candidates, and candidates only see their personal profiles. The AI Copilot also enforces strict role-based guardrails to prevent information leakage.',
      aFr: 'Seul l’Administrateur Système (propriétaire du projet) a un accès total. Les employeurs sont strictement limités à leur entreprise et les candidats à leurs dossiers.'
    }
  ];

  const filteredFaqs = faqs.filter(
    (item) => activeCategory === 'all' || item.category === activeCategory
  );

  return (
    <div className="space-y-10 py-4 animate-in fade-in duration-300 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
          <HelpCircle className="w-3.5 h-3.5 text-rose-600" />
          <span>{language === 'EN' ? 'Frequently Asked Questions' : 'Questions Fréquentes'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          {language === 'EN' ? 'Everything You Need to Know About Vortex ATS' : 'Tout Ce Que Vous Devez Savoir sur Vortex ATS'}
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm max-w-xl mx-auto">
          {language === 'EN'
            ? 'Answers regarding our AI evaluation engine, blind screening, FCFA currency, and multi-tenant security model.'
            : 'Réponses détaillées sur notre moteur IA, l’anonymisation, la devise FCFA et la sécurité multi-tenants.'}
        </p>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {[
          { id: 'all', labelEn: 'All Questions', labelFr: 'Toutes les Questions' },
          { id: 'candidates', labelEn: 'For Candidates', labelFr: 'Pour les Candidats', icon: Briefcase },
          { id: 'employers', labelEn: 'For Employers', labelFr: 'Pour les Employeurs', icon: Building2 },
          { id: 'security', labelEn: 'AI & Security', labelFr: 'IA & Sécurité', icon: Shield }
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as unknown as typeof activeCategory)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
              activeCategory === cat.id
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {cat.icon && <cat.icon className="w-3.5 h-3.5" />}
            <span>{language === 'EN' ? cat.labelEn : cat.labelFr}</span>
          </button>
        ))}
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition"
              >
                <span className="font-extrabold text-slate-900 text-sm sm:text-base leading-snug">
                  {language === 'EN' ? faq.qEn : faq.qFr}
                </span>
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100 animate-in fade-in duration-200">
                  {language === 'EN' ? faq.aEn : faq.aFr}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
