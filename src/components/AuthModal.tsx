'use client';

import React, { useState } from 'react';
import { Lock, X, UserPlus, ShieldCheck, Building2, Briefcase, Sparkles } from 'lucide-react';
import { loginUser, registerUser, User } from '../lib/api';

interface AuthModalProps {
  initialTab?: 'signin' | 'signup';
  onClose: () => void;
  onSuccess: (user: User, welcomeMsg: string) => void;
  language: 'EN' | 'FR';
}

export default function AuthModal({
  initialTab = 'signin',
  onClose,
  onSuccess,
  language
}: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>(initialTab);

  // Sign In state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Sign Up state
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'CANDIDATE' | 'RECRUITER'>('CANDIDATE');
  const [regCompanyName, setRegCompanyName] = useState('');
  const [regError, setRegError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  // Quick Preset Helper
  const setQuickLogin = (email: string, pass: string) => {
    setLoginEmail(email);
    setLoginPassword(pass);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const resp = await loginUser(loginEmail, loginPassword);
      let roleLabel = 'Candidate';
      if (resp.user.role === 'ADMIN') roleLabel = 'System Administrator (Owner)';
      else if (resp.user.role === 'RECRUITER' || resp.user.role === 'HIRING_MANAGER') roleLabel = 'Employer';

      onSuccess(
        resp.user,
        language === 'EN'
          ? `Welcome back, ${resp.user.full_name || resp.user.email} (${roleLabel})`
          : `Connexion réussie! Bienvenue, ${resp.user.full_name || resp.user.email} (${roleLabel})`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid credentials';
      setLoginError(msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setIsRegistering(true);
    try {
      const createdUser = await registerUser(
        regEmail,
        regPassword,
        regFullName,
        regRole
      );

      // Immediately log in with the new user
      const loginResp = await loginUser(regEmail, regPassword);

      onSuccess(
        loginResp.user,
        language === 'EN'
          ? `Account successfully created! Welcome, ${regFullName}`
          : `Compte créé avec succès ! Bienvenue, ${regFullName}`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      setRegError(msg);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-700 text-white font-bold flex items-center justify-center shadow-md">
              {activeTab === 'signin' ? <Lock className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            </div>
            <h3 className="font-black text-slate-900 text-lg">
              {activeTab === 'signin'
                ? language === 'EN' ? 'Sign In to Vortex ATS' : 'Connexion Plateforme'
                : language === 'EN' ? 'Create Your Account' : 'Créer un Compte'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="flex p-1 bg-slate-100 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('signin')}
            className={`flex-1 py-2 rounded-lg transition ${
              activeTab === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {language === 'EN' ? 'Sign In' : 'Se Connecter'}
          </button>
          <button
            onClick={() => setActiveTab('signup')}
            className={`flex-1 py-2 rounded-lg transition ${
              activeTab === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {language === 'EN' ? 'Create Account' : 'Créer un Compte'}
          </button>
        </div>

        {/* --- SIGN IN TAB --- */}
        {activeTab === 'signin' && (
          <div className="space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200 font-medium">
                {loginError}
              </div>
            )}

            {/* Quick 1-Click Credentials for testing */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                {language === 'EN' ? 'One-Click Quick Login Credentials:' : 'Identifiants de Test Immédiats :'}
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setQuickLogin('admin@ats-system.com', 'AdminPassword2026!')}
                  className="px-2 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold hover:bg-rose-100 text-[10px] text-center"
                >
                  👑 Admin (Owner)
                </button>
                <button
                  type="button"
                  onClick={() => setQuickLogin('employer@technova.io', 'Employer123!')}
                  className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 font-bold hover:bg-slate-200 text-[10px] text-center"
                >
                  🏢 Employer
                </button>
                <button
                  type="button"
                  onClick={() => setQuickLogin('alex.dev@gmail.com', 'Candidate123!')}
                  className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 font-bold hover:bg-slate-200 text-[10px] text-center"
                >
                  💼 Candidate
                </button>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'EN' ? 'Email Address' : 'Adresse Email'}
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@ats-system.com"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'EN' ? 'Password' : 'Mot de Passe'}
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md shadow-rose-600/30 transition flex items-center justify-center space-x-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isLoggingIn ? 'Authenticating...' : language === 'EN' ? 'Sign In' : 'Se Connecter'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* --- SIGN UP TAB --- */}
        {activeTab === 'signup' && (
          <div className="space-y-4">
            {regError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200 font-medium">
                {regError}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'EN' ? 'Account Role' : 'Type de Compte'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole('CANDIDATE')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                      regRole === 'CANDIDATE'
                        ? 'border-rose-600 bg-rose-50 text-rose-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{language === 'EN' ? 'Candidate' : 'Candidat'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegRole('RECRUITER')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                      regRole === 'RECRUITER'
                        ? 'border-rose-600 bg-rose-50 text-rose-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{language === 'EN' ? 'Employer' : 'Employeur'}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'EN' ? 'Full Name *' : 'Nom Complet *'}
                </label>
                <input
                  type="text"
                  required
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="e.g. Marc Nguema"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'EN' ? 'Email Address *' : 'Adresse Email *'}
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="marc.dev@gmail.com"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'EN' ? 'Password *' : 'Mot de Passe *'}
                </label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              {regRole === 'RECRUITER' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'EN' ? 'Company Name (Optional)' : 'Nom de l’Entreprise (Optionnel)'}
                  </label>
                  <input
                    type="text"
                    value={regCompanyName}
                    onChange={(e) => setRegCompanyName(e.target.value)}
                    placeholder="e.g. Douala Cloud Technologies"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isRegistering}
                  className="w-full py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md shadow-rose-600/30 transition flex items-center justify-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isRegistering ? 'Creating Account...' : language === 'EN' ? 'Create Account & Enter' : 'Créer et Accéder'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
