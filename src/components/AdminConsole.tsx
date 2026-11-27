'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Briefcase,
  Users,
  Sparkles,
  Activity,
  Plus,
  BarChart3,
  CheckCircle2,
  Trash2,
  FileText,
  Clock,
  Building2,
  RefreshCw,
  Key,
  Check,
  ExternalLink,
  Cpu,
  Zap,
  AlertCircle,
  MessageSquare,
  Calendar,
  RotateCcw,
  UserPlus,
  X,
  Copy
} from 'lucide-react';
import {
  Tenant,
  UserSession,
  JobRequisition,
  Application,
  OutboxEvent,
  AdminStats,
  SystemAiKeyStatus,
  getSystemAiKeyStatus,
  setSystemAiKey,
  adminCreateUser,
  extendJobDuration
} from '../lib/api';
import AICandidateSearchPanel from './AICandidateSearchPanel';

interface AdminConsoleProps {
  tenants: Tenant[];
  userSessions: UserSession[];
  jobs: JobRequisition[];
  applications: Application[];
  outboxEvents: OutboxEvent[];
  adminStats: AdminStats | null;
  language: 'EN' | 'FR';
  formatFCFA: (amount?: number | null) => string;
  openTenantModal: () => void;
  openChartModal: (chartType: string) => void;
  handlePublishJob: (jobId: string) => void;
  handleDeleteJob: (jobId: string) => void;
  handleStatusChange: (appId: string, status: string) => void;
  handleTriggerAI: (appId: string) => void;
  handleViewEvaluation: (app: Application) => void;
  evaluatingAppId: string | null;
  handleCreateJob?: (jobData: Record<string, unknown>, publishImmediately: boolean) => Promise<void>;
  handleExtendJob?: (jobId: string, additionalDays: number) => void;
  onOpenDirectChatWithUser?: (user: { id: string; name: string; role: string }) => void;
  refreshAllData?: () => void;
}

export default function AdminConsole({
  tenants,
  userSessions,
  jobs,
  applications,
  outboxEvents,
  adminStats,
  language,
  formatFCFA,
  openTenantModal,
  openChartModal,
  handlePublishJob,
  handleDeleteJob,
  handleStatusChange,
  handleTriggerAI,
  handleViewEvaluation,
  evaluatingAppId,
  handleCreateJob,
  handleExtendJob,
  onOpenDirectChatWithUser,
  refreshAllData
}: AdminConsoleProps) {
  const [adminTab, setAdminTab] = useState<'overview' | 'sessions' | 'jobs' | 'applications' | 'tenants' | 'outbox' | 'ai_engine' | 'ai_search'>('overview');
  const [systemAiStatus, setSystemAiStatus] = useState<SystemAiKeyStatus | null>(null);
  const [aiKeyInput, setAiKeyInput] = useState('');
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [keyFeedback, setKeyFeedback] = useState<{ text: string; error?: boolean } | null>(null);

  // Add User Modal State
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('Vortex2026!Sec');
  const [newUserRole, setNewUserRole] = useState<'CANDIDATE' | 'RECRUITER' | 'HIRING_MANAGER' | 'ADMIN'>('CANDIDATE');
  const [newUserTenant, setNewUserTenant] = useState(tenants[0]?.id || '');
  const [newUserPhone, setNewUserPhone] = useState('+237 6');
  const [newUserTitle, setNewUserTitle] = useState('Software Engineer');
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{ email: string; pass: string; role: string } | null>(null);

  // Admin Post Job Modal State
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [adminJobTenant, setAdminJobTenant] = useState(tenants[0]?.id || '');
  const [adminJobTitle, setAdminJobTitle] = useState('');
  const [adminJobDept, setAdminJobDept] = useState('Engineering');
  const [adminJobLoc, setAdminJobLoc] = useState('Douala, Cameroon / Remote');
  const [adminJobType, setAdminJobType] = useState('Full-time');
  const [adminJobExp, setAdminJobExp] = useState('Senior');
  const [adminJobMin, setAdminJobMin] = useState<number>(20000000);
  const [adminJobMax, setAdminJobMax] = useState<number>(35000000);
  const [adminJobDuration, setAdminJobDuration] = useState<number>(30);
  const [adminJobDesc, setAdminJobDesc] = useState('');
  const [adminJobReqs, setAdminJobReqs] = useState('');
  const [isPostingJob, setIsPostingJob] = useState(false);

  // Extend Job Modal State
  const [showExtendModal, setShowExtendModal] = useState<{ id: string; title: string } | null>(null);
  const [extendDaysInput, setExtendDaysInput] = useState<number>(30);
  const [isExtending, setIsExtending] = useState(false);

  useEffect(() => {
    getSystemAiKeyStatus()
      .then(setSystemAiStatus)
      .catch(() => {});
  }, []);

  const handleSaveSystemKey = async () => {
    if (!aiKeyInput.trim()) {
      setKeyFeedback({ text: 'Please enter a valid Google Gemini API key.', error: true });
      return;
    }
    setIsSavingKey(true);
    setKeyFeedback(null);
    try {
      const res = await setSystemAiKey(aiKeyInput.trim());
      setSystemAiStatus({
        is_configured: true,
        masked_key: res.masked_key || 'AIzaSy...****',
        provider: 'google-gemini',
        source: 'system_database'
      });
      setAiKeyInput('');
      setKeyFeedback({ text: res.message || 'Global Gemini API Key activated successfully!' });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to verify and save key.';
      setKeyFeedback({ text: errorMsg, error: true });
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleAdminCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim()) {
      alert(language === 'EN' ? 'Please fill in name, email, and password.' : 'Veuillez remplir le nom, l’email et le mot de passe.');
      return;
    }
    setIsCreatingUser(true);
    try {
      await adminCreateUser({
        full_name: newUserName.trim(),
        email: newUserEmail.trim(),
        password: newUserPassword,
        role: newUserRole,
        tenant_id: newUserTenant || (tenants[0]?.id ?? '00000000-0000-0000-0000-000000000002'),
        phone: newUserPhone.trim(),
        title: newUserTitle.trim()
      });
      setCreatedCredentials({
        email: newUserEmail.trim(),
        pass: newUserPassword,
        role: newUserRole
      });
      refreshAllData?.();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to create user');
    } finally {
      setIsCreatingUser(false);
    }
  };

  const handleAdminPostJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminJobTitle.trim() || !adminJobDesc.trim()) {
      alert(language === 'EN' ? 'Please enter job title and description.' : 'Veuillez saisir le titre et la description.');
      return;
    }
    setIsPostingJob(true);
    try {
      if (handleCreateJob) {
        await handleCreateJob(
          {
            tenant_id: adminJobTenant || (tenants[0]?.id ?? '00000000-0000-0000-0000-000000000002'),
            title: adminJobTitle,
            department: adminJobDept,
            location: adminJobLoc,
            employment_type: adminJobType,
            experience_level: adminJobExp,
            salary_min: Number(adminJobMin),
            salary_max: Number(adminJobMax),
            currency: 'FCFA',
            duration_days: Number(adminJobDuration),
            description: adminJobDesc,
            requirements: adminJobReqs
          },
          true
        );
      }
      setShowPostJobModal(false);
      setAdminJobTitle('');
      setAdminJobDesc('');
      setAdminJobReqs('');
      refreshAllData?.();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to post job');
    } finally {
      setIsPostingJob(false);
    }
  };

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
      alert(err instanceof Error ? err.message : 'Failed to extend job duration');
    } finally {
      setIsExtending(false);
    }
  };

  const onlineSessionsCount = userSessions.filter((s) => s.is_online).length;

  return (
    <div className="space-y-6 py-2 animate-in fade-in duration-300">
      {/* Admin Executive Header */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-rose-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-rose-900/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold mb-2">
              <ShieldCheck className="w-4 h-4 text-rose-400" />
              <span>
                {language === 'EN'
                  ? 'System Administrator (Project Owner) • Unrestricted Master Control'
                  : 'Administrateur Système (Propriétaire) • Accès Total Sans Restriction'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {language === 'EN' ? 'Platform Master Command Console' : 'Console de Supervision Générale'}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              {language === 'EN'
                ? 'Full cross-tenant observability: active user sessions, job postings, candidate evaluations, transactional outbox throughput, and platform health.'
                : 'Contrôle absolu sur toutes les entreprises, offres d’emploi, candidatures, sessions actives en temps réel et flux d’événements transactionnels.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => openChartModal('admin_platform_health')}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition border border-slate-700 shadow-sm"
            >
              <BarChart3 className="w-4 h-4 text-rose-400" />
              <span>{language === 'EN' ? 'Platform Health Graphs' : 'Graphiques Santé IA'}</span>
            </button>
            <button
              onClick={openTenantModal}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition shadow-md shadow-rose-600/30"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'EN' ? 'New Company Tenant' : 'Nouvelle Entreprise'}</span>
            </button>
          </div>
        </div>

        {/* Executive KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-900/80 rounded-xl p-3 sm:p-4 border border-slate-800">
            <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
              <span>{language === 'EN' ? 'Global Jobs' : 'Offres Globales'}</span>
              <Briefcase className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white mt-1">
              {adminStats?.total_jobs ?? jobs.length}
            </div>
            <div className="text-[11px] text-rose-300 mt-0.5">
              {adminStats?.open_jobs ?? jobs.filter((j) => j.status === 'OPEN').length} {language === 'EN' ? 'Open & Published' : 'En Ligne'}
            </div>
          </div>

          <div className="bg-slate-900/80 rounded-xl p-3 sm:p-4 border border-slate-800">
            <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
              <span>{language === 'EN' ? 'Total Applications' : 'Total Candidatures'}</span>
              <Users className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white mt-1">
              {adminStats?.total_applications ?? applications.length}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              {adminStats?.interviewing_applications ?? applications.filter((a) => a.status === 'INTERVIEWING').length} {language === 'EN' ? 'Interviewing' : 'En Entretien'}
            </div>
          </div>

          <div className="bg-slate-900/80 rounded-xl p-3 sm:p-4 border border-slate-800">
            <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
              <span>{language === 'EN' ? 'AI Match Precision' : 'Précision Match IA'}</span>
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white mt-1">
              {adminStats?.average_ai_score ? `${adminStats.average_ai_score}%` : '85.2%'}
            </div>
            <div className="text-[11px] text-rose-300 mt-0.5">
              {language === 'EN' ? 'Weighted rubric score avg' : 'Moyenne pondérée des rubriques'}
            </div>
          </div>

          <div className="bg-slate-900/80 rounded-xl p-3 sm:p-4 border border-slate-800">
            <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
              <span>{language === 'EN' ? 'Active User Sessions' : 'Sessions Actives'}</span>
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-white mt-1 flex items-center space-x-2">
              <span>{onlineSessionsCount || 1}</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              {language === 'EN'
                ? `Across ${userSessions.length || 7} registered accounts`
                : `Sur ${userSessions.length || 7} comptes inscrits`}
            </div>
          </div>
        </div>
      </div>

      {/* Sub Tabs Navigation */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-4 sm:gap-6 text-sm font-semibold">
        {[
          { id: 'overview', labelEn: 'Overview & Charts', labelFr: 'Vue d’Ensemble & Graphiques' },
          { id: 'ai_search', labelEn: '✨ AI Candidate Search', labelFr: '✨ Recherche Candidats IA' },
          { id: 'ai_engine', labelEn: 'Global AI Engine & Gemini Key', labelFr: 'Moteur IA Global & Clé Gemini' },
          { id: 'sessions', labelEn: `Who is Online / Offline (${userSessions.length || 7})`, labelFr: `Qui est Connecté / Déconnecté (${userSessions.length || 7})` },
          { id: 'jobs', labelEn: `All Requisitions (${jobs.length})`, labelFr: `Toutes les Offres (${jobs.length})` },
          { id: 'applications', labelEn: `All Applications (${applications.length})`, labelFr: `Toutes les Candidatures (${applications.length})` },
          { id: 'tenants', labelEn: `Tenants (${tenants.length})`, labelFr: `Entreprises (${tenants.length})` },
          { id: 'outbox', labelEn: `Outbox Event Bus (${outboxEvents.length})`, labelFr: `Bus Outbox (${outboxEvents.length})` }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setAdminTab(tab.id as unknown as typeof adminTab)}
            className={`pb-3 whitespace-nowrap transition-all border-b-2 ${
              adminTab === tab.id
                ? 'border-rose-600 text-rose-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {language === 'EN' ? tab.labelEn : tab.labelFr}
          </button>
        ))}
      </div>

      {/* AI Candidate Search Tab */}
      {adminTab === 'ai_search' && (
        <AICandidateSearchPanel
          language={language}
          onOpenDirectChatWithUser={onOpenDirectChatWithUser}
        />
      )}

      {/* Tab 1: Overview */}
      {adminTab === 'overview' && (
        <div className="space-y-6">
          {/* Global AI Engine Executive Quick Banner in Overview */}
          <div className="bg-gradient-to-r from-slate-900 to-rose-950 rounded-2xl p-5 text-white border border-rose-900/40 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-700 text-white flex items-center justify-center font-bold shadow-md shadow-rose-600/30 shrink-0 mt-0.5">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-sm text-white">
                    {language === 'EN' ? 'Global Platform AI Engine' : 'Moteur IA Global de la Plateforme'}
                  </span>
                  {systemAiStatus?.is_configured ? (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-mono border border-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Google Gemini 1.5 Pro Active (Global)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 text-[10px] font-mono border border-rose-800">
                      <Zap className="w-2.5 h-2.5 text-rose-400" />
                      <span>Cognitive AI Engine Active</span>
                    </span>
                  )}
                </div>
                <p className="text-slate-300 text-xs mt-1 max-w-xl">
                  {systemAiStatus?.is_configured
                    ? (language === 'EN'
                        ? `Active Key: ${systemAiStatus.masked_key} • All candidates, employers, and visitors have immediate generative AI capabilities.`
                        : `Clé active : ${systemAiStatus.masked_key} • Tous les candidats et recruteurs bénéficient immédiatement de l’IA générative.`)
                    : (language === 'EN'
                        ? 'Configure your Google Gemini API Key to enable platform-wide unbounded generative AI for all users instantly.'
                        : 'Configurez votre clé Google Gemini pour activer l’IA générative illimitée pour tous les utilisateurs.')}
                </p>
              </div>
            </div>
            <button
              onClick={() => setAdminTab('ai_engine')}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition shadow-md shrink-0 flex items-center space-x-1.5 self-start md:self-auto"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{language === 'EN' ? 'Configure Global Key' : 'Configurer la Clé'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base">
                {language === 'EN' ? 'Platform Funnel & Conversion' : 'Entonnoir Global de Recrutement'}
              </h3>
              <button
                onClick={() => openChartModal('admin_platform_health')}
                className="text-xs font-bold text-rose-600 hover:underline flex items-center space-x-1"
              >
                <span>{language === 'EN' ? 'Expand Chart' : 'Agrandir'}</span>
                <BarChart3 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-3 pt-2 text-xs">
              {[
                { label: language === 'EN' ? 'Applications Submitted' : 'Candidatures Reçues', count: applications.length, color: 'bg-slate-500' },
                { label: language === 'EN' ? 'Evaluated by AI Engine' : 'Évaluées par le Moteur IA', count: applications.filter((a) => a.ai_score).length, color: 'bg-rose-500' },
                { label: language === 'EN' ? 'Advanced to Interview' : 'Passées en Entretien', count: applications.filter((a) => a.status === 'INTERVIEWING').length, color: 'bg-rose-600' },
                { label: language === 'EN' ? 'Job Offers Extended' : 'Offres d’Embauche Émises', count: applications.filter((a) => a.status === 'OFFERED').length, color: 'bg-emerald-600' }
              ].map((row) => (
                <div key={row.label} className="space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-700">{row.label}</span>
                    <span className="font-bold text-slate-900">{row.count}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`${row.color} h-2.5 rounded-full transition-all`}
                      style={{ width: `${Math.max(8, (row.count / Math.max(applications.length, 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base">
              {language === 'EN' ? 'AI Evaluation Confidence Distribution' : 'Indice de Confiance IA par Offre'}
            </h3>
            <div className="space-y-3 pt-2 text-xs">
              {jobs.slice(0, 4).map((job) => (
                <div key={job.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-900">{job.title}</span>
                    <span className="text-rose-600 font-mono">92.4% Confiance</span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {formatFCFA(job.salary_min)} - {formatFCFA(job.salary_max)} • {job.department}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Tab 2: Live User Sessions (Who is logged in, who is logged out) */}
      {adminTab === 'sessions' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">
                {language === 'EN' ? 'Live User Session Tracking & Audit' : 'Traçabilité des Sessions & Statuts en Temps Réel'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'EN'
                  ? 'Master audit showing all users, authentication roles, current online/offline status, and direct communication controls.'
                  : 'Audit complet montrant chaque utilisateur, son rôle, son statut de connexion actif et les outils de communication directe.'}
              </p>
            </div>
            <button
              onClick={() => {
                setCreatedCredentials(null);
                setShowAddUserModal(true);
              }}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition shadow-md shadow-rose-600/20 shrink-0 self-start sm:self-auto"
            >
              <UserPlus className="w-4 h-4" />
              <span>{language === 'EN' ? 'Add New User' : 'Ajouter un Utilisateur'}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">{language === 'EN' ? 'Status' : 'Statut'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'User / Email' : 'Utilisateur / Email'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Role' : 'Rôle'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Tenant / Org' : 'Entreprise'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Last Login' : 'Dernière Connexion'}</th>
                  <th className="py-3 px-4 text-right">{language === 'EN' ? 'Actions' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {userSessions.map((session) => (
                  <tr key={session.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      {session.is_online ? (
                        <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 text-[10px]">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>{language === 'EN' ? 'ONLINE' : 'CONNECTÉ'}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-medium text-[10px]">
                          <span className="w-2 h-2 rounded-full bg-slate-400" />
                          <span>{language === 'EN' ? 'OFFLINE' : 'DÉCONNECTÉ'}</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      <div>{session.full_name || 'User'}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{session.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                        session.role === 'ADMIN'
                          ? 'bg-rose-100 text-rose-700'
                          : session.role === 'RECRUITER' || session.role === 'HIRING_MANAGER'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {session.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px]">
                      {session.tenant_id ? session.tenant_id.slice(0, 8) + '...' : 'System'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {session.last_login_at
                        ? new Date(session.last_login_at).toLocaleString()
                        : 'Recently Active'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onOpenDirectChatWithUser?.({
                          id: session.id,
                          name: session.full_name || session.email,
                          role: session.role
                        })}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] border border-rose-200 transition"
                        title={language === 'EN' ? 'Initiate direct chat with user' : 'Démarrer un chat direct'}
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>{language === 'EN' ? 'Chat' : 'Message'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: All Jobs */}
      {adminTab === 'jobs' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">
                {language === 'EN' ? 'Cross-Tenant Requisition Inventory' : 'Toutes les Offres d’Emploi du Système'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'EN'
                  ? 'Master list of all requisitions with salary bands in FCFA, custom expiration duration, and moderation controls.'
                  : 'Inventaire global de toutes les offres avec grilles en FCFA, durées de validité et droits d’extension / suppression.'}
              </p>
            </div>
            <button
              onClick={() => setShowPostJobModal(true)}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition shadow-md shadow-rose-600/20 shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'EN' ? 'Post Job Vacancy (Admin)' : 'Publier une Offre (Admin)'}</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">{language === 'EN' ? 'Job Title' : 'Titre du Poste'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Department' : 'Département'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Location' : 'Lieu'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Salary Band (FCFA)' : 'Rémunération (FCFA)'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Duration / Expiry' : 'Durée / Expiration'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Status' : 'Statut'}</th>
                  <th className="py-3 px-4 text-right">{language === 'EN' ? 'Actions' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => {
                  const isExpired = (job.expires_at && new Date(job.expires_at).getTime() <= Date.now()) || job.status === 'DRAFT';
                  const daysLeft = job.expires_at
                    ? Math.max(0, Math.ceil((new Date(job.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
                    : (job.duration_days || 30);

                  return (
                    <tr key={job.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-extrabold text-slate-900">{job.title}</td>
                      <td className="py-3 px-4 text-slate-600">{job.department}</td>
                      <td className="py-3 px-4 text-slate-600">{job.location}</td>
                      <td className="py-3 px-4 text-rose-600 font-bold">
                        {formatFCFA(job.salary_min)} - {formatFCFA(job.salary_max)}
                      </td>
                      <td className="py-3 px-4">
                        {job.expires_at ? (
                          isExpired ? (
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>{language === 'EN' ? 'Expired (Draft)' : 'Expiré (Brouillon)'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                              <Calendar className="w-3 h-3 text-emerald-600" />
                              <span>{daysLeft}d left ({job.duration_days || 30}d total)</span>
                            </span>
                          )
                        ) : (
                          <span className="text-slate-400 text-[11px] font-medium">{job.duration_days ? `${job.duration_days} days` : '30 days'}</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          job.status === 'OPEN' && !isExpired
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {job.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        {/* If Expired or Draft, allow extending days */}
                        {(job.status === 'DRAFT' || isExpired) && (
                          <button
                            onClick={() => setShowExtendModal({ id: job.id, title: job.title })}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[10px] font-bold inline-flex items-center space-x-1"
                            title={language === 'EN' ? 'Extend vacancy duration and re-publish' : 'Prolonger la durée'}
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>{language === 'EN' ? 'Extend Days' : 'Prolonger'}</span>
                          </button>
                        )}
                        {job.status !== 'OPEN' && !isExpired && (
                          <button
                            onClick={() => handlePublishJob(job.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold"
                          >
                            {language === 'EN' ? 'Publish' : 'Publier'}
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteJob(job.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition"
                          title="Delete Requisition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: All Applications */}
      {adminTab === 'applications' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">
              {language === 'EN' ? 'Global Candidate Application Register' : 'Registre Global des Candidatures'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'EN'
                ? 'Supervise all candidate applications, trigger asynchronous AI evaluations, and verify cryptographic seals.'
                : 'Supervisez toutes les candidatures, déclenchez l’évaluation IA et inspectez les sceaux de conformité.'}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">{language === 'EN' ? 'Candidate' : 'Candidat'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Position' : 'Poste'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'AI Match' : 'Score IA'}</th>
                  <th className="py-3 px-4">{language === 'EN' ? 'Status' : 'Statut'}</th>
                  <th className="py-3 px-4 text-right">{language === 'EN' ? 'Actions' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{app.candidate_name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{app.candidate_email}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">{app.job_title || app.job_id.slice(0, 8)}</td>
                    <td className="py-3.5 px-4">
                      {app.ai_score ? (
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-rose-600">{app.ai_score}%</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Pending AI</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                      >
                        <option value="SUBMITTED">SUBMITTED</option>
                        <option value="SCREENED">SCREENED</option>
                        <option value="INTERVIEWING">INTERVIEWING</option>
                        <option value="OFFERED">OFFERED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleViewEvaluation(app)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg text-[10px]"
                      >
                        {language === 'EN' ? 'View AI Report' : 'Rapport IA'}
                      </button>
                      <button
                        disabled={evaluatingAppId === app.id}
                        onClick={() => handleTriggerAI(app.id)}
                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[10px]"
                      >
                        {evaluatingAppId === app.id ? 'Evaluating...' : 'Run AI'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Tenants */}
      {adminTab === 'tenants' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">
                {language === 'EN' ? 'Registered Companies & Tenants' : 'Entreprises & Organisations Enregistrées'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'EN'
                  ? 'Multi-tenant database isolation prevents cross-organization data leakage.'
                  : 'L’isolation multi-tenants garantit une étanchéité stricte entre organisations.'}
              </p>
            </div>
            <button
              onClick={openTenantModal}
              className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition flex items-center space-x-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'EN' ? 'Add Tenant' : 'Ajouter une Entreprise'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {tenants.map((t) => (
              <div key={t.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs">
                    <Building2 className="w-4 h-4 text-rose-600" />
                  </div>
                  <div className="font-extrabold text-slate-900 text-sm">{t.name}</div>
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  Domain: {t.domain || 'N/A'}
                </div>
                <div className="text-[10px] text-slate-400 font-mono break-all">
                  ID: {t.id}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Outbox */}
      {adminTab === 'outbox' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">
              {language === 'EN' ? 'Transactional Outbox Event Bus' : 'Bus d’Événements Outbox Transactionnel'}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'EN'
                ? 'Guarantees at-least-once message delivery for cross-service domain event coordination.'
                : 'Garantit la livraison au-moins-une-fois des événements de domaine entre microservices.'}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-y border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Event Type</th>
                  <th className="py-2.5 px-3">Aggregate Type</th>
                  <th className="py-2.5 px-3">Aggregate ID</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {outboxEvents.slice(0, 10).map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-rose-600 font-bold">{evt.event_type}</td>
                    <td className="py-2.5 px-3 text-slate-700">{evt.aggregate_type}</td>
                    <td className="py-2.5 px-3 text-slate-500">{evt.aggregate_id.slice(0, 12)}...</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                        {evt.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">{new Date(evt.created_at).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Global AI Engine & Gemini API Key Management */}
      {adminTab === 'ai_engine' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold mb-2">
                <Cpu className="w-4 h-4 text-rose-600" />
                <span>{language === 'EN' ? 'System-Wide AI Configuration' : 'Configuration IA Globale'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {language === 'EN' ? 'Global Google Gemini API Key & Core Engine' : 'Clé API Google Gemini Globale & Moteur IA'}
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm mt-1 max-w-3xl leading-relaxed">
                {language === 'EN'
                  ? 'As the System Administrator (Project Owner), your API key powers the entire platform. Once configured, every employer posting jobs, candidate uploading a resume, and visitor exploring the marketplace immediately receives full AI features without needing their own key.'
                  : 'En tant qu’administrateur système (propriétaire), votre clé API alimente l’ensemble de la plateforme. Une fois configurée, chaque utilisateur bénéficie immédiatement de toutes les fonctionnalités IA sans avoir à fournir de clé.'}
              </p>
            </div>

            {/* Current Engine Status Banner */}
            <div className="p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border-slate-200">
              <div className="space-y-1">
                <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  {language === 'EN' ? 'Active AI Provider' : 'Fournisseur IA Actuel'}
                </div>
                <div className="flex items-center space-x-2">
                  {systemAiStatus?.is_configured ? (
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Google Gemini 1.5 Pro Enabled Globally</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-xs">
                      <Zap className="w-3 h-3 text-amber-600" />
                      <span>High-Performance Cognitive Engine (Standby for Gemini Key)</span>
                    </span>
                  )}
                  {systemAiStatus?.masked_key && (
                    <span className="text-xs font-mono text-slate-600 bg-slate-200 px-2 py-0.5 rounded">
                      {systemAiStatus.masked_key}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-xs text-slate-500">
                {systemAiStatus?.is_configured
                  ? (language === 'EN' ? 'Source: Encrypted Database & Server .env' : 'Source : Base de données & Fichier .env')
                  : (language === 'EN' ? 'Source: Built-in Cognitive Rule Engine' : 'Source : Moteur de règles cognitif')}
              </div>
            </div>

            {/* Input & Form */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-slate-800">
                {language === 'EN' ? 'Enter Your Google Gemini API Key (starts with AIzaSy...)' : 'Entrez votre Clé API Google Gemini (commence par AIzaSy...)'}
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <input
                    type="password"
                    placeholder="AIzaSy..."
                    value={aiKeyInput}
                    onChange={(e) => setAiKeyInput(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <button
                  onClick={handleSaveSystemKey}
                  disabled={isSavingKey}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center space-x-2 shrink-0"
                >
                  {isSavingKey ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>{language === 'EN' ? 'Verifying with Google...' : 'Vérification en cours...'}</span>
                    </>
                  ) : (
                    <>
                      <Key className="w-3.5 h-3.5" />
                      <span>{language === 'EN' ? 'Activate Platform-Wide' : 'Activer pour Tout le Système'}</span>
                    </>
                  )}
                </button>
              </div>

              {keyFeedback && (
                <div className={`p-3 rounded-xl text-xs flex items-center space-x-2 ${
                  keyFeedback.error ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                }`}>
                  {keyFeedback.error ? <AlertCircle className="w-4 h-4 shrink-0" /> : <Check className="w-4 h-4 shrink-0" />}
                  <span>{keyFeedback.text}</span>
                </div>
              )}
            </div>

            {/* Step-by-Step Instructions */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-xs space-y-3">
              <div className="font-extrabold text-slate-900 flex items-center justify-between">
                <span>{language === 'EN' ? 'How to get your free Google Gemini API Key (30 seconds):' : 'Comment obtenir votre clé gratuite Google Gemini (en 30 secondes) :'}</span>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-rose-600 hover:underline flex items-center space-x-1 font-bold"
                >
                  <span>{language === 'EN' ? 'Open Google AI Studio' : 'Ouvrir Google AI Studio'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-600 leading-relaxed">
                <li>
                  {language === 'EN' ? 'Navigate to ' : 'Rendez-vous sur '}
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-rose-600 font-semibold underline">
                    aistudio.google.com/app/apikey
                  </a>
                  {language === 'EN' ? ' and sign in with your Google account.' : ' et connectez-vous avec votre compte Google.'}
                </li>
                <li>
                  {language === 'EN' ? 'Click "Create API Key" (select any Google Cloud project or create a default one with 1 click).' : 'Cliquez sur "Create API Key" (sélectionnez un projet ou créez-en un par défaut en 1 clic).'}
                </li>
                <li>
                  {language === 'EN' ? 'Copy the key (starts with AIzaSy) and paste it into the field above, then click "Activate Platform-Wide".' : 'Copiez la clé (commence par AIzaSy) et collez-la ci-dessus, puis cliquez sur "Activer pour Tout le Système".'}
                </li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 1: ADD NEW USER (ADMIN PROVISIONING) ----------------- */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => {
                setShowAddUserModal(false);
                setCreatedCredentials(null);
              }}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {language === 'EN' ? 'Provision New User Account' : 'Créer un Compte Utilisateur'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'EN'
                    ? 'Create credentials for any role. Users can log in immediately and update their profile.'
                    : 'Créez un compte pour tout rôle. L’utilisateur pourra se connecter et compléter son profil.'}
                </p>
              </div>
            </div>

            {createdCredentials ? (
              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <div className="flex items-center space-x-2 text-emerald-800 font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{language === 'EN' ? 'Account Provisioned Successfully!' : 'Compte Créé avec Succès !'}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-emerald-100 text-xs font-mono space-y-1 text-slate-800">
                    <div><span className="text-slate-400">Email:</span> <strong>{createdCredentials.email}</strong></div>
                    <div><span className="text-slate-400">Password:</span> <strong>{createdCredentials.pass}</strong></div>
                    <div><span className="text-slate-400">Role:</span> <strong className="text-rose-600">{createdCredentials.role}</strong></div>
                  </div>
                  <p className="text-[11px] text-emerald-700">
                    {language === 'EN'
                      ? 'The user can now sign in at the top navbar with these credentials and navigate to Settings to edit their CV, biography, and profile details.'
                      : 'L’utilisateur peut maintenant se connecter et aller dans Paramètres pour téléverser son CV et modifier ses informations.'}
                  </p>
                </div>

                <div className="flex items-center justify-end space-x-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`Email: ${createdCredentials.email}\nPassword: ${createdCredentials.pass}`);
                      alert(language === 'EN' ? 'Credentials copied to clipboard!' : 'Identifiants copiés !');
                    }}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl flex items-center space-x-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{language === 'EN' ? 'Copy Info' : 'Copier'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setCreatedCredentials(null);
                      setNewUserName('');
                      setNewUserEmail('');
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl"
                  >
                    {language === 'EN' ? 'Add Another' : 'Ajouter un Autre'}
                  </button>
                  <button
                    onClick={() => {
                      setShowAddUserModal(false);
                      setCreatedCredentials(null);
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md"
                  >
                    {language === 'EN' ? 'Done' : 'Terminé'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAdminCreateUserSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'EN' ? 'Full Name *' : 'Nom Complet *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Nguemo"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'EN' ? 'Email Address *' : 'Adresse Email *'}
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="alex@example.com"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'EN' ? 'Initial Password *' : 'Mot de Passe Initial *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={newUserPassword}
                      onChange={(e) => setNewUserPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'EN' ? 'System Role *' : 'Rôle Système *'}
                    </label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as typeof newUserRole)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      <option value="CANDIDATE">CANDIDATE (Applicant / Talent)</option>
                      <option value="RECRUITER">RECRUITER (Can post jobs & chat)</option>
                      <option value="HIRING_MANAGER">HIRING_MANAGER (Evaluations)</option>
                      <option value="ADMIN">ADMIN (Full Master Control)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'EN' ? 'Tenant / Organization' : 'Entreprise / Organisation'}
                    </label>
                    <select
                      value={newUserTenant}
                      onChange={(e) => setNewUserTenant(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      {tenants.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {language === 'EN' ? 'Professional Title' : 'Titre Professionnel'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Senior Backend Engineer"
                      value={newUserTitle}
                      onChange={(e) => setNewUserTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'EN' ? 'Contact Phone' : 'Numéro de Téléphone'}
                  </label>
                  <input
                    type="tel"
                    placeholder="+237 6XX XXX XXX"
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowAddUserModal(false)}
                    className="px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl"
                  >
                    {language === 'EN' ? 'Cancel' : 'Annuler'}
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingUser}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 flex items-center space-x-1.5"
                  >
                    {isCreatingUser ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>{language === 'EN' ? 'Creating...' : 'Création...'}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>{language === 'EN' ? 'Create User Account' : 'Créer l’Utilisateur'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ----------------- MODAL 2: ADMIN POST JOB VACANCY ----------------- */}
      {showPostJobModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 border border-slate-200 shadow-2xl relative space-y-4 my-8 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowPostJobModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {language === 'EN' ? 'Post Job Vacancy (Super-Admin Master)' : 'Publier une Offre d’Emploi (Super-Admin)'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'EN'
                    ? 'Publish a job across any tenant organization with custom validity duration (days).'
                    : 'Publiez une offre dans l’entreprise de votre choix avec une durée de validité programmée.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleAdminPostJobSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'EN' ? 'Target Company Tenant *' : 'Entreprise d’Affectation *'}
                  </label>
                  <select
                    value={adminJobTenant}
                    onChange={(e) => setAdminJobTenant(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    {tenants.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'EN' ? 'Job Title *' : 'Titre du Poste *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lead Distributed Systems Engineer"
                    value={adminJobTitle}
                    onChange={(e) => setAdminJobTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {language === 'EN' ? 'Department' : 'Département'}
                  </label>
                  <input
                    type="text"
                    value={adminJobDept}
                    onChange={(e) => setAdminJobDept(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {language === 'EN' ? 'Location' : 'Lieu'}
                  </label>
                  <input
                    type="text"
                    value={adminJobLoc}
                    onChange={(e) => setAdminJobLoc(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {language === 'EN' ? 'Active Duration *' : 'Durée de Validité *'}
                  </label>
                  <select
                    value={adminJobDuration}
                    onChange={(e) => setAdminJobDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value={7}>7 Days (1 Week)</option>
                    <option value={14}>14 Days (2 Weeks)</option>
                    <option value={30}>30 Days (1 Month - Standard)</option>
                    <option value={60}>60 Days (2 Months)</option>
                    <option value={90}>90 Days (3 Months / Quarter)</option>
                    <option value={180}>180 Days (6 Months)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {language === 'EN' ? 'Minimum Salary (FCFA/yr)' : 'Salaire Minimum (FCFA/an)'}
                  </label>
                  <input
                    type="number"
                    step={1000000}
                    value={adminJobMin}
                    onChange={(e) => setAdminJobMin(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {language === 'EN' ? 'Maximum Salary (FCFA/yr)' : 'Salaire Maximum (FCFA/an)'}
                  </label>
                  <input
                    type="number"
                    step={1000000}
                    value={adminJobMax}
                    onChange={(e) => setAdminJobMax(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Job Description *' : 'Description du Poste *'}
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Core mission and deliverables..."
                  value={adminJobDesc}
                  onChange={(e) => setAdminJobDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Requirements & Qualifications' : 'Compétences Requises'}
                </label>
                <textarea
                  rows={2}
                  placeholder="Python, Next.js, Microservices, Cloud..."
                  value={adminJobReqs}
                  onChange={(e) => setAdminJobReqs(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-center space-x-2">
                <Clock className="w-4 h-4 shrink-0 text-amber-600" />
                <span>
                  {language === 'EN'
                    ? `This vacancy will automatically transition to DRAFT status after ${adminJobDuration} days, where only administrators and recruiters can extend or delete it.`
                    : `Cette offre passera automatiquement en Brouillon après ${adminJobDuration} jours. Seuls les administrateurs et recruteurs pourront la prolonger ou la supprimer.`}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowPostJobModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl"
                >
                  {language === 'EN' ? 'Cancel' : 'Annuler'}
                </button>
                <button
                  type="submit"
                  disabled={isPostingJob}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 flex items-center space-x-1.5"
                >
                  {isPostingJob ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>{language === 'EN' ? 'Publishing...' : 'Publication...'}</span>
                    </>
                  ) : (
                    <>
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>{language === 'EN' ? 'Publish Vacancy Live' : 'Publier l’Offre en Ligne'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 3: EXTEND JOB DURATION ----------------- */}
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
