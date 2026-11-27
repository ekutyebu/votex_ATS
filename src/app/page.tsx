'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';
import {
  Tenant,
  User,
  UserSession,
  JobRequisition,
  Application,
  AIEvaluation,
  OutboxEvent,
  AdminStats,
  logoutUser,
  getActiveSessions,
  getTenants,
  createTenant,
  getJobs,
  createJob,
  publishJob,
  deleteJob,
  applyForJob,
  getAllApplications,
  updateApplicationStatus,
  getAIEvaluation,
  triggerAIEvaluation,
  getOutboxEvents,
  getAdminStats,
  extendJobDuration,
  getDirectChatUnreadCount
} from '../lib/api';

// Components
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HomePage from '../components/HomePage';
import ExploreJobsPage from '../components/ExploreJobsPage';
import AboutPage from '../components/AboutPage';
import FAQPage from '../components/FAQPage';
import AdminConsole from '../components/AdminConsole';
import EmployerHub from '../components/EmployerHub';
import CandidatePortal from '../components/CandidatePortal';
import ProfileSettings from '../components/ProfileSettings';
import AICopilot from '../components/AICopilot';
import ChartModal from '../components/ChartModal';
import AuthModal from '../components/AuthModal';
import ApplyModal from '../components/ApplyModal';
import AIEvaluationModal from '../components/AIEvaluationModal';
import CreateTenantModal from '../components/CreateTenantModal';
import DirectChatModal from '../components/DirectChatModal';

// Clean FCFA Currency Formatter
function formatFCFA(amount?: number | null): string {
  if (!amount && amount !== 0) return 'Non précisé';
  return new Intl.NumberFormat('fr-CM', {
    style: 'decimal',
    maximumFractionDigits: 0
  }).format(amount) + ' FCFA';
}

export default function ATSPlatform() {
  // 1. Current Authenticated User (Restored from localStorage on load)
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // 2. Active Page (Restored from localStorage on load)
  const [activePage, setActivePage] = useState<string>('home');

  // 3. Primary Language: English by default
  const [language, setLanguage] = useState<'EN' | 'FR'>('EN');

  // 4. Session restoration state
  const [isRestored, setIsRestored] = useState(false);

  // 5. Global Platform Data
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [userSessions, setUserSessions] = useState<UserSession[]>([]);
  const [jobs, setJobs] = useState<JobRequisition[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [outboxEvents, setOutboxEvents] = useState<OutboxEvent[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);

  // 6. Loading & Notification State
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // 7. Modal States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [showChartModal, setShowChartModal] = useState(false);
  const [currentChartType, setCurrentChartType] = useState<string>('admin_platform_health');
  const [selectedJobForApply, setSelectedJobForApply] = useState<JobRequisition | null>(null);
  const [selectedEvaluation, setSelectedEvaluation] = useState<AIEvaluation | null>(null);
  const [selectedAppForDetail, setSelectedAppForDetail] = useState<Application | null>(null);
  const [showTenantModal, setShowTenantModal] = useState(false);
  const [evaluatingAppId, setEvaluatingAppId] = useState<string | null>(null);

  // 8. Direct Chat State
  const [showDirectChatModal, setShowDirectChatModal] = useState(false);
  const [directChatRecipient, setDirectChatRecipient] = useState<{ id: string; name: string; role: string } | undefined>(undefined);
  const [directChatUnreadCount, setDirectChatUnreadCount] = useState<number>(0);

  // Poll / fetch direct chat unread count
  useEffect(() => {
    if (!currentUser) {
      setDirectChatUnreadCount(0);
      return;
    }
    getDirectChatUnreadCount(currentUser.id)
      .then(setDirectChatUnreadCount)
      .catch(() => {});

    const interval = setInterval(() => {
      getDirectChatUnreadCount(currentUser.id)
        .then(setDirectChatUnreadCount)
        .catch(() => {});
    }, 15000);
    return () => clearInterval(interval);
  }, [currentUser]);

  // --- Session & Page Persistence on Refresh ---
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('vortex_ats_user');
      const savedPage = localStorage.getItem('vortex_ats_active_page');
      const savedLang = localStorage.getItem('vortex_ats_language');

      if (savedLang === 'FR' || savedLang === 'EN') {
        setLanguage(savedLang);
      }

      if (savedUser) {
        const parsedUser = JSON.parse(savedUser) as User;
        setCurrentUser(parsedUser);
        if (savedPage) {
          setActivePage(savedPage);
        } else {
          if (parsedUser.role === 'ADMIN') setActivePage('admin');
          else if (parsedUser.role === 'RECRUITER' || parsedUser.role === 'HIRING_MANAGER') setActivePage('employer');
          else setActivePage('candidate');
        }
      } else if (savedPage) {
        setActivePage(savedPage);
      }
    } catch (err) {
      console.error('Session restoration failed:', err);
    } finally {
      setIsRestored(true);
    }
  }, []);

  // Sync session to localStorage on changes
  useEffect(() => {
    if (!isRestored) return;
    try {
      if (currentUser) {
        localStorage.setItem('vortex_ats_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('vortex_ats_user');
      }
    } catch (e) {
      console.error('Failed to persist user session:', e);
    }
  }, [currentUser, isRestored]);

  // Sync activePage to localStorage
  useEffect(() => {
    if (!isRestored) return;
    try {
      localStorage.setItem('vortex_ats_active_page', activePage);
    } catch (e) {
      console.error('Failed to persist active page:', e);
    }
  }, [activePage, isRestored]);

  // Sync language to localStorage
  useEffect(() => {
    if (!isRestored) return;
    try {
      localStorage.setItem('vortex_ats_language', language);
    } catch (e) {
      console.error('Failed to persist language:', e);
    }
  }, [language, isRestored]);

  // Refresh all global platform data
  const refreshAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [fetchedTenants, fetchedJobs, fetchedApps, fetchedStats, fetchedSessions, fetchedOutbox] = await Promise.all([
        getTenants().catch(() => []),
        getJobs().catch(() => []),
        getAllApplications().catch(() => []),
        getAdminStats().catch(() => null),
        getActiveSessions().catch(() => []),
        getOutboxEvents().catch(() => [])
      ]);
      setTenants(fetchedTenants);
      setJobs(fetchedJobs);
      setApplications(fetchedApps);
      setAdminStats(fetchedStats);
      setUserSessions(fetchedSessions);
      setOutboxEvents(fetchedOutbox);
    } catch (err: unknown) {
      console.error('Data load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Handle Login / Registration Success with Automatic Role Navigation
  const handleAuthSuccess = (user: User, welcomeMsg: string) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('vortex_ats_user', JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
    setShowAuthModal(false);
    setFeedback({ type: 'success', message: welcomeMsg });

    // Automatically navigate to their dedicated role workspace
    let targetPage = 'candidate';
    if (user.role === 'ADMIN') {
      targetPage = 'admin';
    } else if (user.role === 'RECRUITER' || user.role === 'HIRING_MANAGER') {
      targetPage = 'employer';
    }
    setActivePage(targetPage);
    try {
      localStorage.setItem('vortex_ats_active_page', targetPage);
    } catch (e) {
      console.error(e);
    }

    refreshAllData();
  };

  // Perform Logout
  const handleLogout = async () => {
    if (currentUser) {
      try {
        await logoutUser(currentUser.id);
      } catch {
        // ignore
      }
    }
    try {
      localStorage.removeItem('vortex_ats_user');
      localStorage.setItem('vortex_ats_active_page', 'home');
    } catch (e) {
      console.error(e);
    }
    setCurrentUser(null);
    setActivePage('home');
    setFeedback({
      type: 'success',
      message: language === 'EN' ? 'Successfully logged out.' : 'Déconnexion effectuée avec succès.'
    });
    refreshAllData();
  };

  // Perform Profile Update
  const handleUpdateUser = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    try {
      localStorage.setItem('vortex_ats_user', JSON.stringify(updatedUser));
    } catch {}
    refreshAllData();
  };

  // Job Creation (Employer & Admin)
  const handleCreateJob = async (jobPayload: Record<string, unknown>, publishImmediately: boolean) => {
    const tenantId = currentUser?.tenant_id || tenants[0]?.id || '00000000-0000-0000-0000-000000000002';
    try {
      const created = await createJob(jobPayload, tenantId);
      if (publishImmediately) {
        await publishJob(created.id);
      }
      setFeedback({
        type: 'success',
        message: language === 'EN'
          ? `Requisition "${jobPayload.title}" created successfully (${publishImmediately ? 'Published' : 'Draft'})!`
          : `Offre "${jobPayload.title}" créée avec succès (${publishImmediately ? 'Publiée' : 'Brouillon'})!`
      });
      refreshAllData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Job creation failed';
      setFeedback({ type: 'error', message: msg });
      throw err;
    }
  };

  // Job Actions
  const handlePublishJob = async (jobId: string) => {
    try {
      await publishJob(jobId);
      setFeedback({
        type: 'success',
        message: language === 'EN' ? 'Requisition published live on marketplace!' : 'Offre publiée en direct !'
      });
      refreshAllData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Publish failed';
      setFeedback({ type: 'error', message: msg });
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm(language === 'EN' ? 'Are you sure you want to delete this requisition?' : 'Êtes-vous sûr de vouloir supprimer cette offre ?')) return;
    try {
      await deleteJob(jobId);
      setFeedback({
        type: 'success',
        message: language === 'EN' ? 'Requisition deleted.' : 'Offre supprimée.'
      });
      refreshAllData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Delete failed';
      setFeedback({ type: 'error', message: msg });
    }
  };

  // Extend Job Duration
  const handleExtendJob = async (jobId: string, additionalDays: number) => {
    try {
      await extendJobDuration(jobId, additionalDays);
      setFeedback({
        type: 'success',
        message: language === 'EN'
          ? `Job vacancy extended by ${additionalDays} days and republished live!`
          : `Offre prolongée de ${additionalDays} jours et republiée !`
      });
      refreshAllData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to extend job';
      setFeedback({ type: 'error', message: msg });
    }
  };

  // Open Direct Chat
  const handleOpenDirectChat = (recipient?: { id: string; name: string; role: string }) => {
    if (!currentUser) {
      setAuthTab('signin');
      setShowAuthModal(true);
      return;
    }
    setDirectChatRecipient(recipient);
    setShowDirectChatModal(true);
  };

  // Status Change for Applicant
  const handleStatusChange = async (appId: string, newStatus: string) => {
    try {
      await updateApplicationStatus(appId, newStatus);
      setFeedback({
        type: 'success',
        message: language === 'EN' ? `Status updated to ${newStatus}.` : `Statut mis à jour : ${newStatus}.`
      });
      refreshAllData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Update failed';
      setFeedback({ type: 'error', message: msg });
    }
  };

  // Trigger Asynchronous AI Evaluation
  const handleTriggerAI = async (appId: string) => {
    setEvaluatingAppId(appId);
    try {
      const evaluation = await triggerAIEvaluation(appId);
      setSelectedEvaluation(evaluation);
      const app = applications.find((a) => a.id === appId) || null;
      setSelectedAppForDetail(app);
      setFeedback({
        type: 'success',
        message: language === 'EN' ? 'AI Evaluation completed & sealed with SHA-256 hash!' : 'Évaluation IA complétée avec succès !'
      });
      refreshAllData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI Evaluation failed';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setEvaluatingAppId(null);
    }
  };

  // View AI Evaluation Report
  const handleViewEvaluation = async (app: Application) => {
    setSelectedAppForDetail(app);
    try {
      const evalData = await getAIEvaluation(app.id);
      setSelectedEvaluation(evalData);
    } catch {
      setSelectedEvaluation(null);
    }
  };

  // Submit Application
  const handleApplySubmit = async (formData: FormData) => {
    if (!selectedJobForApply) return;
    try {
      await applyForJob(selectedJobForApply.id, formData);
      setFeedback({
        type: 'success',
        message: language === 'EN'
          ? `Application submitted for "${selectedJobForApply.title}"! AI Evaluation queued.`
          : `Candidature envoyée pour "${selectedJobForApply.title}" ! Évaluation IA en cours.`
      });
      setSelectedJobForApply(null);
      refreshAllData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Application submission failed';
      setFeedback({ type: 'error', message: msg });
      throw err;
    }
  };

  // Create Tenant
  const handleCreateTenant = async (name: string, domain?: string) => {
    try {
      await createTenant(name, domain);
      setFeedback({
        type: 'success',
        message: language === 'EN' ? 'Company tenant registered.' : 'Entreprise créée.'
      });
      refreshAllData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Tenant creation failed';
      setFeedback({ type: 'error', message: msg });
      throw err;
    }
  };

  // Open Modals Helper
  const openChartModalWithType = (chartType: string) => {
    setCurrentChartType(chartType);
    setShowChartModal(true);
  };

  if (!isRestored) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 via-rose-500 to-rose-700 flex items-center justify-center font-extrabold text-xl animate-pulse shadow-lg shadow-rose-600/30">
            V
          </div>
          <div className="text-xs text-slate-400 font-medium tracking-wide">
            {language === 'EN' ? 'Restoring Vortex ATS Session...' : 'Restauration de la session Vortex...'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased selection:bg-rose-500 selection:text-white">
      {/* ----------------- TOP NAVBAR ----------------- */}
      <Navbar
        currentUser={currentUser}
        activePage={activePage}
        setActivePage={setActivePage}
        language={language}
        setLanguage={setLanguage}
        loading={loading}
        refreshAllData={refreshAllData}
        openLoginModal={() => {
          setAuthTab('signin');
          setShowAuthModal(true);
        }}
        openRegisterModal={() => {
          setAuthTab('signup');
          setShowAuthModal(true);
        }}
        handleLogout={handleLogout}
        openChartModal={() => {
          if (currentUser?.role === 'ADMIN') openChartModalWithType('admin_platform_health');
          else if (currentUser?.role === 'RECRUITER' || currentUser?.role === 'HIRING_MANAGER') openChartModalWithType('employer_pipeline_funnel');
          else openChartModalWithType('candidate_skills_radar');
        }}
        openDirectChat={() => handleOpenDirectChat()}
        unreadChatCount={directChatUnreadCount}
      />

      {/* ----------------- USER CONTEXT BANNER ----------------- */}
      {currentUser && (
        <div className="bg-slate-900/95 border-b border-rose-900/30 text-white text-xs py-2 px-4 shadow-inner">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2 truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300">
                {language === 'EN' ? 'Connected as:' : 'Connecté en tant que :'}
              </span>
              <strong className="text-white font-semibold">{currentUser.full_name || currentUser.email}</strong>
              <span className="px-2 py-0.5 rounded-md bg-rose-950/80 text-rose-300 font-mono text-[10px] border border-rose-800/40">
                {currentUser.role}
              </span>
            </div>
            <div className="hidden sm:flex items-center space-x-3 text-[11px] text-slate-400">
              <span className="flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Zero-Trust Architecture</span>
              </span>
              <span>•</span>
              <span className="text-rose-400 font-mono font-bold">FCFA Enabled</span>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- NOTIFICATION BANNER ----------------- */}
      {feedback && (
        <div
          className={`px-4 py-2.5 text-xs font-semibold flex items-center justify-between transition-all ${
            feedback.type === 'success'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'bg-rose-950 text-rose-100 border-b border-rose-800'
          }`}
        >
          <div className="max-w-7xl mx-auto w-full flex items-center space-x-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="ml-2 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ----------------- MAIN VIEW CONTAINER ----------------- */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* PAGE 1: HOME PAGE (DEFAULT) */}
        {activePage === 'home' && (
          <HomePage
            jobs={jobs}
            currentUser={currentUser}
            language={language}
            setActivePage={setActivePage}
            openApplyModal={(job) => {
              setSelectedJobForApply(job);
            }}
            openLoginModal={() => {
              setAuthTab('signin');
              setShowAuthModal(true);
            }}
            openRegisterModal={() => {
              setAuthTab('signup');
              setShowAuthModal(true);
            }}
            formatFCFA={formatFCFA}
          />
        )}

        {/* PAGE 2: EXPLORE JOBS / MARKETPLACE */}
        {activePage === 'explore' && (
          <ExploreJobsPage
            jobs={jobs}
            currentUser={currentUser}
            language={language}
            openApplyModal={(job) => {
              setSelectedJobForApply(job);
            }}
            openLoginModal={() => {
              setAuthTab('signin');
              setShowAuthModal(true);
            }}
            formatFCFA={formatFCFA}
          />
        )}

        {/* PAGE 3: ABOUT US */}
        {activePage === 'about' && (
          <AboutPage language={language} setActivePage={setActivePage} />
        )}

        {/* PAGE 4: FAQ */}
        {activePage === 'faq' && <FAQPage language={language} />}

        {/* PAGE 5: ADMIN CONSOLE (STRICTLY RESTRICTED TO ADMIN) */}
        {activePage === 'admin' && currentUser?.role === 'ADMIN' && (
          <AdminConsole
            tenants={tenants}
            userSessions={userSessions}
            jobs={jobs}
            applications={applications}
            outboxEvents={outboxEvents}
            adminStats={adminStats}
            language={language}
            formatFCFA={formatFCFA}
            openTenantModal={() => setShowTenantModal(true)}
            openChartModal={openChartModalWithType}
            handlePublishJob={handlePublishJob}
            handleDeleteJob={handleDeleteJob}
            handleStatusChange={handleStatusChange}
            handleTriggerAI={handleTriggerAI}
            handleViewEvaluation={handleViewEvaluation}
            evaluatingAppId={evaluatingAppId}
            handleCreateJob={handleCreateJob}
            handleExtendJob={handleExtendJob}
            onOpenDirectChatWithUser={handleOpenDirectChat}
            refreshAllData={refreshAllData}
          />
        )}

        {/* PAGE 6: EMPLOYER HUB (RESTRICTED TO RECRUITER / HIRING_MANAGER / ADMIN) */}
        {activePage === 'employer' && (currentUser?.role === 'RECRUITER' || currentUser?.role === 'HIRING_MANAGER' || currentUser?.role === 'ADMIN') && (
          <EmployerHub
            currentUser={currentUser}
            jobs={jobs}
            applications={applications}
            language={language}
            formatFCFA={formatFCFA}
            handleCreateJob={handleCreateJob}
            handlePublishJob={handlePublishJob}
            handleDeleteJob={handleDeleteJob}
            handleStatusChange={handleStatusChange}
            handleTriggerAI={handleTriggerAI}
            handleViewEvaluation={handleViewEvaluation}
            evaluatingAppId={evaluatingAppId}
            openChartModal={openChartModalWithType}
            handleExtendJob={handleExtendJob}
            onOpenDirectChatWithUser={handleOpenDirectChat}
            refreshAllData={refreshAllData}
          />
        )}

        {/* PAGE 7: CANDIDATE PORTAL (RESTRICTED TO CANDIDATE / ADMIN) */}
        {activePage === 'candidate' && (currentUser?.role === 'CANDIDATE' || currentUser?.role === 'ADMIN') && (
          <CandidatePortal
            currentUser={currentUser}
            applications={applications}
            jobs={jobs}
            language={language}
            setActivePage={setActivePage}
            handleViewEvaluation={handleViewEvaluation}
            openChartModal={openChartModalWithType}
            onApplyJob={(job) => setSelectedJobForApply(job)}
            formatFCFA={formatFCFA}
          />
        )}

        {/* PAGE 8: PROFILE & SETTINGS (RESTRICTED TO LOGGED-IN USERS) */}
        {activePage === 'profile' && currentUser && (
          <ProfileSettings
            currentUser={currentUser}
            onUpdateUser={handleUpdateUser}
            language={language}
            setLanguage={setLanguage}
            setActivePage={setActivePage}
            jobs={jobs}
            onApplyJob={(job) => setSelectedJobForApply(job)}
            formatFCFA={formatFCFA}
          />
        )}
      </main>

      {/* ----------------- FLOATING AI COPILOT ----------------- */}
      <AICopilot
        currentUser={currentUser}
        language={language}
        openChartModal={openChartModalWithType}
        jobs={jobs}
        applications={applications}
        setActivePage={setActivePage}
        onApplyJob={(job) => setSelectedJobForApply(job)}
        onViewEvaluation={(app) => handleViewEvaluation(app)}
        onOpenAuthModal={(tab) => {
          setAuthTab(tab === 'login' ? 'signin' : 'signup');
          setShowAuthModal(true);
        }}
      />

      {/* ----------------- INTERACTIVE CHART MODAL ----------------- */}
      {showChartModal && (
        <ChartModal
          chartType={currentChartType}
          onClose={() => setShowChartModal(false)}
          language={language}
          jobs={jobs}
          applications={applications}
          adminStats={adminStats}
          currentUser={currentUser}
        />
      )}

      {/* ----------------- AUTH MODAL (SIGN IN / REGISTER) ----------------- */}
      {showAuthModal && (
        <AuthModal
          initialTab={authTab}
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
          language={language}
        />
      )}

      {/* ----------------- JOB APPLY MODAL ----------------- */}
      {selectedJobForApply && (
        <ApplyModal
          job={selectedJobForApply}
          currentUser={currentUser}
          onClose={() => setSelectedJobForApply(null)}
          onSubmit={handleApplySubmit}
          language={language}
          formatFCFA={formatFCFA}
        />
      )}

      {/* ----------------- AI EVALUATION DETAILS MODAL ----------------- */}
      {(selectedEvaluation || selectedAppForDetail) && (
        <AIEvaluationModal
          evaluation={selectedEvaluation}
          application={selectedAppForDetail}
          onClose={() => {
            setSelectedEvaluation(null);
            setSelectedAppForDetail(null);
          }}
          onTriggerAI={handleTriggerAI}
          evaluatingAppId={evaluatingAppId}
          language={language}
        />
      )}

      {/* ----------------- CREATE TENANT MODAL ----------------- */}
      {showTenantModal && (
        <CreateTenantModal
          onClose={() => setShowTenantModal(false)}
          onSubmit={handleCreateTenant}
          language={language}
        />
      )}

      {/* ----------------- DIRECT BILATERAL CHAT MODAL ----------------- */}
      {currentUser && (
        <DirectChatModal
          isOpen={showDirectChatModal}
          currentUser={currentUser}
          initialRecipient={directChatRecipient}
          language={language}
          onClose={() => {
            setShowDirectChatModal(false);
            setDirectChatRecipient(undefined);
          }}
          onUnreadChange={() => {
            if (currentUser) {
              getDirectChatUnreadCount(currentUser.id)
                .then(setDirectChatUnreadCount)
                .catch(() => {});
            }
          }}
        />
      )}

      {/* ----------------- FOOTER ----------------- */}
      <Footer language={language} setActivePage={setActivePage} />
    </div>
  );
}
