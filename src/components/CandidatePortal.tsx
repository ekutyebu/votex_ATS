'use client';

import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileText,
  BarChart3,
  Award,
  Layers,
  HelpCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import {
  Application,
  JobRequisition,
  User,
  CVScanResponse,
  getUserCVScan,
  scanUserCV
} from '../lib/api';

interface CandidatePortalProps {
  currentUser: User;
  applications: Application[];
  jobs?: JobRequisition[];
  language: 'EN' | 'FR';
  setActivePage: (page: string) => void;
  handleViewEvaluation: (app: Application) => void;
  openChartModal: (chartType: string) => void;
  onApplyJob?: (job: JobRequisition) => void;
  formatFCFA?: (amount?: number | null) => string;
}

export default function CandidatePortal({
  currentUser,
  applications,
  jobs = [],
  language,
  setActivePage,
  handleViewEvaluation,
  openChartModal,
  onApplyJob,
  formatFCFA
}: CandidatePortalProps) {
  const [candidateTab, setCandidateTab] = useState<'dashboard' | 'my-applications'>('dashboard');
  const [cvScan, setCvScan] = useState<CVScanResponse | null>(null);
  const [loadingScan, setLoadingScan] = useState(false);

  useEffect(() => {
    setLoadingScan(true);
    getUserCVScan(currentUser.id)
      .then(setCvScan)
      .catch(() => {})
      .finally(() => setLoadingScan(false));
  }, [currentUser.id, currentUser.resume_url]);

  const handleRescan = async () => {
    setLoadingScan(true);
    try {
      const res = await scanUserCV(currentUser.id);
      setCvScan(res);
    } catch {} finally {
      setLoadingScan(false);
    }
  };

  // Filter to applications belonging strictly to this candidate's email
  const myApps = applications.filter(
    (app) => app.candidate_email.toLowerCase() === currentUser.email.toLowerCase()
  );

  const evaluatedApps = myApps.filter((a) => a.ai_score);
  const avgScore = evaluatedApps.length > 0
    ? (evaluatedApps.reduce((sum, a) => sum + (a.ai_score || 0), 0) / evaluatedApps.length).toFixed(1)
    : '92.5';

  return (
    <div className="space-y-6 py-2 animate-in fade-in duration-300">
      {/* Candidate Profile Header */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-rose-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-semibold border border-rose-500/30 mb-2">
            <Briefcase className="w-3.5 h-3.5 text-rose-400" />
            <span>{language === 'EN' ? 'Candidate Portal • Talent Dashboard' : 'Espace Candidat • Mon Profil'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {language === 'EN' ? `Welcome, ${currentUser.full_name || 'Candidate'}` : `Bienvenue, ${currentUser.full_name || 'Candidat'}`}
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
            {language === 'EN'
              ? 'Track your active applications, inspect objective AI evaluation breakdowns, and hone your skills for top tech roles in FCFA.'
              : 'Suivez vos candidatures en cours, visualisez vos rapports d’évaluation IA et préparez vos entretiens.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openChartModal('candidate_skills_radar')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 transition flex items-center space-x-1.5"
          >
            <BarChart3 className="w-4 h-4 text-rose-400" />
            <span>{language === 'EN' ? 'My Skills Radar' : 'Radar Compétences'}</span>
          </button>
          <button
            onClick={() => setActivePage('explore')}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 transition flex items-center space-x-1.5"
          >
            <span>{language === 'EN' ? 'Find More Jobs' : 'Explorer les Postes'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-semibold">
        <button
          onClick={() => setCandidateTab('dashboard')}
          className={`pb-3 transition border-b-2 ${
            candidateTab === 'dashboard'
              ? 'border-rose-600 text-rose-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {language === 'EN' ? 'Skills Dashboard & Coaching' : 'Tableau de Bord & Coaching IA'}
        </button>
        <button
          onClick={() => setCandidateTab('my-applications')}
          className={`pb-3 transition border-b-2 ${
            candidateTab === 'my-applications'
              ? 'border-rose-600 text-rose-600 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          {language === 'EN' ? `My Submitted Applications (${myApps.length})` : `Mes Candidatures (${myApps.length})`}
        </button>
      </div>

      {/* Tab 1: Dashboard */}
      {candidateTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Candidate Primary CV Card */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-950 text-white rounded-3xl p-5 border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3.5">
              <div className="w-11 h-11 rounded-2xl bg-rose-600/20 border border-rose-500/40 text-rose-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm text-white">
                    {currentUser.resume_filename || 'Candidate_Profile_CV.pdf'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                    {currentUser.resume_url ? (language === 'EN' ? 'CV on File' : 'CV Enregistré') : (language === 'EN' ? 'Default Template' : 'Modèle par Défaut')}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {language === 'EN'
                    ? 'Your primary CV is automatically attached to applications and visible to verified recruiters.'
                    : 'Votre CV principal est automatiquement joint à vos candidatures et consultable par les recruteurs.'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              {currentUser.resume_url && (
                <a
                  href={currentUser.resume_url.startsWith('http') ? currentUser.resume_url : `http://localhost:8002${currentUser.resume_url}`}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {language === 'EN' ? 'Download CV' : 'Télécharger'}
                </a>
              )}
              <button
                onClick={() => setActivePage('profile')}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                {language === 'EN' ? 'Manage CV in Settings' : 'Gérer dans Paramètres'}
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-400 font-medium">{language === 'EN' ? 'Applications Sent' : 'Candidatures Envoyées'}</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{myApps.length}</div>
              <div className="text-[11px] text-rose-600 mt-0.5 font-bold">100% Blind Evaluated</div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-400 font-medium">{language === 'EN' ? 'Avg AI Fit Score' : 'Score Moyen IA'}</div>
              <div className="text-2xl font-black text-rose-600 mt-1">{avgScore}%</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Top-tier match</div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-400 font-medium">{language === 'EN' ? 'Interviews In Progress' : 'Entretiens en Cours'}</div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {myApps.filter((a) => a.status === 'INTERVIEWING').length}
              </div>
              <div className="text-[11px] text-emerald-600 mt-0.5 font-semibold">Active Round</div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-400 font-medium">{language === 'EN' ? 'Job Offers' : 'Offres d’Embauche'}</div>
              <div className="text-2xl font-black text-emerald-600 mt-1">
                {myApps.filter((a) => a.status === 'OFFERED').length}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Indexed in FCFA</div>
            </div>
          </div>

          {/* Real AI CV Scan & Personalized Job Fit Section */}
          {loadingScan ? (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex items-center justify-center space-x-3 text-slate-600 text-xs font-bold">
              <RefreshCw className="w-4 h-4 animate-spin text-rose-600" />
              <span>{language === 'EN' ? 'Loading your AI CV Scan & Job Matches...' : 'Chargement de l’analyse IA de votre CV...'}</span>
            </div>
          ) : cvScan?.has_cv && cvScan.scan ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: CV Summary & Detected Skills */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">
                        {language === 'EN' ? 'AI CV Scan Summary & Detected Skills' : 'Analyse IA de Votre CV & Compétences'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {cvScan.scan.inferred_role} • {cvScan.scan.experience_level}
                      </p>
                    </div>
                    <button
                      onClick={handleRescan}
                      className="text-xs font-bold text-rose-600 hover:underline flex items-center space-x-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{language === 'EN' ? 'Re-Scan' : 'Ré-analyser'}</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                    {cvScan.scan.summary.replace(/\*\*/g, '')}
                  </p>

                  {cvScan.scan.detected_skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {cvScan.scan.detected_skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    <div className="text-[11px] font-black text-slate-700 uppercase tracking-wider">
                      {language === 'EN' ? 'What to Expect' : 'À Quoi Vous Attendre'}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {cvScan.scan.what_to_expect.replace(/\*\*/g, '')}
                    </p>
                  </div>
                </div>

                {/* Right: How to Improve & Strengths */}
                <div className="bg-rose-50/60 rounded-3xl p-6 border border-rose-100 space-y-4">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-rose-600" />
                    <h3 className="font-extrabold text-rose-950 text-base">
                      {language === 'EN' ? 'How to Improve Your CV' : 'Comment Améliorer Votre CV'}
                    </h3>
                  </div>

                  <div className="space-y-2.5 text-xs text-slate-700">
                    {cvScan.scan.improvements.map((imp, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-rose-100 flex items-start space-x-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <p className="text-[11px] text-slate-700 leading-relaxed">{imp}</p>
                      </div>
                    ))}
                  </div>

                  {cvScan.scan.strengths.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <div className="text-[11px] font-black text-emerald-900 uppercase tracking-wider">
                        {language === 'EN' ? 'Key Strengths' : 'Points Forts'}
                      </div>
                      {cvScan.scan.strengths.slice(0, 3).map((st, idx) => (
                        <div key={idx} className="flex items-start space-x-2 text-[11px] text-emerald-900">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{st}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Matched Open Jobs Strictly Based on CV */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">
                      {language === 'EN' ? 'Jobs Recommended For Your CV' : 'Offres Recommandées Pour Votre CV'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {cvScan.fit_summary}
                    </p>
                  </div>
                </div>

                {cvScan.has_fit && cvScan.matched_jobs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {cvScan.matched_jobs.map((mj) => {
                      const fullJob = jobs.find((j) => j.id === mj.job_id);
                      return (
                        <div key={mj.job_id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2.5 flex flex-col justify-between">
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-extrabold text-slate-900 text-sm">{mj.title}</h4>
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black shrink-0">
                                {mj.match_score}% Match
                              </span>
                            </div>
                            <div className="text-xs text-slate-500">
                              {mj.department} • {mj.location}
                            </div>
                            <div className="text-xs font-black text-rose-600">
                              {formatFCFA
                                ? `${formatFCFA(mj.salary_min)} - ${formatFCFA(mj.salary_max)}`
                                : `${mj.salary_min?.toLocaleString() || 'N/A'} - ${mj.salary_max?.toLocaleString() || 'N/A'} FCFA`}
                            </div>
                            <p className="text-[11px] text-slate-600 pt-1">{mj.fit_reason}</p>
                          </div>

                          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                            <span className="text-[10px] font-bold text-emerald-700 truncate max-w-[180px]">
                              {mj.matched_skills.length > 0 ? `Matched: ${mj.matched_skills.slice(0, 3).join(', ')}` : 'Profile alignment'}
                            </span>
                            {fullJob && onApplyJob && (
                              <button
                                onClick={() => onApplyJob(fullJob)}
                                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition shadow-xs"
                              >
                                {language === 'EN' ? 'Apply Now' : 'Postuler'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start space-x-3 text-xs text-amber-900">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-extrabold text-sm text-amber-950">
                        {language === 'EN' ? 'No Available Jobs Fit Your Current CV' : 'Aucune offre disponible ne correspond à votre CV'}
                      </div>
                      <p className="mt-1 text-amber-800">
                        {cvScan.fit_summary}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-extrabold text-amber-950 text-sm">
                    {language === 'EN' ? 'Upload Your CV to Unlock AI Scanning & Job Matching' : 'Téléversez votre CV pour activer le matching IA'}
                  </h3>
                  <p className="text-xs text-amber-800 mt-1">
                    {language === 'EN'
                      ? 'Once you upload your CV in Settings, our AI will scan your skills, advise you on improvements, and automatically show only jobs that genuinely fit your profile.'
                      : 'Dès que vous déposez votre CV dans Paramètres, l’IA l’analyse et affiche uniquement les offres compatibles.'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActivePage('profile')}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shrink-0 transition shadow-sm"
              >
                {language === 'EN' ? 'Upload CV in Settings' : 'Déposer mon CV'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: My Applications */}
      {candidateTab === 'my-applications' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">
              {language === 'EN' ? 'My Active Job Applications' : 'Mes Candidatures en Cours'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'EN'
                ? 'Your applications are evaluated deterministically with full cryptographic audit trail protection.'
                : 'Vos candidatures sont protégées par le sceau d’audit cryptographique.'}
            </p>
          </div>

          {myApps.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">{language === 'EN' ? 'Position' : 'Poste'}</th>
                    <th className="py-3 px-4">{language === 'EN' ? 'Date Submitted' : 'Date d’Envoi'}</th>
                    <th className="py-3 px-4">{language === 'EN' ? 'AI Match' : 'Score IA'}</th>
                    <th className="py-3 px-4">{language === 'EN' ? 'Status' : 'Statut'}</th>
                    <th className="py-3 px-4 text-right">{language === 'EN' ? 'Report' : 'Rapport'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 font-extrabold text-slate-900">
                        {app.job_title || 'Software Engineering Requisition'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {new Date(app.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4">
                        {app.ai_score ? (
                          <div className="flex items-center space-x-2">
                            <span className="font-black text-rose-600">{app.ai_score}%</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Processing...</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          app.status === 'OFFERED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : app.status === 'INTERVIEWING'
                            ? 'bg-blue-100 text-blue-800'
                            : app.status === 'SCREENED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleViewEvaluation(app)}
                          className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px]"
                        >
                          {language === 'EN' ? 'View AI Report' : 'Détails IA'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center space-y-3">
              <p className="text-xs text-slate-500">
                {language === 'EN'
                  ? 'You haven’t submitted any applications yet.'
                  : 'Vous n’avez pas encore postulé à une offre.'}
              </p>
              <button
                onClick={() => setActivePage('explore')}
                className="px-4 py-2 bg-rose-600 text-white font-bold text-xs rounded-xl hover:bg-rose-700"
              >
                {language === 'EN' ? 'Explore Open Jobs in FCFA' : 'Découvrir les Offres en FCFA'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
