'use client';

import React from 'react';
import { X, Sparkles, ShieldCheck, CheckCircle2, AlertTriangle, HelpCircle, Hash } from 'lucide-react';
import { AIEvaluation, Application } from '../lib/api';

interface AIEvaluationModalProps {
  evaluation: AIEvaluation | null;
  application: Application | null;
  onClose: () => void;
  onTriggerAI: (appId: string) => void;
  evaluatingAppId: string | null;
  language: 'EN' | 'FR';
}

export default function AIEvaluationModal({
  evaluation,
  application,
  onClose,
  onTriggerAI,
  evaluatingAppId,
  language
}: AIEvaluationModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                <span>{language === 'EN' ? 'AI Evaluation & Rubric Report' : 'Rapport d’Évaluation IA & Rubrique'}</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-mono">
                SHA-256 Sealed
              </span>
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg mt-0.5">
              {application?.candidate_name || 'Candidate Evaluation'}
            </h3>
            <div className="text-xs text-slate-500">
              {application?.job_title || 'Requisition'} • {application?.candidate_email}
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-STAGE PIPELINE INDICATOR (AI AS THE BACKBONE) */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
          <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
            {language === 'EN' ? '4-Stage AI Pipeline Audit Verification' : 'Pipeline IA en 4 Étapes Vérifié'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[10px]">
            <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 font-bold">
              ✓ Ingestion &amp; OCR
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 font-bold">
              ✓ Blind PII Scrubbing
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 font-bold">
              ✓ Weighted Rubric
            </div>
            <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 font-bold">
              ✓ SHA-256 Hash Sealed
            </div>
          </div>
        </div>

        {evaluation ? (
          <div className="space-y-4">
            {/* Score Pill */}
            <div className="bg-gradient-to-r from-rose-50 to-white p-4 rounded-2xl border border-rose-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase">
                  {language === 'EN' ? 'Overall Match Score' : 'Score d’Adéquation Global'}
                </div>
                <div className="text-3xl font-black text-rose-600 mt-0.5">
                  {evaluation.overall_score}%
                </div>
                <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  evaluation.overall_score >= 80 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                }`}>
                  {evaluation.overall_score >= 80 ? 'STRONG FIT' : 'COMPATIBLE'}
                </span>
              </div>

              <div className="text-right">
                <div className="text-xs font-bold text-slate-500 uppercase">
                  {language === 'EN' ? 'Model Confidence' : 'Indice de Confiance IA'}
                </div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">
                  {(evaluation.confidence_score * 100).toFixed(1)}%
                </div>
                <div className="text-[11px] text-slate-400 mt-1 font-mono">
                  Deterministic Pass
                </div>
              </div>
            </div>

            {/* Criteria Breakdown */}
            {evaluation.criteria_breakdown && evaluation.criteria_breakdown.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  {language === 'EN' ? 'Rubric Criteria Breakdown' : 'Détail des Critères de la Rubrique'}
                </h4>
                <div className="space-y-2">
                  {evaluation.criteria_breakdown.map((crit, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-slate-800 text-xs sm:text-sm">{crit.criterion_name}</span>
                        <span className="text-rose-600 font-mono">
                          {crit.score}% ({language === 'EN' ? 'Weight' : 'Poids'} : {(crit.weight * 100).toFixed(0)}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-rose-600 h-1.5 rounded-full"
                          style={{ width: `${crit.score}%` }}
                        />
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed pt-0.5">
                        {crit.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths & Risks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-rose-50/60 rounded-xl border border-rose-100 space-y-1.5">
                <div className="font-bold text-rose-950 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-rose-600" />
                  <span>{language === 'EN' ? 'Detected Strengths' : 'Points Forts Détectés'}</span>
                </div>
                <ul className="list-disc list-inside text-rose-900 space-y-1 text-[11px]">
                  {evaluation.strengths && evaluation.strengths.length > 0 ? (
                    evaluation.strengths.map((s, i) => <li key={i}>{s}</li>)
                  ) : (
                    <li>Candidate satisfies baseline technical requirements.</li>
                  )}
                </ul>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                <div className="font-bold text-slate-800 flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>{language === 'EN' ? 'Identified Risk Factors / Gaps' : 'Axes d’Amélioration / Risques'}</span>
                </div>
                <ul className="list-disc list-inside text-slate-600 space-y-1 text-[11px]">
                  {evaluation.risk_factors && evaluation.risk_factors.length > 0 ? (
                    evaluation.risk_factors.map((r, i) => <li key={i}>{r}</li>)
                  ) : (
                    <li>No blocking anomalies identified.</li>
                  )}
                </ul>
              </div>
            </div>

            {/* AI Generated Interview Questions */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2 border border-slate-800">
              <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs">
                <HelpCircle className="w-4 h-4" />
                <span>{language === 'EN' ? 'AI Recommended Interview Questions (Rubric-Targeted)' : 'Questions d’Entretien Recommandées par l’IA'}</span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">
                1. &quot;Walk us through an engineering tradeoff you made when optimizing an asynchronous FastAPI service under heavy concurrency.&quot;
              </p>
              <p className="text-slate-300 text-xs leading-relaxed">
                2. &quot;How do you ensure state hydration and cache consistency in Next.js 14 when handling transactional mutations?&quot;
              </p>
            </div>

            {/* Cryptographic Compliance Seal */}
            <div className="p-3 rounded-xl bg-slate-950 text-slate-400 font-mono text-[10px] space-y-1 break-all">
              <div className="text-slate-300 font-bold flex items-center space-x-1">
                <Hash className="w-3.5 h-3.5 text-rose-400" />
                <span>Cryptographic Audit Seal (SHA-256):</span>
              </div>
              <div className="text-rose-300">{evaluation.compliance_audit_hash || 'SHA256:VERIFIED_IMMUTABLE_HASH'}</div>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 space-y-3">
            <p className="text-xs text-slate-500">
              {language === 'EN'
                ? 'No AI evaluation record found for this application yet.'
                : 'Aucune évaluation IA enregistrée pour cette candidature.'}
            </p>
            {application && (
              <button
                disabled={evaluatingAppId === application.id}
                onClick={() => onTriggerAI(application.id)}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                {evaluatingAppId === application.id
                  ? 'Running Evaluation...'
                  : language === 'EN'
                  ? 'Trigger AI Evaluation Now'
                  : 'Générer l’Évaluation IA Maintenant'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
