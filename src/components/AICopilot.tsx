'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Sparkles,
  X,
  BarChart3,
  Send,
  Settings,
  Key,
  Check,
  ExternalLink,
  Zap,
  HelpCircle,
  Users,
  Activity,
  Award,
  FileText,
  Lightbulb,
  Coins,
  ArrowRight,
  Briefcase,
  Trash2,
  User as UserIcon
} from 'lucide-react';
import {
  User,
  chatWithAI,
  AssistantChatResponse,
  ChatActionButton,
  JobRequisition,
  Application,
  SystemAiKeyStatus,
  getSystemAiKeyStatus,
  setSystemAiKey
} from '../lib/api';
import RichText from './RichText';

interface AICopilotProps {
  currentUser: User | null;
  language: 'EN' | 'FR';
  openChartModal: (chartType: string) => void;
  jobs?: JobRequisition[];
  applications?: Application[];
  setActivePage?: (page: string) => void;
  onApplyJob?: (job: JobRequisition) => void;
  onViewEvaluation?: (app: Application) => void;
  onOpenAuthModal?: (tab: 'login' | 'register') => void;
}

interface ChatMessageItem {
  sender: 'ai' | 'user';
  text: string;
  action?: string;
  chart_type?: string;
  model?: string;
  buttons?: ChatActionButton[];
}

export default function AICopilot({
  currentUser,
  language,
  openChartModal,
  jobs = [],
  applications = [],
  setActivePage,
  onApplyJob,
  onViewEvaluation,
  onOpenAuthModal
}: AICopilotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [systemAiStatus, setSystemAiStatus] = useState<SystemAiKeyStatus | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  const [keySavedFeedback, setKeySavedFeedback] = useState(false);
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [retentionHours, setRetentionHours] = useState('24');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initialButtons: ChatActionButton[] = currentUser?.role === 'ADMIN'
    ? [
        { label: 'Platform Health Chart', action: 'OPEN_CHART', target: 'admin_platform_health', style: 'primary' },
        { label: 'Who is Online?', action: 'SEARCH_QUERY', target: 'Who is currently online right now?', style: 'secondary' },
        { label: 'Admin Console', action: 'NAVIGATE_PAGE', target: 'admin', style: 'accent' }
      ]
    : currentUser?.role === 'RECRUITER' || currentUser?.role === 'HIRING_MANAGER'
    ? [
        { label: 'Employer Dashboard', action: 'NAVIGATE_PAGE', target: 'employer', style: 'accent' },
        { label: 'Pipeline Funnel', action: 'OPEN_CHART', target: 'employer_pipeline_funnel', style: 'primary' },
        { label: 'Top Candidates', action: 'SEARCH_QUERY', target: 'Who are my top candidates and what did they score?', style: 'secondary' }
      ]
    : currentUser
    ? [
        { label: '🎯 Jobs Matching My CV', action: 'SEARCH_QUERY', target: 'What open jobs match my CV and skills?', style: 'primary' },
        { label: 'Browse Jobs in FCFA', action: 'NAVIGATE_PAGE', target: 'explore', style: 'accent' },
        { label: 'CV Optimization Tips', action: 'SEARCH_QUERY', target: 'How can I optimize my CV to reach a 98% score?', style: 'secondary' }
      ]
    : [
        { label: '🔑 Sign In', action: 'LOGIN', target: 'login', style: 'primary' },
        { label: '✨ Create Account', action: 'REGISTER', target: 'register', style: 'secondary' },
        { label: '💼 Browse Jobs in FCFA', action: 'NAVIGATE_PAGE', target: 'jobs', style: 'accent' }
      ];

  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Save messages to storage
  const saveMessagesToStorage = (newMsgs: ChatMessageItem[]) => {
    const storageKey = currentUser
      ? `vortex_chat_history_${currentUser.id}`
      : 'vortex_chat_history_guest';
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          userId: currentUser?.id || 'guest',
          updatedAt: Date.now(),
          messages: newMsgs
        })
      );
    } catch {}
  };

  // Load chat history from localStorage with TTL auto-expiration
  useEffect(() => {
    const storageKey = currentUser
      ? `vortex_chat_history_${currentUser.id}`
      : 'vortex_chat_history_guest';
    const retentionKey = `vortex_chat_retention_${currentUser?.id || 'guest'}`;
    const hours = parseInt(localStorage.getItem(retentionKey) || '24');
    setRetentionHours(hours.toString());

    try {
      const savedRaw = localStorage.getItem(storageKey);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw);
        const maxAgeMs = hours * 60 * 60 * 1000;
        if (
          hours > 0 &&
          Date.now() - saved.updatedAt < maxAgeMs &&
          Array.isArray(saved.messages) &&
          saved.messages.length > 0
        ) {
          setMessages(saved.messages);
          return;
        } else {
          localStorage.removeItem(storageKey);
        }
      }
    } catch {}

    const defaultGreeting: ChatMessageItem[] = [
      {
        sender: 'ai',
        text: language === 'EN'
          ? (currentUser
              ? `### Welcome back, **${currentUser.full_name || currentUser.email}**!\n\nI have **real-time live database awareness** into open positions in **FCFA**, candidate rubric evaluations, active user sessions, and platform telemetry.\n\n*Note: Your chat history is preserved securely on this device and configured to auto-expire every ${hours} hours.*`
              : '### Welcome to Vortex AI Copilot (Guest Explorer)\n\nI have **real-time live database awareness** into open positions in **FCFA** and platform metrics.\n\n*Please note: Applying for positions or posting requisitions requires signing in.*')
          : (currentUser
              ? `### Bienvenue, **${currentUser.full_name || currentUser.email}** !\n\nJ’ai une **visibilité en temps réel** sur toutes les offres en **FCFA** et les sessions actives.\n\n*Note : L’historique est automatiquement purgé après ${hours} heures.*`
              : '### Bienvenue sur le Copilote IA Vortex (Mode Invité)\n\nJ’ai une **visibilité en temps réel** sur toutes les offres en **FCFA**.\n\n*Veuillez vous connecter pour postuler ou créer des offres.*'),
        buttons: initialButtons
      }
    ];
    setMessages(defaultGreeting);
  }, [currentUser?.id, language]);

  const handleClearChat = () => {
    const storageKey = currentUser
      ? `vortex_chat_history_${currentUser.id}`
      : 'vortex_chat_history_guest';
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    const fresh: ChatMessageItem[] = [
      {
        sender: 'ai',
        text: language === 'EN'
          ? '🧹 **Chat history cleared.** How can I assist your recruitment strategy or career search today?'
          : '🧹 **Historique de chat effacé.** Comment puis-je vous accompagner aujourd’hui ?',
        buttons: initialButtons
      }
    ];
    setMessages(fresh);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Check global system AI status and load saved key
  useEffect(() => {
    getSystemAiKeyStatus()
      .then((status) => {
        setSystemAiStatus(status);
      })
      .catch(() => {});

    try {
      const savedKey = localStorage.getItem('vortex_gemini_api_key');
      if (savedKey) {
        setGeminiApiKey(savedKey);
        setKeyInput(savedKey);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSaveKey = async () => {
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setShowSettings(false);
      return;
    }
    setIsSavingKey(true);
    try {
      // Save globally if user is Admin or if setting system-wide
      const res = await setSystemAiKey(trimmed);
      setSystemAiStatus({
        is_configured: true,
        masked_key: res.masked_key || 'AIzaSy...****',
        provider: 'google-gemini',
        source: 'system_database'
      });
      setGeminiApiKey(trimmed);
      try {
        localStorage.setItem('vortex_gemini_api_key', trimmed);
      } catch {}
      setKeySavedFeedback(true);
      setTimeout(() => {
        setKeySavedFeedback(false);
        setShowSettings(false);
      }, 2000);
    } catch {
      // If endpoint failed, fallback to local storage
      try {
        localStorage.setItem('vortex_gemini_api_key', trimmed);
        setGeminiApiKey(trimmed);
      } catch {}
      setKeySavedFeedback(true);
      setTimeout(() => {
        setKeySavedFeedback(false);
        setShowSettings(false);
      }, 2000);
    } finally {
      setIsSavingKey(false);
    }
  };

  const activeRole = currentUser?.role || 'CANDIDATE';

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || inputMsg;
    if (!textToSend.trim()) return;

    const newMsgs = [...messages, { sender: 'user' as const, text: textToSend }];
    setMessages(newMsgs);
    if (!textOverride) setInputMsg('');
    setIsTyping(true);

    try {
      const historyContext = messages.slice(-4).map((m) => ({
        sender: m.sender,
        text: m.text
      }));

      const resp = await chatWithAI(
        textToSend,
        activeRole,
        currentUser?.tenant_id,
        currentUser?.id,
        geminiApiKey || undefined,
        historyContext
      );

      const newAiMsg: ChatMessageItem = {
        sender: 'ai',
        text: resp.reply,
        action: resp.action,
        chart_type: resp.chart_type,
        model: resp.model_provider,
        buttons: resp.buttons
      };
      const updatedMessages = [...newMsgs, newAiMsg];
      setMessages(updatedMessages);
      saveMessagesToStorage(updatedMessages);

      if (resp.action === 'OPEN_CHART' && resp.chart_type) {
        openChartModal(resp.chart_type);
      }
    } catch {
      const errorMsg: ChatMessageItem = {
        sender: 'ai',
        text: language === 'EN'
          ? 'The AI Assistant is currently connecting to the services on port 8003. Please verify the AI matching engine is running.'
          : 'Le service IA rencontre une indisponibilité momentanée. Veuillez réessayer.'
      };
      const updatedWithError = [...newMsgs, errorMsg];
      setMessages(updatedWithError);
      saveMessagesToStorage(updatedWithError);
    } finally {
      setIsTyping(false);
    }
  };

  const handleButtonClick = (button: ChatActionButton) => {
    switch (button.action) {
      case 'LOGIN': {
        if (onOpenAuthModal) onOpenAuthModal('login');
        break;
      }
      case 'REGISTER': {
        if (onOpenAuthModal) onOpenAuthModal('register');
        break;
      }
      case 'APPLY': {
        if (!currentUser) {
          const authMsg: ChatMessageItem = {
            sender: 'ai',
            text: language === 'EN'
              ? '### 🔒 Authentication Required\n\nYou must be signed in to submit an application and receive real-time AI rubric scoring. Please sign in or create a candidate account:'
              : '### 🔒 Connexion Requise\n\nVous devez être connecté pour postuler et recevoir votre score IA. Veuillez vous connecter ou créer un compte :',
            buttons: [
              { label: '🔑 Sign In', action: 'LOGIN', target: 'login', style: 'primary' },
              { label: '✨ Create Account', action: 'REGISTER', target: 'register', style: 'secondary' }
            ]
          };
          const updated = [...messages, authMsg];
          setMessages(updated);
          saveMessagesToStorage(updated);
          return;
        }
        const job = jobs?.find(
          (j) => j.id === button.target || j.title.toLowerCase().includes((button.target || '').toLowerCase())
        ) || (jobs && jobs.length > 0 ? jobs[0] : null);
        if (job && onApplyJob) {
          onApplyJob(job);
        } else if (setActivePage) {
          setActivePage('jobs');
        }
        break;
      }
      case 'VIEW_EVALUATION': {
        if (!currentUser) {
          const authMsg: ChatMessageItem = {
            sender: 'ai',
            text: language === 'EN'
              ? '### 🔒 Authentication Required\n\nCandidate evaluation reports and rubric scores are protected confidential records. Please sign in to your authorized account:'
              : '### 🔒 Connexion Requise\n\nLes rapports d’évaluation IA sont des données confidentielles. Veuillez vous connecter à votre compte autorisé :',
            buttons: [
              { label: '🔑 Sign In', action: 'LOGIN', target: 'login', style: 'primary' },
              { label: '✨ Create Account', action: 'REGISTER', target: 'register', style: 'secondary' }
            ]
          };
          const updated = [...messages, authMsg];
          setMessages(updated);
          saveMessagesToStorage(updated);
          return;
        }
        const app = applications?.find(
          (a) => a.id === button.target || a.candidate_name.toLowerCase().includes((button.target || '').toLowerCase())
        ) || (applications && applications.length > 0 ? applications[0] : null);
        if (app && onViewEvaluation) {
          onViewEvaluation(app);
        } else if (setActivePage) {
          setActivePage(currentUser?.role === 'ADMIN' ? 'admin' : currentUser?.role === 'CANDIDATE' ? 'candidate' : 'employer');
        }
        break;
      }
      case 'OPEN_CHART': {
        openChartModal(button.target || 'platform_analytics');
        break;
      }
      case 'NAVIGATE_PAGE': {
        if (button.target && setActivePage) {
          setActivePage(button.target === 'jobs' ? 'explore' : button.target);
        }
        break;
      }
      case 'SEARCH_QUERY': {
        handleSendMessage(button.target || button.label);
        break;
      }
      default: {
        if (button.target && setActivePage) {
          setActivePage(button.target);
        }
      }
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center space-x-2.5 px-4 py-3 bg-gradient-to-r from-rose-600 via-rose-500 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white rounded-full shadow-2xl shadow-rose-600/50 border border-rose-400/40 transition-all hover:scale-105"
        >
          <div className="w-5 h-5 rounded-lg bg-white/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <span className="text-xs font-black tracking-wide pr-1">
            {language === 'EN' ? 'AI Copilot' : 'Copilote IA'}
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      ) : (
        <div className="bg-white rounded-3xl w-80 sm:w-[420px] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 max-h-[580px] h-[550px]">
          {/* Header */}
          <div className="bg-slate-950 text-white p-3.5 flex items-center justify-between border-b border-rose-900/40">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-700 text-white flex items-center justify-center font-bold shadow-md shadow-rose-600/40">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-xs flex items-center space-x-2">
                  <span>Vortex AI Advisor</span>
                  {systemAiStatus?.is_configured || geminiApiKey ? (
                    <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 text-[9px] font-mono border border-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Google Gemini 3.0 (Global)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-full bg-rose-950 text-rose-300 text-[9px] font-mono border border-rose-800">
                      <Zap className="w-2.5 h-2.5 text-rose-400" />
                      <span>Cognitive AI</span>
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">
                  {currentUser
                    ? `${currentUser.full_name || currentUser.email} (${currentUser.role})`
                    : 'Guest Explorer • Real-Time DB'}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={handleClearChat}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition"
                title={language === 'EN' ? 'Clear Chat History' : 'Effacer l’historique'}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`p-1.5 rounded-lg transition ${
                  showSettings ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title="Configure Google Gemini API Key"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Settings Overlay for Gemini API Key & Retention */}
          {showSettings && (
            <div className="bg-slate-900 text-white p-4 border-b border-slate-800 text-xs space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="font-bold flex items-center space-x-1.5 text-slate-200">
                  <Key className="w-3.5 h-3.5 text-rose-400" />
                  <span>
                    {currentUser?.role === 'ADMIN'
                      ? 'Global System Gemini API Key (Powers Platform)'
                      : 'Google Gemini API Key'}
                  </span>
                </div>
                {keySavedFeedback && (
                  <span className="text-[10px] text-emerald-400 font-bold flex items-center space-x-1">
                    <Check className="w-3 h-3" />
                    <span>Saved!</span>
                  </span>
                )}
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                {currentUser?.role === 'ADMIN'
                  ? 'Saving your Gemini API Key here sets it globally for all visitors, candidates, and employers across the entire platform.'
                  : 'The system uses the global Gemini API Key configured by the Administrator. You can also provide an individual key override below.'}
              </p>

              <div className="flex items-center space-x-2">
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-rose-500 font-mono"
                />
                <button
                  onClick={handleSaveKey}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition"
                >
                  Save
                </button>
              </div>

              {/* Chat Retention Auto-Expiration */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Auto-Expire Chat History:</span>
                <select
                  value={retentionHours}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRetentionHours(val);
                    localStorage.setItem(`vortex_chat_retention_${currentUser?.id || 'guest'}`, val);
                  }}
                  className="bg-slate-800 text-slate-200 text-[10px] rounded-lg px-2 py-1 border border-slate-700 font-semibold focus:outline-none"
                >
                  <option value="24">24 Hours (Default)</option>
                  <option value="72">3 Days</option>
                  <option value="168">7 Days</option>
                  <option value="0">Do not save</option>
                </select>
              </div>

              {currentUser && setActivePage && (
                <div className="pt-1 border-t border-slate-800">
                  <button
                    onClick={() => {
                      setShowSettings(false);
                      setIsOpen(false);
                      setActivePage('profile');
                    }}
                    className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-rose-300 hover:text-rose-200 font-bold rounded-xl text-[10px] flex items-center justify-center space-x-1.5 border border-slate-700 transition"
                  >
                    <UserIcon className="w-3 h-3" />
                    <span>Open Full Profile & Account Settings</span>
                  </button>
                </div>
              )}

              <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400">
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-rose-400 hover:underline flex items-center space-x-1"
                >
                  <span>Get a free key from Google AI Studio</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
                <span>Zero key? Cognitive engine works offline</span>
              </div>
            </div>
          )}

          {/* Quick Action Pills */}
          <div className="bg-slate-50 p-2 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto text-[10px]">
            <button
              onClick={() => handleSendMessage('Open my analytics chart')}
              className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 font-bold whitespace-nowrap hover:bg-rose-200 flex items-center space-x-1.5 shrink-0"
            >
              <BarChart3 className="w-3 h-3 text-rose-600" />
              <span>Open Chart</span>
            </button>

            {currentUser && currentUser.role === 'ADMIN' && (
              <>
                <button
                  onClick={() => handleSendMessage('Who is currently online right now?')}
                  className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-800 font-semibold whitespace-nowrap hover:bg-slate-300 flex items-center space-x-1.5 shrink-0"
                >
                  <Users className="w-3 h-3 text-slate-600" />
                  <span>Who is Online</span>
                </button>
                <button
                  onClick={() => handleSendMessage('Give me a live platform health and outbox status summary')}
                  className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-800 font-semibold whitespace-nowrap hover:bg-slate-300 flex items-center space-x-1.5 shrink-0"
                >
                  <Activity className="w-3 h-3 text-slate-600" />
                  <span>Platform Health</span>
                </button>
              </>
            )}

            {currentUser && (currentUser.role === 'RECRUITER' || currentUser.role === 'HIRING_MANAGER') && (
              <>
                <button
                  onClick={() => handleSendMessage('Who are my top candidates and what did they score?')}
                  className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-800 font-semibold whitespace-nowrap hover:bg-slate-300 flex items-center space-x-1.5 shrink-0"
                >
                  <Award className="w-3 h-3 text-slate-600" />
                  <span>Top Candidates</span>
                </button>
                <button
                  onClick={() => handleSendMessage('Generate interview questions based on candidate rubric gaps')}
                  className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-800 font-semibold whitespace-nowrap hover:bg-slate-300 flex items-center space-x-1.5 shrink-0"
                >
                  <HelpCircle className="w-3 h-3 text-slate-600" />
                  <span>Interview Prep</span>
                </button>
              </>
            )}

            {(!currentUser || currentUser.role === 'CANDIDATE') && (
              <>
                <button
                  onClick={() => handleSendMessage('What are my applications and current AI match scores?')}
                  className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-800 font-semibold whitespace-nowrap hover:bg-slate-300 flex items-center space-x-1.5 shrink-0"
                >
                  <FileText className="w-3 h-3 text-slate-600" />
                  <span>My Submissions</span>
                </button>
                <button
                  onClick={() => handleSendMessage('How can I optimize my CV to reach a 98% score?')}
                  className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-800 font-semibold whitespace-nowrap hover:bg-slate-300 flex items-center space-x-1.5 shrink-0"
                >
                  <Lightbulb className="w-3 h-3 text-slate-600" />
                  <span>CV Tips</span>
                </button>
                <button
                  onClick={() => handleSendMessage('What is the highest paying job in FCFA?')}
                  className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-800 font-semibold whitespace-nowrap hover:bg-slate-300 flex items-center space-x-1.5 shrink-0"
                >
                  <Coins className="w-3 h-3 text-slate-600" />
                  <span>FCFA Salaries</span>
                </button>
              </>
            )}
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-3.5 space-y-3 overflow-y-auto text-xs">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl p-3 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-rose-600 to-rose-700 text-white rounded-br-none shadow-sm'
                      : 'bg-slate-50 text-slate-800 rounded-bl-none border border-slate-200 shadow-sm'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    <div className="text-white whitespace-pre-wrap font-medium">{msg.text}</div>
                  ) : (
                    <div>
                      <RichText content={msg.text} />
                      
                      {/* Dynamic Interactive Action Buttons */}
                      {msg.buttons && msg.buttons.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200/90 flex flex-wrap gap-1.5">
                          {msg.buttons.map((btn, bIdx) => {
                            const isPrimary = btn.style === 'primary';
                            const isAccent = btn.style === 'accent';
                            const isDanger = btn.style === 'danger';
                            return (
                              <button
                                key={bIdx}
                                onClick={() => handleButtonClick(btn)}
                                className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold shadow-sm transition-all transform active:scale-95 ${
                                  isPrimary
                                    ? 'bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white shadow-rose-600/30'
                                    : isAccent
                                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-indigo-600/30'
                                    : isDanger
                                    ? 'bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300'
                                    : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 shadow-slate-200/40'
                                }`}
                              >
                                {btn.action === 'APPLY' && <Briefcase className="w-3.5 h-3.5" />}
                                {btn.action === 'VIEW_EVALUATION' && <FileText className="w-3.5 h-3.5" />}
                                {btn.action === 'OPEN_CHART' && <BarChart3 className="w-3.5 h-3.5" />}
                                {btn.action === 'NAVIGATE_PAGE' && <ArrowRight className="w-3.5 h-3.5" />}
                                {btn.action === 'SEARCH_QUERY' && <Sparkles className="w-3.5 h-3.5 text-rose-500" />}
                                <span>{btn.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {msg.action === 'OPEN_CHART' && (!msg.buttons || msg.buttons.length === 0) && (
                        <div className="mt-2 pt-2 border-t border-slate-200/60">
                          <button
                            onClick={() => {
                              if (msg.chart_type) openChartModal(msg.chart_type);
                            }}
                            className="w-full py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[10px] flex items-center justify-center space-x-1"
                          >
                            <BarChart3 className="w-3 h-3" />
                            <span>Visualize Chart</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-100 rounded-2xl p-2.5 text-slate-500 text-xs flex items-center space-x-1.5 border border-slate-200">
                  <Sparkles className="w-3.5 h-3.5 text-rose-600 animate-spin" />
                  <span className="text-[11px] text-slate-600 font-medium">Gemini is reasoning...</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <div className="p-2.5 border-t border-slate-200 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                placeholder={language === 'EN' ? "Ask any advice or question..." : "Posez une question ou demandez conseil..."}
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <button
                type="submit"
                className="p-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white rounded-xl shadow-md transition"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
