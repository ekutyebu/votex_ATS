'use client';

import React, { useState, useMemo } from 'react';
import {
  Building2,
  Briefcase,
  Users,
  Sparkles,
  Plus,
  Trash2,
  FileText,
  Download,
  Filter,
  BarChart3,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  ArrowRight,
  MessageSquare,
  Clock,
  Calendar,
  RotateCcw,
  X,
  RefreshCw
} from 'lucide-react';
import {
  JobRequisition,
  Application,
  User,
  getResumeDownloadUrl,
  generateJobWithAI,
  extendJobDuration
} from '../lib/api';
import AICandidateSearchPanel from './AICandidateSearchPanel';

interface EmployerHubProps {
  currentUser: User;
  jobs: JobRequisition[];
  applications: Application[];
  language: 'EN' | 'FR';
  formatFCFA: (amount?: number | null) => string;
  handleCreateJob: (jobData: Record<string, unknown>, publishImmediately: boolean) => Promise<void>;
  handlePublishJob: (jobId: string) => void;
  handleDeleteJob: (jobId: string) => void;
  handleStatusChange: (appId: string, status: string) => void;
  handleTriggerAI: (appId: string) => void;
  handleViewEvaluation: (app: Application) => void;
  evaluatingAppId: string | null;
  openChartModal: (chartType: string) => void;
  handleExtendJob?: (jobId: string, additionalDays: number) => void;
  onOpenDirectChatWithUser?: (user: { id: string; name: string; role: string }) => void;
  refreshAllData?: () => void;
}

export default function EmployerHub({
  currentUser,
  jobs,
  applications,
  language,
  formatFCFA,
  handleCreateJob,
  handlePublishJob,
  handleDeleteJob,
  handleStatusChange,
  handleTriggerAI,
  handleViewEvaluation,
  evaluatingAppId,
  openChartModal,
  handleExtendJob,
  onOpenDirectChatWithUser,
  refreshAllData
}: EmployerHubProps) {
  const [employerTab, setEmployerTab] = useState<'dashboard' | 'jobs' | 'pipeline' | 'post-job' | 'ai-search'>('dashboard');
  const [selectedJobFilter, setSelectedJobFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // New Job Form State
  const [jobTitle, setJobTitle] = useState('');
  const [jobDept, setJobDept] = useState('Engineering');
  const [jobLoc, setJobLoc] = useState('Douala, Cameroon / Remote');
  const [jobType, setJobType] = useState('Full-time');
  const [jobExp, setJobExp] = useState('Senior');
  const [salaryMin, setSalaryMin] = useState<number>(20000000);
  const [salaryMax, setSalaryMax] = useState<number>(35000000);
  const [jobDuration, setJobDuration] = useState<number>(30);
  const [jobDesc, setJobDesc] = useState('');
  const [jobReqs, setJobReqs] = useState('');
  const [isSubmittingJob, setIsSubmittingJob] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Extend Job Modal State
  const [showExtendModal, setShowExtendModal] = useState<{ id: string; title: string } | null>(null);
  const [extendDaysInput, setExtendDaysInput] = useState<number>(30);
  const [isExtending, setIsExtending] = useState(false);

  const handleExtendJobSubmit = async () => {
    if (!showExtendModal) return;
    setIsExtending(true);
    try {
      if (handleExtendJob) {
        handleExtendJob(showExtendModal.id, extendDaysInput);
      } else {
        await extendJobDuration(showExtendModal.id, extendDaysInput);
        refreshAllData?.();
      }
      setShowExtendModal(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to extend job';
      alert(msg);
    } finally {
      setIsExtending(false);
    }
  };

  const handleAutoGenerateJobAI = async () => {
    if (!jobTitle.trim()) {
      alert(language === 'EN' ? 'Please enter a Job Title first (e.g. Senior Cloud Engineer).' : 'Veuillez d’abord renseigner un intitulé de poste.');
      return;
    }
    setIsGeneratingAI(true);
    try {
      const data = await generateJobWithAI(jobTitle, jobDept, jobExp, jobLoc);
      if (data.description) setJobDesc(data.description);
      if (data.requirements) setJobReqs(data.requirements);
      if (data.salary_min) setSalaryMin(data.salary_min);
      if (data.salary_max) setSalaryMax(data.salary_max);
      if (data.rubric && Array.isArray(data.rubric.criteria) && data.rubric.criteria.length > 0) {
        setRubricCriteria(data.rubric.criteria.map((c: { name: string; weight: number; required: boolean }) => ({
          name: c.name,
          weight: Number(c.weight),
          required: Boolean(c.required)
        })));
      }
    } catch (err) {
      console.error('Failed to generate job with AI:', err);
      alert(language === 'EN' ? 'Failed to generate job with AI. Please ensure AI service is reachable.' : 'Échec de la génération IA.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Rubric Builder State
  const [rubricCriteria, setRubricCriteria] = useState([
    { name: 'Core Language / Framework Proficiency', weight: 0.40, required: true },
    { name: 'System Architecture & Concurrency', weight: 0.35, required: true },
    { name: 'Testing & Operational Reliability', weight: 0.25, required: false }
  ]);

  // Strict Tenant Isolation: Only jobs belonging to this employer's tenant
  const myJobs = useMemo(() => {
    if (currentUser.role === 'ADMIN') return jobs;
    return jobs.filter((j) => j.tenant_id === currentUser.tenant_id);
  }, [jobs, currentUser]);

  const myApplications = useMemo(() => {
    const myJobIds = new Set(myJobs.map((j) => j.id));
    return applications.filter((app) => {
      const isMyJob = currentUser.role === 'ADMIN' || myJobIds.has(app.job_id);
      const matchesJob = selectedJobFilter === 'all' || app.job_id === selectedJobFilter;
      const matchesStatus = selectedStatusFilter === 'all' || app.status === selectedStatusFilter;
      return isMyJob && matchesJob && matchesStatus;
    });
  }, [applications, myJobs, currentUser, selectedJobFilter, selectedStatusFilter]);

  const totalRubricWeight = rubricCriteria.reduce((sum, c) => sum + Number(c.weight), 0);

  const onFormSubmit = async (publishImmediately: boolean) => {
    if (!jobTitle.trim() || !jobDesc.trim()) {
      alert(language === 'EN' ? 'Please provide a job title and description.' : 'Veuillez renseigner le titre et la description.');
      return;
    }

    if (Math.abs(totalRubricWeight - 1.0) > 0.05) {
      alert(
        language === 'EN'
          ? `Rubric criteria weights must sum to exactly 1.00 (currently ${totalRubricWeight.toFixed(2)})`
          : `La somme des pondérations doit être égale à 1.00 (actuellement ${totalRubricWeight.toFixed(2)})`
      );
      return;
    }

    setIsSubmittingJob(true);
    try {
      await handleCreateJob(
        {
          title: jobTitle,
          department: jobDept,
          location: jobLoc,
          employment_type: jobType,
          experience_level: jobExp,
          salary_min: Number(salaryMin),
          salary_max: Number(salaryMax),
          currency: 'FCFA',
          duration_days: Number(jobDuration),
          description: jobDesc,
          requirements: jobReqs,
          rubric: {
            criteria: rubricCriteria,
            min_passing_score: 70.0
          }
        },
        publishImmediately
      );
      setEmployerTab('jobs');
      setJobTitle('');
      setJobDesc('');
      setJobReqs('');
    } finally {
      setIsSubmittingJob(false);
    }
  };

  return (
    <div className="space-y-6 py-2 animate-in fade-in duration-300">
      {/* Employer Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold mb-2">
            <Building2 className="w-4 h-4 text-rose-600" />
            <span>{language === 'EN' ? 'Employer Hub • TechNova Workspace' : 'Espace Recruteur • TechNova'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {language === 'EN' ? 'Talent Acquisition & Rubric Command' : 'Gestion des Recrutements & Rubriques IA'}
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-xl">
            {language === 'EN'
              ? 'Post requisitions with custom AI rubrics in FCFA, evaluate candidate capability without bias, and manage your hiring funnel.'
              : 'Publiez vos offres en FCFA, configurez vos rubriques d’évaluation IA et suivez l’entonnoir de vos candidatures.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => openChartModal('employer_pipeline_funnel')}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition flex items-center space-x-1.5"
          >
            <BarChart3 className="w-4 h-4 text-rose-600" />
            <span>{language === 'EN' ? 'Funnel Analytics' : 'Graphique Entonnoir'}</span>
          </button>
          <button
            onClick={() => setEmployerTab('post-job')}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 transition flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'EN' ? 'Post New Requisition' : 'Publier une Offre'}</span>
          </button>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-4 sm:gap-6 text-sm font-semibold">
        {[
          { id: 'dashboard', labelEn: 'Pipeline Dashboard', labelFr: 'Tableau de Bord' },
          { id: 'pipeline', labelEn: `Candidate Funnel (${myApplications.length})`, labelFr: `Entonnoir Candidats (${myApplications.length})` },
          { id: 'ai-search', labelEn: '✨ AI Candidate Search', labelFr: '✨ Recherche Candidats IA' },
          { id: 'jobs', labelEn: `My Requisitions (${myJobs.length})`, labelFr: `Mes Offres (${myJobs.length})` },
          { id: 'post-job', labelEn: 'Post Requisition (AI Rubric)', labelFr: 'Créer une Offre (Rubrique IA)' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setEmployerTab(tab.id as unknown as typeof employerTab)}
            className={`pb-3 whitespace-nowrap transition-all border-b-2 ${
              employerTab === tab.id
                ? 'border-rose-600 text-rose-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {language === 'EN' ? tab.labelEn : tab.labelFr}
          </button>
        ))}
      </div>

      {/* AI Candidate Search Tab */}
      {employerTab === 'ai-search' && (
        <AICandidateSearchPanel
          language={language}
          onOpenDirectChatWithUser={onOpenDirectChatWithUser}
        />
      )}

      {/* 1. Dashboard View */}
      {employerTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-400 font-medium">{language === 'EN' ? 'My Active Jobs' : 'Offres Actives'}</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{myJobs.filter((j) => j.status === 'OPEN').length}</div>
              <div className="text-[11px] text-rose-600 mt-0.5 font-bold">Indexé en FCFA</div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-400 font-medium">{language === 'EN' ? 'Total Applicants' : 'Candidats Reçus'}</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{myApplications.length}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{language === 'EN' ? 'In Active Pipeline' : 'En Entonnoir'}</div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-400 font-medium">{language === 'EN' ? 'In Interviews' : 'En Entretien'}</div>
              <div className="text-2xl font-black text-rose-600 mt-1">
                {myApplications.filter((a) => a.status === 'INTERVIEWING').length}
              </div>
              <div className="text-[11px] text-emerald-600 mt-0.5 font-semibold">Active Scheduling</div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-400 font-medium">{language === 'EN' ? 'Avg AI Fit' : 'Score Moyen IA'}</div>
              <div className="text-2xl font-black text-slate-900 mt-1">88.5%</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Top-quartile talent</div>
            </div>
          </div>

          {/* Pipeline Funnel Visual */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base">
                {language === 'EN' ? 'Stage Conversion & Screening Velocity' : 'Progression des Candidats par Étape'}
              </h3>
              <button
                onClick={() => openChartModal('employer_pipeline_funnel')}
                className="text-xs font-bold text-rose-600 hover:underline"
              >
                {language === 'EN' ? 'Open Detailed Chart' : 'Ouvrir Graphique Détaillé'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 text-center">
              {[
                { stage: 'Submitted', count: myApplications.length, color: 'bg-slate-100 text-slate-800' },
                { stage: 'AI Screened', count: myApplications.filter((a) => a.ai_score).length, color: 'bg-rose-50 text-rose-700' },
                { stage: 'Shortlisted', count: myApplications.filter((a) => (a.ai_score || 0) >= 80).length, color: 'bg-rose-100 text-rose-800' },
                { stage: 'Interviewing', count: myApplications.filter((a) => a.status === 'INTERVIEWING').length, color: 'bg-blue-50 text-blue-700' },
                { stage: 'Offered', count: myApplications.filter((a) => a.status === 'OFFERED').length, color: 'bg-emerald-50 text-emerald-700' }
              ].map((s) => (
                <div key={s.stage} className={`p-4 rounded-2xl border border-slate-200 ${s.color}`}>
                  <div className="text-2xl font-black">{s.count}</div>
                  <div className="text-xs font-bold mt-1 uppercase tracking-wider">{s.stage}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Pipeline View */}
      {employerTab === 'pipeline' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">
                {language === 'EN' ? 'Applicant Pipeline & AI Ranking' : 'Entonnoir des Candidatures & Classement IA'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'EN'
                  ? 'Candidates evaluated deterministically against your weighted criteria.'
                  : 'Candidats évalués de manière déterministe selon vos critères.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedJobFilter}
                onChange={(e) => setSelectedJobFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
              >
                <option value="all">{language === 'EN' ? 'All My Jobs' : 'Tous mes Postes'}</option>
                {myJobs.map((j) => (
                  <option key={j.id} value={j.id}>{j.title}</option>
                ))}
              </select>

              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
              >
                <option value="all">{language === 'EN' ? 'All Statuses' : 'Tous Statuts'}</option>
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="SCREENED">SCREENED</option>
                <option value="INTERVIEWING">INTERVIEWING</option>
                <option value="OFFERED">OFFERED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">{language === 'EN' ? 'Candidate' : 'Candidat'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Position' : 'Poste'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'AI Match' : 'Score IA'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Hiring Stage' : 'Étape'}</th>
                  <th className="py-3 px-4 text-right">{language === 'EN' ? 'Actions' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-slate-900">{app.candidate_name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{app.candidate_email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {app.job_title || 'Requisition'}
                    </td>
                    <td className="py-3.5 px-4">
                      {app.ai_score ? (
                        <div className="flex items-center space-x-2">
                          <span className="font-black text-rose-600 text-sm">{app.ai_score}%</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            app.ai_score >= 85
                              ? 'bg-rose-100 text-rose-700'
                              : app.ai_score >= 70
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {app.ai_score >= 85 ? 'STRONG FIT' : app.ai_score >= 70 ? 'PASS' : 'REVIEW'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Not evaluated</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      >
                        <option value="SUBMITTED">SUBMITTED</option>
                        <option value="SCREENED">SCREENED</option>
                        <option value="INTERVIEWING">INTERVIEWING</option>
                        <option value="OFFERED">OFFERED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>

                      {/* AI Autonomous Stage Transitions & Recommended Actions */}
                      {app.ai_score && app.ai_score >= 85 && (app.status === 'SUBMITTED' || app.status === 'SCREENED') && (
                        <div className="mt-1">
                          <button
                            onClick={() => handleStatusChange(app.id, 'INTERVIEWING')}
                            className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold shadow-2xs transition"
                            title="1-Click AI Recommendation: Advance top candidate directly to Interview"
                          >
                            <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                            <span>AI: Fast-Track to Interview</span>
                            <ArrowRight className="w-2.5 h-2.5 text-emerald-600" />
                          </button>
                        </div>
                      )}

                      {app.ai_score && app.ai_score >= 70 && app.ai_score < 85 && app.status === 'SUBMITTED' && (
                        <div className="mt-1">
                          <button
                            onClick={() => handleStatusChange(app.id, 'SCREENED')}
                            className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-300 text-[10px] font-bold shadow-2xs transition"
                            title="1-Click AI Recommendation: Advance to Screened"
                          >
                            <Sparkles className="w-2.5 h-2.5 text-blue-600" />
                            <span>AI: Pass Screen</span>
                            <ArrowRight className="w-2.5 h-2.5 text-blue-600" />
                          </button>
                        </div>
                      )}

                      {app.ai_score && app.ai_score < 70 && app.status === 'SUBMITTED' && (
                        <div className="mt-1">
                          <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-semibold">
                            <span>AI: Review Rubric Gaps</span>
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => onOpenDirectChatWithUser?.({
                          id: app.candidate_id || app.id,
                          name: app.candidate_name,
                          role: 'CANDIDATE'
                        })}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg text-[10px] inline-flex items-center space-x-1 border border-rose-200"
                        title={language === 'EN' ? 'Direct Chat with Candidate' : 'Chatter avec le candidat'}
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>{language === 'EN' ? 'Chat' : 'Message'}</span>
                      </button>
                      <a
                        href={getResumeDownloadUrl(app.resume_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-semibold inline-flex items-center space-x-1"
                      >
                        <Download className="w-3 h-3" />
                        <span>CV</span>
                      </a>
                      <button
                        onClick={() => handleViewEvaluation(app)}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px]"
                      >
                        {language === 'EN' ? 'AI Report' : 'Rapport IA'}
                      </button>
                      <button
                        disabled={evaluatingAppId === app.id}
                        onClick={() => handleTriggerAI(app.id)}
                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[10px]"
                      >
                        {evaluatingAppId === app.id ? 'Running...' : 'Run AI'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. My Jobs */}
      {employerTab === 'jobs' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-lg">
              {language === 'EN' ? 'Active Company Requisitions' : 'Offres Publiées par TechNova'}
            </h3>
            <button
              onClick={() => setEmployerTab('post-job')}
              className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'EN' ? 'Post Requisition' : 'Publier une Offre'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {myJobs.map((job) => (
              <div key={job.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50 space-y-3 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-extrabold text-slate-900 text-base">{job.title}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      job.status === 'OPEN' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {job.department} • {job.location}
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-sm font-black text-rose-600">
                      {formatFCFA(job.salary_min)} - {formatFCFA(job.salary_max)}
                    </span>
                    {job.expires_at ? (
                      (() => {
                        const isExpired = new Date(job.expires_at).getTime() <= Date.now() || job.status === 'DRAFT';
                        const daysLeft = Math.max(0, Math.ceil((new Date(job.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
                        return isExpired ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>{language === 'EN' ? 'Expired (Draft)' : 'Expiré (Brouillon)'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                            <Calendar className="w-3 h-3 text-emerald-600" />
                            <span>{daysLeft}d left ({job.duration_days || 30}d)</span>
                          </span>
                        );
                      })()
                    ) : (
                      <span className="text-slate-400 text-[11px] font-medium">{job.duration_days ? `${job.duration_days}d` : '30d'}</span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setSelectedJobFilter(job.id);
                      setEmployerTab('pipeline');
                    }}
                    className="text-xs font-bold text-rose-600 hover:underline flex items-center space-x-1"
                  >
                    <span>{language === 'EN' ? 'View Applicants' : 'Voir Candidatures'}</span>
                  </button>

                  <div className="flex items-center space-x-2">
                    {(job.status === 'DRAFT' || (job.expires_at && new Date(job.expires_at).getTime() <= Date.now())) && (
                      <button
                        onClick={() => setShowExtendModal({ id: job.id, title: job.title })}
                        className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg inline-flex items-center space-x-1 shadow-xs"
                        title={language === 'EN' ? 'Extend vacancy duration and re-publish' : 'Prolonger la durée'}
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{language === 'EN' ? 'Extend Days' : 'Prolonger'}</span>
                      </button>
                    )}
                    {job.status !== 'OPEN' && !(job.expires_at && new Date(job.expires_at).getTime() <= Date.now()) && (
                      <button
                        onClick={() => handlePublishJob(job.id)}
                        className="px-3 py-1 bg-emerald-600 text-white font-bold text-xs rounded-lg hover:bg-emerald-700"
                      >
                        {language === 'EN' ? 'Publish' : 'Publier'}
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteJob(job.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                      title="Delete Requisition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Post Requisition Form with AI Rubric Builder */}
      {employerTab === 'post-job' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 max-w-3xl mx-auto">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-extrabold text-slate-900 text-xl">
              {language === 'EN' ? 'Create New Job Requisition (FCFA)' : 'Créer une Nouvelle Offre d’Emploi (FCFA)'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {language === 'EN'
                ? 'Configure explicit rubric criteria. Our AI engine uses these weights to score incoming resumes deterministically.'
                : 'Configurez les critères de la rubrique d’évaluation. L’IA utilisera ces coefficients pour noter les candidats.'}
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  {language === 'EN' ? 'Job Title *' : 'Intitulé du Poste *'}
                </label>
                <button
                  type="button"
                  onClick={handleAutoGenerateJobAI}
                  disabled={isGeneratingAI || !jobTitle.trim()}
                  className="inline-flex items-center space-x-1.5 px-3 py-1 bg-gradient-to-r from-rose-600 via-rose-500 to-rose-700 hover:from-rose-500 hover:to-rose-600 disabled:opacity-50 text-white rounded-lg text-xs font-black shadow-sm transition hover:scale-105"
                  title="Auto-fill description, requirements, FCFA salaries, and rubric using Google Gemini"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAI ? 'animate-spin' : ''}`} />
                  <span>
                    {isGeneratingAI
                      ? (language === 'EN' ? 'Gemini Generating...' : 'Génération IA...')
                      : (language === 'EN' ? '✨ Auto-Generate with AI' : '✨ Auto-Générer avec l’IA')}
                  </span>
                </button>
              </div>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Senior Backend Engineer (FastAPI & Cloud)"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Department' : 'Département'}
                </label>
                <select
                  value={jobDept}
                  onChange={(e) => setJobDept(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Architecture">Architecture</option>
                  <option value="DevOps & Cloud">DevOps & Cloud</option>
                  <option value="Product">Product</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Location' : 'Lieu'}
                </label>
                <input
                  type="text"
                  value={jobLoc}
                  onChange={(e) => setJobLoc(e.target.value)}
                  placeholder="Douala, Cameroon / Remote"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Experience Level' : 'Niveau d’Expérience'}
                </label>
                <select
                  value={jobExp}
                  onChange={(e) => setJobExp(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                >
                  <option value="Junior">Junior</option>
                  <option value="Mid">Mid-Level</option>
                  <option value="Senior">Senior</option>
                  <option value="Lead">Lead / Architect</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Active Duration *' : 'Durée de Validité *'}
                </label>
                <select
                  value={jobDuration}
                  onChange={(e) => setJobDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value={7}>7 Days (1 Week)</option>
                  <option value={14}>14 Days (2 Weeks)</option>
                  <option value={30}>30 Days (1 Month)</option>
                  <option value={60}>60 Days (2 Months)</option>
                  <option value={90}>90 Days (3 Months)</option>
                </select>
              </div>
            </div>

            {/* FCFA Salary Range */}
            <div className="p-4 bg-rose-50/60 rounded-2xl border border-rose-100 space-y-3">
              <div className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                {language === 'EN' ? 'Compensation Band in FCFA' : 'Grille Salariale en FCFA'}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {language === 'EN' ? 'Minimum Salary (FCFA/yr)' : 'Salaire Min (FCFA/an)'}
                  </label>
                  <input
                    type="number"
                    step={1000000}
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {language === 'EN' ? 'Maximum Salary (FCFA/yr)' : 'Salaire Max (FCFA/an)'}
                  </label>
                  <input
                    type="number"
                    step={1000000}
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold font-mono focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'EN' ? 'Job Description *' : 'Description du Poste *'}
              </label>
              <textarea
                rows={4}
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                placeholder="Key responsibilities and engineering expectations..."
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none"
              />
            </div>

            {/* AI Rubric Builder */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center space-x-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{language === 'EN' ? 'AI Evaluation Rubric Builder' : 'Constructeur de Rubrique IA'}</span>
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {language === 'EN'
                      ? 'The AI engine evaluates candidate resumes against these weighted factors. Total must sum to 1.00.'
                      : 'L’IA évalue les CV selon ces critères pondérés. La somme doit être égale à 1,00.'}
                  </p>
                </div>
                <div className={`text-xs font-black px-2.5 py-1 rounded-full ${
                  Math.abs(totalRubricWeight - 1.0) < 0.01 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  Sum: {totalRubricWeight.toFixed(2)} / 1.00
                </div>
              </div>

              <div className="space-y-2">
                {rubricCriteria.map((crit, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <input
                      type="text"
                      value={crit.name}
                      onChange={(e) => {
                        const updated = [...rubricCriteria];
                        updated[idx].name = e.target.value;
                        setRubricCriteria(updated);
                      }}
                      className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg bg-white font-medium"
                    />
                    <div className="flex items-center space-x-1">
                      <span className="text-slate-500 font-bold">Weight:</span>
                      <input
                        type="number"
                        step={0.05}
                        min={0.05}
                        max={1.0}
                        value={crit.weight}
                        onChange={(e) => {
                          const updated = [...rubricCriteria];
                          updated[idx].weight = Number(e.target.value);
                          setRubricCriteria(updated);
                        }}
                        className="w-20 px-2 py-1.5 border border-slate-200 rounded-lg bg-white font-bold text-center"
                      />
                    </div>
                    {rubricCriteria.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setRubricCriteria(rubricCriteria.filter((_, i) => i !== idx))}
                        className="p-1.5 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setRubricCriteria([...rubricCriteria, { name: 'Additional Technical Criterion', weight: 0.1, required: false }])}
                className="text-xs font-bold text-rose-600 hover:underline flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'EN' ? 'Add Evaluation Criterion' : 'Ajouter un Critère'}</span>
              </button>
            </div>

            {/* Submission Buttons */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
              <button
                type="button"
                disabled={isSubmittingJob}
                onClick={() => onFormSubmit(false)}
                className="px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl"
              >
                {language === 'EN' ? 'Save as Draft' : 'Enregistrer Brouillon'}
              </button>
              <button
                type="button"
                disabled={isSubmittingJob}
                onClick={() => onFormSubmit(true)}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 transition flex items-center space-x-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isSubmittingJob ? 'Publishing...' : language === 'EN' ? 'Publish Requisition' : 'Publier Immédiatement'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- MODAL: EXTEND REQUISITION DURATION ----------------- */}
      {showExtendModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl relative space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowExtendModal(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {language === 'EN' ? 'Extend Requisition Duration' : 'Prolonger la Durée de l’Offre'}
                </h3>
                <p className="text-xs text-slate-500 truncate max-w-xs font-semibold text-rose-600">
                  {showExtendModal.title}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {language === 'EN'
                ? 'Select how many additional days to keep this vacancy active. It will immediately reactivate to OPEN status and become visible to candidates.'
                : 'Sélectionnez le nombre de jours supplémentaires pour maintenir cette offre active. Elle redeviendra immédiatement EN LIGNE.'}
            </p>

            <div className="grid grid-cols-3 gap-2 pt-1">
              {[14, 30, 60].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setExtendDaysInput(days)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex flex-col items-center ${
                    extendDaysInput === days
                      ? 'bg-rose-600 text-white border-rose-600 shadow-md'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-sm font-black">+{days}</span>
                  <span className="text-[10px] font-normal opacity-90">{days === 14 ? '2 wks' : days === 30 ? '1 mo' : '2 mos'}</span>
                </button>
              ))}
            </div>

            <div className="pt-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {language === 'EN' ? 'Or Custom Days to Add:' : 'Ou nombre de jours personnalisé :'}
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={extendDaysInput}
                onChange={(e) => setExtendDaysInput(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowExtendModal(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl"
              >
                {language === 'EN' ? 'Cancel' : 'Annuler'}
              </button>
              <button
                type="button"
                disabled={isExtending}
                onClick={handleExtendJobSubmit}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 flex items-center space-x-1.5"
              >
                {isExtending ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{language === 'EN' ? 'Extending...' : 'Prolongation...'}</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{language === 'EN' ? `Add +${extendDaysInput} Days & Republish` : `Ajouter +${extendDaysInput} Jours`}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
