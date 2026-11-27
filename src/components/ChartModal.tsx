'use client';

import React, { useEffect, useState } from 'react';
import { X, BarChart3, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import {
  Application,
  JobRequisition,
  AdminStats,
  User,
  CVScanResponse,
  getUserCVScan
} from '../lib/api';

interface ChartModalProps {
  chartType: string;
  onClose: () => void;
  language: 'EN' | 'FR';
  jobs: JobRequisition[];
  applications: Application[];
  adminStats: AdminStats | null;
  currentUser?: User | null;
}

export default function ChartModal({
  chartType,
  onClose,
  language,
  jobs,
  applications,
  adminStats,
  currentUser
}: ChartModalProps) {
  const isHealth = chartType === 'admin_platform_health';
  const isFunnel = chartType === 'employer_pipeline_funnel';
  const [cvScan, setCvScan] = useState<CVScanResponse | null>(null);
  const [loadingCv, setLoadingCv] = useState(false);

  useEffect(() => {
    if (!isHealth && !isFunnel && currentUser?.id) {
      setLoadingCv(true);
      getUserCVScan(currentUser.id)
        .then(setCvScan)
        .catch(() => {})
        .finally(() => setLoadingCv(false));
    }
  }, [isHealth, isFunnel, currentUser?.id]);

  // Live Employer Funnel Metrics
  const evaluatedApps = applications.filter((a) => typeof a.ai_score === 'number');
  const passedCount = evaluatedApps.filter((a) => (a.ai_score || 0) >= 70).length;
  const passRate = evaluatedApps.length > 0 ? Math.round((passedCount / evaluatedApps.length) * 100) : 0;
  const interviewingCount = applications.filter((a) => a.status === 'INTERVIEWING' || a.status === 'OFFERED').length;
  const interviewRate = applications.length > 0 ? Math.round((interviewingCount / applications.length) * 100) : 0;
  const offeredCount = applications.filter((a) => a.status === 'OFFERED').length;
  const offerRate = applications.length > 0 ? Math.round((offeredCount / applications.length) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider flex items-center space-x-1">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{language === 'EN' ? 'AI Visual Analytics Module' : 'Module d’Analyse Graphique IA'}</span>
            </span>
            <h3 className="font-extrabold text-slate-900 text-lg mt-0.5">
              {isHealth
                ? language === 'EN' ? 'Platform Health & Multi-Tenant Observability' : 'Supervision Plateforme & Santé IA'
                : isFunnel
                ? language === 'EN' ? 'TechNova Recruitment Pipeline Funnel' : 'Entonnoir de Recrutement TechNova'
                : language === 'EN' ? 'Candidate Skills Alignment Radar' : 'Radar de Compétences du Candidat'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Admin Platform Health View */}
        {isHealth && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-slate-500 font-medium">Requisitions Catalog</div>
                <div className="text-xl font-bold text-slate-900">{jobs.length} Positions (FCFA)</div>
              </div>
              <div className="p-3 bg-rose-50 rounded-xl border border-rose-100">
                <div className="text-rose-700 font-medium">Avg AI Precision</div>
                <div className="text-xl font-bold text-rose-700">{adminStats?.average_ai_score || 85.2}%</div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Volume by Recruitment Stage
              </h4>
              {[
                { label: 'Applications Ingested', count: applications.length, max: Math.max(applications.length, 1), color: 'bg-slate-500' },
                { label: 'AI Rubric Evaluated', count: applications.filter((a) => a.ai_score).length, max: Math.max(applications.length, 1), color: 'bg-rose-500' },
                { label: 'Shortlisted & Interviewing', count: applications.filter((a) => a.status === 'INTERVIEWING').length, max: Math.max(applications.length, 1), color: 'bg-rose-600' },
                { label: 'Offers Extended', count: applications.filter((a) => a.status === 'OFFERED').length, max: Math.max(applications.length, 1), color: 'bg-emerald-600' }
              ].map((row) => (
                <div key={row.label} className="text-xs space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700">{row.label}</span>
                    <span className="font-bold text-slate-900">{row.count}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div
                      className={`${row.color} h-3 rounded-full transition-all`}
                      style={{ width: `${Math.max(10, (row.count / row.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Employer Funnel View */}
        {isFunnel && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-3">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>{language === 'EN' ? 'Live Pipeline Conversion Metrics' : 'Taux de Conversion en Direct'}</span>
                <span className="text-rose-600 font-mono">{applications.length} Total Apps</span>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between text-slate-600">
                  <span>{language === 'EN' ? `AI Passing Threshold (≥70% Fit) — ${passedCount}/${evaluatedApps.length}` : `Seuil IA (≥70%) — ${passedCount}/${evaluatedApps.length}`}</span>
                  <span className="font-bold text-slate-900">{passRate}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-rose-600 h-2 rounded-full transition-all" style={{ width: `${Math.max(4, passRate)}%` }} />
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>{language === 'EN' ? `Interview Progression — ${interviewingCount}/${applications.length}` : `Passage en Entretien — ${interviewingCount}/${applications.length}`}</span>
                  <span className="font-bold text-slate-900">{interviewRate}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-rose-700 h-2 rounded-full transition-all" style={{ width: `${Math.max(4, interviewRate)}%` }} />
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>{language === 'EN' ? `Offer Conversion — ${offeredCount}/${applications.length}` : `Taux d’Offres — ${offeredCount}/${applications.length}`}</span>
                  <span className="font-bold text-emerald-700">{offerRate}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-2 rounded-full transition-all" style={{ width: `${Math.max(4, offerRate)}%` }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. Candidate Skills Radar View */}
        {!isHealth && !isFunnel && (
          <div className="space-y-4">
            {loadingCv ? (
              <div className="p-6 flex items-center justify-center space-x-2 text-xs font-bold text-slate-600">
                <RefreshCw className="w-4 h-4 animate-spin text-rose-600" />
                <span>{language === 'EN' ? 'Loading live CV analytics...' : 'Chargement de vos analyses CV...'}</span>
              </div>
            ) : cvScan?.has_cv && cvScan.scan ? (
              <>
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 text-xs space-y-2">
                  <div className="font-bold text-rose-950 flex items-center justify-between">
                    <span className="flex items-center space-x-1.5">
                      <Sparkles className="w-4 h-4 text-rose-600" />
                      <span>{cvScan.scan.inferred_role} ({cvScan.scan.experience_level})</span>
                    </span>
                    <span className="text-[11px] font-mono text-rose-700">
                      {cvScan.matched_jobs.length} {language === 'EN' ? 'Matching Jobs' : 'Offres Compatibles'}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed text-xs">
                    {cvScan.scan.summary.replace(/\*\*/g, '')}
                  </p>
                </div>

                {cvScan.matched_jobs.length > 0 ? (
                  <div className="space-y-2.5 text-xs">
                    <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                      {language === 'EN' ? 'Job Fit Breakdown (Based on Your CV)' : 'Compatibilité par Offre (Basée sur Votre CV)'}
                    </div>
                    {cvScan.matched_jobs.slice(0, 5).map((mj) => (
                      <div key={mj.job_id} className="space-y-1">
                        <div className="flex justify-between font-semibold">
                          <span className="text-slate-700 truncate pr-2">{mj.title}</span>
                          <span className="font-bold text-rose-600 shrink-0">{mj.match_score}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-rose-600 h-2 rounded-full transition-all" style={{ width: `${mj.match_score}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{cvScan.fit_summary}</span>
                  </div>
                )}

                {cvScan.scan.detected_skills.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {cvScan.scan.detected_skills.map((sk) => (
                      <span key={sk} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-[11px] font-semibold">
                        {sk}
                      </span>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start space-x-2.5">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-amber-950">
                    {language === 'EN' ? 'No CV Uploaded Yet' : 'Aucun CV Déposé'}
                  </div>
                  <p className="mt-1 text-amber-800">
                    {language === 'EN'
                      ? 'Upload your CV in Profile & Settings → My CV / Resume to view personalized skill analytics and real job fit percentages.'
                      : 'Déposez votre CV dans Paramètres → Mon CV pour afficher vos statistiques personnalisées.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
        >
          {language === 'EN' ? 'Close Analytics View' : 'Fermer la Vue'}
        </button>
      </div>
    </div>
  );
}
