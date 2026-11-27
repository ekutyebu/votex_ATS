'use client';

import React from 'react';
import {
  Crown,
  Building2,
  Briefcase,
  Lock,
  LogOut,
  RefreshCw,
  BarChart3,
  Menu,
  X,
  Sparkles,
  Globe,
  Compass,
  Info,
  HelpCircle,
  UserPlus,
  Settings,
  User as UserIcon,
  MessageSquare
} from 'lucide-react';
import { User } from '../lib/api';

interface NavbarProps {
  currentUser: User | null;
  activePage: string;
  setActivePage: (page: string) => void;
  language: 'EN' | 'FR';
  setLanguage: (lang: 'EN' | 'FR') => void;
  loading: boolean;
  refreshAllData: () => void;
  openLoginModal: () => void;
  openRegisterModal: () => void;
  handleLogout: () => void;
  openChartModal: () => void;
  openDirectChat?: () => void;
  unreadChatCount?: number;
}

export default function Navbar({
  currentUser,
  activePage,
  setActivePage,
  language,
  setLanguage,
  loading,
  refreshAllData,
  openLoginModal,
  openRegisterModal,
  handleLogout,
  openChartModal,
  openDirectChat,
  unreadChatCount = 0
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const t = {
    home: language === 'EN' ? 'Home' : 'Accueil',
    explore: language === 'EN' ? 'Explore Jobs' : 'Explorer les Postes',
    about: language === 'EN' ? 'About Us' : 'À Propos',
    faq: language === 'EN' ? 'FAQ' : 'FAQ',
    adminConsole: language === 'EN' ? 'Admin Console' : 'Console Admin',
    employerHub: language === 'EN' ? 'Employer Hub' : 'Espace Recruteur',
    candidatePortal: language === 'EN' ? 'My Applications' : 'Mes Candidatures',
    signIn: language === 'EN' ? 'Sign In' : 'Connexion',
    signUp: language === 'EN' ? 'Create Account' : 'Créer un Compte',
    signOut: language === 'EN' ? 'Sign Out' : 'Déconnexion',
    analytics: language === 'EN' ? 'Analytics' : 'Analyses'
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 border-b border-slate-800/80 text-white shadow-xl backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & High-Quality Geometric Logo */}
        <div
          onClick={() => setActivePage('home')}
          className="flex items-center space-x-3 cursor-pointer group select-none"
        >
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 via-rose-600 to-rose-800 flex items-center justify-center shadow-lg shadow-rose-600/30 border border-rose-400/30 group-hover:scale-105 transition-all">
            {/* Custom High-Tech Isometric Layers SVG */}
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-400 rounded-full border-2 border-slate-950 animate-pulse" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="font-black text-lg tracking-tight bg-gradient-to-r from-white via-rose-100 to-rose-200 bg-clip-text text-transparent">
                Vortex
              </span>
              <span className="hidden sm:inline-flex items-center space-x-1 px-2 py-0.5 text-[10px] font-semibold tracking-wider rounded-full bg-slate-800/90 text-rose-300 border border-slate-700/80">
                <Sparkles className="w-2.5 h-2.5 text-rose-400" />
                <span>AI Core</span>
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block tracking-wide">
              {language === 'EN' ? 'Intelligent Talent Cloud & ATS' : 'Plateforme de Recrutement Intelligent'}
            </p>
          </div>
        </div>

        {/* Public & Role Navigation Links */}
        <nav className="hidden md:flex items-center space-x-1 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800/80 text-xs font-semibold shadow-inner">
          <button
            onClick={() => setActivePage('home')}
            className={`px-3 py-1.5 rounded-xl transition ${
              activePage === 'home'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            {t.home}
          </button>

          <button
            onClick={() => setActivePage('explore')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition ${
              activePage === 'explore'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-rose-400" />
            <span>{t.explore}</span>
          </button>

          <button
            onClick={() => setActivePage('about')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition ${
              activePage === 'about'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <Info className="w-3.5 h-3.5 text-rose-400" />
            <span>{t.about}</span>
          </button>

          <button
            onClick={() => setActivePage('faq')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition ${
              activePage === 'faq'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 font-bold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 text-rose-400" />
            <span>{t.faq}</span>
          </button>

          {/* DYNAMIC ROLE TABS: Sleek luxury badges with high quality vector icons */}
          {currentUser && currentUser.role === 'ADMIN' && (
            <button
              onClick={() => setActivePage('admin')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition ${
                activePage === 'admin'
                  ? 'bg-gradient-to-r from-rose-600 to-rose-700 text-white shadow-md shadow-rose-600/40 font-bold'
                  : 'text-rose-300 hover:text-white hover:bg-rose-950/60 border border-rose-800/40'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-rose-400" />
              <span>{t.adminConsole}</span>
            </button>
          )}

          {currentUser && (currentUser.role === 'RECRUITER' || currentUser.role === 'HIRING_MANAGER') && (
            <button
              onClick={() => setActivePage('employer')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition ${
                activePage === 'employer'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-rose-400" />
              <span>{t.employerHub}</span>
            </button>
          )}

          {currentUser && currentUser.role === 'CANDIDATE' && (
            <button
              onClick={() => setActivePage('candidate')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl transition ${
                activePage === 'candidate'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-rose-400" />
              <span>{t.candidatePortal}</span>
            </button>
          )}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'EN' ? 'FR' : 'EN')}
            className="flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800 transition"
            title="Toggle Language"
          >
            <Globe className="w-3.5 h-3.5 text-rose-400" />
            <span>{language}</span>
          </button>

          {/* Refresh Data */}
          <button
            onClick={refreshAllData}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-rose-400' : ''}`} />
          </button>

          {/* Quick Analytics Trigger */}
          <button
            onClick={openChartModal}
            className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium transition"
            title="Open Analytics Charts"
          >
            <BarChart3 className="w-3.5 h-3.5 text-rose-400" />
            <span>{t.analytics}</span>
          </button>

          {/* Auth State Button */}
          {currentUser ? (
            <div className="flex items-center space-x-2">
              {/* Direct Messages Chat Icon with Live Unread Badge */}
              <button
                onClick={openDirectChat}
                className="relative p-2 text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition border border-slate-800 shadow-sm"
                title={language === 'EN' ? 'Direct Messages & Recruiter Chat' : 'Messagerie Directe Recruteurs & Candidats'}
              >
                <MessageSquare className="w-4 h-4 text-rose-400" />
                {unreadChatCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white rounded-full text-[10px] font-black flex items-center justify-center animate-pulse border-2 border-slate-950 shadow-sm">
                    {unreadChatCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActivePage('profile')}
                className={`hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-xl border transition ${
                  activePage === 'profile'
                    ? 'bg-rose-950/70 border-rose-500/80 text-white shadow-sm ring-1 ring-rose-500/30'
                    : 'bg-slate-900 border-slate-800 hover:border-rose-500/50'
                }`}
                title={language === 'EN' ? 'My Profile & Settings' : 'Mon Profil & Paramètres'}
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-rose-600 to-rose-700 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  {currentUser.full_name ? currentUser.full_name[0].toUpperCase() : 'U'}
                </div>
                <div className="text-left text-xs">
                  <div className="font-semibold text-slate-200 leading-tight truncate max-w-[110px]">
                    {currentUser.full_name || currentUser.email}
                  </div>
                  <div className="text-[10px] text-rose-400 font-mono font-medium">
                    {currentUser.role}
                  </div>
                </div>
                <Settings className={`w-3.5 h-3.5 text-slate-400 hover:text-white ml-0.5 ${activePage === 'profile' ? 'text-rose-400' : ''}`} />
              </button>

              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition"
                title={t.signOut}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <button
                onClick={openLoginModal}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-semibold transition flex items-center space-x-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-rose-400" />
                <span>{t.signIn}</span>
              </button>

              <button
                onClick={openRegisterModal}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-xs font-bold shadow-md shadow-rose-600/30 transition flex items-center space-x-1.5"
              >
                <UserPlus className="w-3.5 h-3.5 text-rose-200" />
                <span>{t.signUp}</span>
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pt-2 pb-4 border-t border-slate-800 bg-slate-950 space-y-2 text-sm font-semibold">
          <button
            onClick={() => {
              setActivePage('home');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl transition ${
              activePage === 'home' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            {t.home}
          </button>
          <button
            onClick={() => {
              setActivePage('explore');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl transition flex items-center space-x-2 ${
              activePage === 'explore' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <Compass className="w-4 h-4 text-rose-400" />
            <span>{t.explore}</span>
          </button>
          <button
            onClick={() => {
              setActivePage('about');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl transition flex items-center space-x-2 ${
              activePage === 'about' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <Info className="w-4 h-4 text-rose-400" />
            <span>{t.about}</span>
          </button>
          <button
            onClick={() => {
              setActivePage('faq');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl transition flex items-center space-x-2 ${
              activePage === 'faq' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            <HelpCircle className="w-4 h-4 text-rose-400" />
            <span>{t.faq}</span>
          </button>

          {currentUser && currentUser.role === 'ADMIN' && (
            <button
              onClick={() => {
                setActivePage('admin');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl transition flex items-center space-x-2 ${
                activePage === 'admin' ? 'bg-rose-600 text-white font-bold' : 'text-rose-300 hover:bg-slate-900'
              }`}
            >
              <Crown className="w-4 h-4 text-rose-400" />
              <span>{t.adminConsole}</span>
            </button>
          )}

          {currentUser && (currentUser.role === 'RECRUITER' || currentUser.role === 'HIRING_MANAGER') && (
            <button
              onClick={() => {
                setActivePage('employer');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl transition flex items-center space-x-2 ${
                activePage === 'employer' ? 'bg-rose-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4 text-rose-400" />
              <span>{t.employerHub}</span>
            </button>
          )}

          {currentUser && currentUser.role === 'CANDIDATE' && (
            <button
              onClick={() => {
                setActivePage('candidate');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl transition flex items-center space-x-2 ${
                activePage === 'candidate' ? 'bg-rose-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <Briefcase className="w-4 h-4 text-rose-400" />
              <span>{t.candidatePortal}</span>
            </button>
          )}

          {currentUser && (
            <>
              <button
                onClick={() => {
                  if (openDirectChat) openDirectChat();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl transition flex items-center justify-between text-slate-300 hover:bg-slate-900"
              >
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4 text-rose-400" />
                  <span>{language === 'EN' ? 'Direct Messages' : 'Messagerie Directe'}</span>
                </div>
                {unreadChatCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
                    {unreadChatCount} new
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setActivePage('profile');
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl transition flex items-center space-x-2 ${
                  activePage === 'profile' ? 'bg-rose-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                <Settings className="w-4 h-4 text-rose-400" />
                <span>{language === 'EN' ? 'My Profile & Settings' : 'Mon Profil & Paramètres'}</span>
              </button>
            </>
          )}

          {!currentUser && (
            <div className="pt-2 border-t border-slate-800 flex gap-2">
              <button
                onClick={() => {
                  openLoginModal();
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2 rounded-xl bg-slate-900 text-center text-xs font-bold text-slate-200"
              >
                {t.signIn}
              </button>
              <button
                onClick={() => {
                  openRegisterModal();
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2 rounded-xl bg-rose-600 text-center text-xs font-bold text-white"
              >
                {t.signUp}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
