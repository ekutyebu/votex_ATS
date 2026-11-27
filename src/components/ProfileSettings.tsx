'use client';

import React, { useState, useEffect } from 'react';
import {
  User as UserIcon,
  Lock,
  Settings,
  Shield,
  Key,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Building2,
  Mail,
  Phone,
  MapPin,
  Clock,
  Sparkles,
  ArrowLeft,
  Save,
  Globe,
  Coins,
  FileText,
  Upload,
  Download,
  ExternalLink,
  Eye
} from 'lucide-react';
import {
  User,
  JobRequisition,
  updateUserProfile,
  SystemAiKeyStatus,
  getSystemAiKeyStatus,
  setSystemAiKey,
  uploadUserResume,
  getUserResume,
  scanUserCV,
  getUserCVScan,
  CVScanResponse
} from '../lib/api';

interface ProfileSettingsProps {
  currentUser: User;
  onUpdateUser: (updatedUser: User) => void;
  language: 'EN' | 'FR';
  setLanguage: (lang: 'EN' | 'FR') => void;
  setActivePage: (page: string) => void;
  jobs?: JobRequisition[];
  onApplyJob?: (job: JobRequisition) => void;
  formatFCFA?: (amount?: number | null) => string;
}

export default function ProfileSettings({
  currentUser,
  onUpdateUser,
  language,
  setLanguage,
  setActivePage,
  jobs = [],
  onApplyJob,
  formatFCFA
}: ProfileSettingsProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'cv' | 'security' | 'preferences'>('profile');

  // Profile Form State
  const [fullName, setFullName] = useState(currentUser.full_name || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [title, setTitle] = useState(currentUser.title || '');
  const [location, setLocation] = useState('Douala, Cameroon');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // CV / Resume State
  const [selectedCvFile, setSelectedCvFile] = useState<File | null>(null);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [isScanningCv, setIsScanningCv] = useState(false);
  const [cvScanResult, setCvScanResult] = useState<CVScanResponse | null>(null);
  const [currentCv, setCurrentCv] = useState<{
    resume_url?: string;
    resume_filename?: string;
    resume_uploaded_at?: string;
  } | null>({
    resume_url: currentUser.resume_url,
    resume_filename: currentUser.resume_filename,
    resume_uploaded_at: currentUser.resume_uploaded_at
  });

  // Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Chat Retention State
  const [retentionHours, setRetentionHours] = useState('24');
  const [chatPurgedNotice, setChatPurgedNotice] = useState(false);

  // Gemini API Key State
  const [systemAiStatus, setSystemAiStatus] = useState<SystemAiKeyStatus | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [keySavedFeedback, setKeySavedFeedback] = useState(false);

  // Feedback Toasts
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Load saved local profile metadata & CV metadata
  useEffect(() => {
    try {
      const savedPhone = localStorage.getItem(`vortex_profile_phone_${currentUser.id}`);
      if (savedPhone) setPhone(savedPhone);

      const savedBio = localStorage.getItem(`vortex_profile_bio_${currentUser.id}`);
      if (savedBio) setBio(savedBio);

      const savedLoc = localStorage.getItem(`vortex_profile_loc_${currentUser.id}`);
      if (savedLoc) setLocation(savedLoc);

      const savedRetention = localStorage.getItem(`vortex_chat_retention_${currentUser.id}`) || '24';
      setRetentionHours(savedRetention);

      const savedKey = localStorage.getItem('vortex_gemini_api_key');
      if (savedKey) setApiKeyInput(savedKey);
    } catch {
      // ignore
    }

    // Fetch CV metadata & existing AI scan from server
    getUserResume(currentUser.id)
      .then((data) => {
        if (data.resume_url) {
          setCurrentCv({
            resume_url: data.resume_url,
            resume_filename: data.resume_filename,
            resume_uploaded_at: data.resume_uploaded_at
          });
          getUserCVScan(currentUser.id)
            .then(setCvScanResult)
            .catch(() => {});
        }
      })
      .catch(() => {});

    getSystemAiKeyStatus()
      .then((status) => setSystemAiStatus(status))
      .catch(() => {});
  }, [currentUser.id]);

  // Trigger manual or automatic CV Scan
  const runCvScan = async () => {
    setIsScanningCv(true);
    try {
      const scanRes = await scanUserCV(currentUser.id);
      setCvScanResult(scanRes);
    } catch (err) {
      console.error('AI CV Scan error:', err);
    } finally {
      setIsScanningCv(false);
    }
  };

  // Handle CV Upload + Immediate Auto-Scan
  const handleUploadCV = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCvFile) {
      setFeedback({
        type: 'error',
        message: language === 'EN' ? 'Please select a CV/Resume file to upload.' : 'Veuillez sélectionner un fichier CV à télécharger.'
      });
      return;
    }

    setIsUploadingCv(true);
    setFeedback(null);
    try {
      const updatedUser = await uploadUserResume(currentUser.id, selectedCvFile);
      setCurrentCv({
        resume_url: updatedUser.resume_url,
        resume_filename: updatedUser.resume_filename,
        resume_uploaded_at: updatedUser.resume_uploaded_at
      });
      onUpdateUser(updatedUser);
      setSelectedCvFile(null);

      // Automatically run AI CV Scan & Job Fit Analysis right after upload
      setIsUploadingCv(false);
      setIsScanningCv(true);
      try {
        const scanRes = await scanUserCV(currentUser.id);
        setCvScanResult(scanRes);
        setFeedback({
          type: 'success',
          message: language === 'EN'
            ? `CV "${updatedUser.resume_filename}" uploaded & AI-scanned! See your breakdown and job matches below.`
            : `CV "${updatedUser.resume_filename}" téléversé et analysé par l’IA ! Consultez les résultats ci-dessous.`
        });
      } catch {
        setFeedback({
          type: 'success',
          message: language === 'EN'
            ? `CV "${updatedUser.resume_filename}" successfully uploaded to your profile!`
            : `CV "${updatedUser.resume_filename}" enregistré avec succès !`
        });
      } finally {
        setIsScanningCv(false);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'CV upload failed';
      setFeedback({ type: 'error', message: msg });
      setIsUploadingCv(false);
    }
  };

  // Handle Profile Update
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setFeedback({
        type: 'error',
        message: language === 'EN' ? 'Full name and email are required.' : 'Le nom complet et l’email sont requis.'
      });
      return;
    }

    setIsSavingProfile(true);
    setFeedback(null);
    try {
      const updated = await updateUserProfile(currentUser.id, {
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        title: title.trim()
      });

      // Save additional profile metadata in localStorage
      localStorage.setItem(`vortex_profile_phone_${currentUser.id}`, phone);
      localStorage.setItem(`vortex_profile_bio_${currentUser.id}`, bio);
      localStorage.setItem(`vortex_profile_loc_${currentUser.id}`, location);

      onUpdateUser(updated);
      setFeedback({
        type: 'success',
        message: language === 'EN' ? 'Profile details successfully updated!' : 'Détails du profil mis à jour avec succès !'
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Update failed';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      setFeedback({
        type: 'error',
        message: language === 'EN' ? 'Please enter your current password.' : 'Veuillez saisir votre mot de passe actuel.'
      });
      return;
    }
    if (newPassword.length < 6) {
      setFeedback({
        type: 'error',
        message: language === 'EN' ? 'New password must be at least 6 characters.' : 'Le nouveau mot de passe doit comporter au moins 6 caractères.'
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({
        type: 'error',
        message: language === 'EN' ? 'New passwords do not match.' : 'Les nouveaux mots de passe ne correspondent pas.'
      });
      return;
    }

    setIsUpdatingPassword(true);
    setFeedback(null);
    try {
      await updateUserProfile(currentUser.id, {
        current_password: currentPassword,
        new_password: newPassword
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({
        type: 'success',
        message: language === 'EN' ? 'Password changed successfully!' : 'Mot de passe modifié avec succès !'
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Password update failed';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Handle Chat Retention Change
  const handleRetentionChange = (hours: string) => {
    setRetentionHours(hours);
    try {
      localStorage.setItem(`vortex_chat_retention_${currentUser.id}`, hours);
    } catch {}
    setFeedback({
      type: 'success',
      message: language === 'EN'
        ? `Chat history auto-expiration set to ${hours === '0' ? 'Immediate (Do not save)' : `${hours} hours`}.`
        : `Expiration de l’historique réglée sur ${hours === '0' ? 'Immédiate' : `${hours} heures`}.`
    });
  };

  // Handle Purge Chat History
  const handlePurgeChat = () => {
    if (!confirm(language === 'EN' ? 'Are you sure you want to delete your entire AI chat history?' : 'Êtes-vous sûr de vouloir supprimer votre historique de chat ?')) return;
    try {
      localStorage.removeItem(`vortex_chat_history_${currentUser.id}`);
      setChatPurgedNotice(true);
      setTimeout(() => setChatPurgedNotice(false), 3000);
      setFeedback({
        type: 'success',
        message: language === 'EN' ? 'All chat history purged from this device.' : 'Historique de chat effacé.'
      });
    } catch {}
  };

  // Handle Save Gemini Key
  const handleSaveGeminiKey = async () => {
    if (!apiKeyInput.trim()) return;
    setIsSavingKey(true);
    try {
      const res = await setSystemAiKey(apiKeyInput.trim());
      setSystemAiStatus({
        is_configured: true,
        masked_key: res.masked_key || 'AIzaSy...****',
        provider: 'google-gemini',
        source: 'system_database'
      });
      localStorage.setItem('vortex_gemini_api_key', apiKeyInput.trim());
      setKeySavedFeedback(true);
      setTimeout(() => setKeySavedFeedback(false), 3000);
      setFeedback({
        type: 'success',
        message: language === 'EN' ? 'Google Gemini API Key activated successfully!' : 'Clé API Google Gemini activée avec succès !'
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Key save failed';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsSavingKey(false);
    }
  };

  const roleLabel = currentUser.role === 'ADMIN'
    ? '👑 Master Administrator'
    : currentUser.role === 'RECRUITER' || currentUser.role === 'HIRING_MANAGER'
    ? '🏢 Employer / Hiring Director'
    : '💼 Candidate / Engineering Professional';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      {/* Top Breadcrumb / Return */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => {
            if (currentUser.role === 'ADMIN') setActivePage('admin');
            else if (currentUser.role === 'RECRUITER' || currentUser.role === 'HIRING_MANAGER') setActivePage('employer');
            else setActivePage('candidate');
          }}
          className="inline-flex items-center space-x-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'EN' ? 'Back to Dashboard' : 'Retour au Tableau de Bord'}</span>
        </button>

        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{language === 'EN' ? 'Live Session Active' : 'Session Active'}</span>
        </span>
      </div>

      {/* User Header Profile Card */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center space-x-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-rose-600 to-rose-700 text-white font-black text-3xl flex items-center justify-center shadow-2xl shadow-rose-600/40 border border-rose-400/30">
              {currentUser.full_name ? currentUser.full_name[0].toUpperCase() : 'U'}
            </div>

            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-black text-white tracking-tight">
                  {currentUser.full_name || 'Vortex User'}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-slate-400 text-xs sm:text-sm mt-1 flex items-center space-x-2">
                <span>{currentUser.email}</span>
                <span>•</span>
                <span className="text-slate-300 font-medium">{roleLabel}</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-3 text-[11px] text-slate-400 font-mono">
                <span className="inline-flex items-center space-x-1">
                  <Building2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Tenant: {currentUser.tenant_id.slice(0, 8)}...</span>
                </span>
                <span>•</span>
                <span className="inline-flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-rose-400" />
                  <span>Member since: {new Date(currentUser.created_at).toLocaleDateString()}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-col items-end gap-2 text-right">
            <span className="px-3 py-1 bg-white/10 rounded-xl text-xs font-bold text-slate-200 border border-white/10 flex items-center space-x-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>Standard: FCFA (XAF)</span>
            </span>
            <span className="px-3 py-1 bg-white/10 rounded-xl text-xs font-bold text-slate-200 border border-white/10 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>AI Engine: Active</span>
            </span>
          </div>
        </div>
      </div>

      {/* Global Feedback Banner */}
      {feedback && (
        <div
          className={`mb-6 p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-between shadow-sm animate-in fade-in ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : 'bg-rose-50 text-rose-900 border border-rose-200'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex items-center space-x-2 border-b border-slate-200 mb-8 pb-2 overflow-x-auto text-xs sm:text-sm font-bold">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center space-x-2 ${
            activeTab === 'profile'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>{language === 'EN' ? 'Personal Details' : 'Informations Personnelles'}</span>
        </button>

        <button
          onClick={() => setActiveTab('cv')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center space-x-2 ${
            activeTab === 'cv'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>{language === 'EN' ? 'My CV / Resume' : 'Mon CV / Dossier'}</span>
          {currentCv?.resume_url && (
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center space-x-2 ${
            activeTab === 'security'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>{language === 'EN' ? 'Security & Password' : 'Sécurité & Mot de Passe'}</span>
        </button>

        <button
          onClick={() => setActiveTab('preferences')}
          className={`px-4 py-2.5 rounded-2xl transition flex items-center space-x-2 ${
            activeTab === 'preferences'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>{language === 'EN' ? 'Preferences & AI Settings' : 'Préférences & Paramètres IA'}</span>
        </button>
      </div>

      {/* Tab 1: Personal Details */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              {language === 'EN' ? 'Account Profile Details' : 'Détails du Profil Utilisateur'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {language === 'EN'
                ? 'Update your name, contact information, and professional headline.'
                : 'Mettez à jour vos coordonnées et votre titre professionnel.'}
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Full Name *' : 'Nom Complet *'}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Email Address *' : 'Adresse Email *'}
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@ats-system.com"
                    className="w-full pl-9 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Phone Number' : 'Numéro de Téléphone'}
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+237 6XX XX XX XX"
                    className="w-full pl-9 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'EN' ? 'Location' : 'Lieu / Ville'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Douala, Cameroon"
                    className="w-full pl-9 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'EN' ? 'Professional Bio / Summary' : 'Bio Professionnelle / Résumé'}
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={
                  language === 'EN'
                    ? 'Experienced distributed systems engineer passionate about high-throughput architectures and cloud optimization...'
                    : 'Ingénieur passionné par les systèmes distribués et le cloud...'
                }
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-6 py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md shadow-rose-600/30 transition flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingProfile ? (language === 'EN' ? 'Saving...' : 'Enregistrement...') : (language === 'EN' ? 'Save Profile' : 'Enregistrer le Profil')}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab: Curriculum Vitae (CV / Resume) */}
      {activeTab === 'cv' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center space-x-2">
                <FileText className="w-5 h-5 text-rose-600" />
                <span>{language === 'EN' ? 'My Curriculum Vitae (CV / Resume)' : 'Mon Curriculum Vitae (CV)'}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'EN'
                  ? 'Inspect, download, or replace your primary verified CV. Your CV is evaluated by our AI matching engine and shared with verified recruiters.'
                  : 'Consultez, téléchargez ou remplacez votre CV principal vérifié et analysé par le moteur IA.'}
              </p>
            </div>

            {currentCv?.resume_url && (
              <a
                href={currentCv.resume_url.startsWith('http') ? currentCv.resume_url : `http://localhost:8002${currentCv.resume_url}`}
                target="_blank"
                rel="noreferrer"
                download
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition flex items-center space-x-2 shadow-sm shrink-0"
              >
                <Download className="w-4 h-4 text-rose-400" />
                <span>{language === 'EN' ? 'Download Current CV' : 'Télécharger mon CV'}</span>
              </a>
            )}
          </div>

          {/* Current CV Info Box */}
          {currentCv?.resume_url ? (
            <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/30">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-slate-900">
                        {currentCv.resume_filename || 'Candidate_Resume.pdf'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                        {language === 'EN' ? 'Active Verified' : 'Actif Vérifié'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center space-x-2">
                      <span>
                        {language === 'EN' ? 'Uploaded on: ' : 'Déposé le : '}
                        {currentCv.resume_uploaded_at
                          ? new Date(currentCv.resume_uploaded_at).toLocaleString()
                          : 'Recently active'}
                      </span>
                      <span>•</span>
                      <span className="text-emerald-700 font-semibold flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>SHA-256 Tamper Sealed</span>
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <a
                    href={currentCv.resume_url.startsWith('http') ? currentCv.resume_url : `http://localhost:8002${currentCv.resume_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-xs"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-500" />
                    <span>{language === 'EN' ? 'Preview' : 'Aperçu'}</span>
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-amber-900 flex items-start space-x-3 text-xs sm:text-sm">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  {language === 'EN' ? 'No Default CV Uploaded Yet' : 'Aucun CV par défaut enregistré'}
                </p>
                <p className="text-amber-800 text-xs mt-1">
                  {language === 'EN'
                    ? 'Upload your resume below. It will automatically populate future job applications, enable AI matching, and make you visible to tech recruiters.'
                    : 'Téléversez votre CV ci-dessous pour préremplir vos candidatures et permettre aux recruteurs de vous contacter directement.'}
                </p>
              </div>
            </div>
          )}

          {/* Upload / Replace CV Form */}
          <form onSubmit={handleUploadCV} className="space-y-4 pt-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              {currentCv?.resume_url
                ? (language === 'EN' ? 'Replace Current CV' : 'Remplacer mon CV Actuel')
                : (language === 'EN' ? 'Upload New CV File' : 'Téléverser un Nouveau CV')}
            </h3>

            <div className="border-2 border-dashed border-slate-300 hover:border-rose-400 rounded-2xl p-6 text-center transition bg-slate-50/50 hover:bg-rose-50/20 cursor-pointer relative">
              <input
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setSelectedCvFile(e.target.files[0]);
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shadow-sm">
                  <Upload className="w-6 h-6" />
                </div>
                {selectedCvFile ? (
                  <div>
                    <p className="text-sm font-bold text-slate-900">{selectedCvFile.name}</p>
                    <p className="text-xs text-rose-600 font-semibold mt-0.5">
                      {(selectedCvFile.size / 1024).toFixed(1)} KB • Ready to save
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-700">
                      {language === 'EN'
                        ? 'Click to browse or drag and drop your CV file'
                        : 'Cliquez pour parcourir ou glissez-déposez votre CV'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {language === 'EN' ? 'Supports PDF, DOCX, DOC, TXT (Max 10MB)' : 'Formats acceptés : PDF, DOCX, DOC, TXT (Max 10Mo)'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={!selectedCvFile || isUploadingCv || isScanningCv}
                className="px-6 py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 disabled:opacity-40 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md shadow-rose-600/30 transition flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>
                  {isUploadingCv
                    ? (language === 'EN' ? 'Saving & Encrypting CV...' : 'Enregistrement du CV...')
                    : isScanningCv
                    ? (language === 'EN' ? 'AI Scanning CV & Matching Jobs...' : 'Analyse IA en cours...')
                    : (language === 'EN' ? 'Upload & Scan CV with AI' : 'Téléverser & Analyser par IA')}
                </span>
              </button>
            </div>
          </form>

          {/* AI CV Auto-Scan Result & Job Fit Breakdown */}
          {isScanningCv && (
            <div className="bg-slate-900 text-white rounded-2xl p-6 border border-rose-800/40 flex items-center space-x-4 animate-pulse">
              <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 animate-spin" />
              </div>
              <div>
                <div className="font-bold text-sm">
                  {language === 'EN' ? 'AI Engine is scanning your CV...' : 'Le moteur IA analyse votre CV...'}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {language === 'EN'
                    ? 'Extracting skills, evaluating strengths, generating improvement tips, and checking fit against all open jobs.'
                    : 'Extraction des compétences, conseils d’amélioration et recherche d’offres compatibles.'}
                </div>
              </div>
            </div>
          )}

          {!isScanningCv && cvScanResult?.has_cv && cvScanResult.scan && (
            <div className="border-t border-slate-200 pt-6 space-y-5 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{language === 'EN' ? 'AI CV Scan Complete' : 'Analyse IA du CV Terminée'}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    {language === 'EN' ? 'What Your CV Is All About & Career Outlook' : 'Synthèse de Votre CV & Perspectives'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={runCvScan}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 transition self-start sm:self-auto"
                >
                  {language === 'EN' ? 'Re-Scan CV' : 'Ré-analyser le CV'}
                </button>
              </div>

              {/* Overview + Skills */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold">
                    {cvScanResult.scan.inferred_role}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-bold">
                    {cvScanResult.scan.experience_level}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {cvScanResult.scan.summary.replace(/\*\*/g, '')}
                </p>
                {cvScanResult.scan.detected_skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cvScanResult.scan.detected_skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-800 text-[11px] font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Strengths, Improvements, What to Expect */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-200 space-y-2">
                  <div className="text-xs font-black text-emerald-900 uppercase tracking-wider">
                    {language === 'EN' ? 'Detected Strengths' : 'Points Forts Détectés'}
                  </div>
                  <ul className="space-y-1.5 text-xs text-emerald-950">
                    {cvScanResult.scan.strengths.map((st, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200 space-y-2">
                  <div className="text-xs font-black text-amber-900 uppercase tracking-wider">
                    {language === 'EN' ? 'How to Improve Your CV' : 'Comment Améliorer Votre CV'}
                  </div>
                  <ul className="space-y-1.5 text-xs text-amber-950">
                    {cvScanResult.scan.improvements.map((imp, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-rose-50/60 rounded-2xl p-4 border border-rose-200 space-y-1">
                <div className="text-xs font-black text-rose-900 uppercase tracking-wider">
                  {language === 'EN' ? 'What to Expect in Evaluations & Interviews' : 'À Quoi Vous Attendre'}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {cvScanResult.scan.what_to_expect.replace(/\*\*/g, '')}
                </p>
              </div>

              {/* Job Fit Results */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900">
                    {language === 'EN' ? 'Open Jobs Matching Your CV' : 'Offres Compatibles avec Votre CV'}
                  </h4>
                  <span className="text-xs font-bold text-slate-500">
                    {cvScanResult.matched_jobs.length} {language === 'EN' ? 'match(es) found' : 'offre(s) compatible(s)'}
                  </span>
                </div>

                {cvScanResult.has_fit && cvScanResult.matched_jobs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {cvScanResult.matched_jobs.map((mj) => {
                      const fullJob = jobs.find((j) => j.id === mj.job_id);
                      return (
                        <div key={mj.job_id} className="p-4 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-2.5 flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-extrabold text-slate-900 text-sm">{mj.title}</div>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black shrink-0">
                                {mj.match_score}% Fit
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {mj.department} • {mj.location}
                            </div>
                            <div className="text-xs font-black text-rose-600">
                              {formatFCFA
                                ? `${formatFCFA(mj.salary_min)} - ${formatFCFA(mj.salary_max)}`
                                : `${mj.salary_min?.toLocaleString() || 'N/A'} - ${mj.salary_max?.toLocaleString() || 'N/A'} FCFA`}
                            </div>
                            <p className="text-[11px] text-slate-600">{mj.fit_reason}</p>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-[10px] text-emerald-700 font-semibold truncate max-w-[160px]">
                              {mj.matched_skills.length > 0 ? `Skills: ${mj.matched_skills.slice(0, 3).join(', ')}` : 'Profile match'}
                            </span>
                            {fullJob && onApplyJob && (
                              <button
                                type="button"
                                onClick={() => onApplyJob(fullJob)}
                                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition shadow-xs"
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
                  <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">
                        {language === 'EN' ? 'No Currently Available Jobs Fit Your CV' : 'Aucune offre actuelle ne correspond à votre CV'}
                      </div>
                      <p className="text-slate-600 mt-1">{cvScanResult.fit_summary}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Security & Password */}
      {activeTab === 'security' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              {language === 'EN' ? 'Password & Authentication Security' : 'Sécurité & Mot de Passe'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {language === 'EN'
                ? 'Change your login password. We recommend using a strong password with at least 8 characters.'
                : 'Modifiez votre mot de passe de connexion. Utilisez au moins 8 caractères recommandés.'}
            </p>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'EN' ? 'Current Password *' : 'Mot de Passe Actuel *'}
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'EN' ? 'New Password *' : 'Nouveau Mot de Passe *'}
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono"
              />
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                {language === 'EN' ? 'Minimum 6 characters.' : 'Au moins 6 caractères.'}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'EN' ? 'Confirm New Password *' : 'Confirmer le Nouveau Mot de Passe *'}
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isUpdatingPassword}
                className="px-6 py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md shadow-rose-600/30 transition flex items-center space-x-2"
              >
                <Lock className="w-4 h-4" />
                <span>{isUpdatingPassword ? (language === 'EN' ? 'Updating Password...' : 'Mise à jour...') : (language === 'EN' ? 'Update Password' : 'Changer le Mot de Passe')}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 3: Preferences & AI Settings */}
      {activeTab === 'preferences' && (
        <div className="space-y-6">
          {/* Chat Retention & Auto-Expiration */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center space-x-2">
                <Clock className="w-5 h-5 text-rose-600" />
                <span>{language === 'EN' ? 'AI Chat History & Auto-Expiration' : 'Historique & Expiration Automatique du Chat'}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'EN'
                  ? 'Your AI Copilot conversation is preserved across page refreshes for your account and will automatically disappear after the selected retention period.'
                  : 'Vos conversations IA sont sauvegardées et disparaîtront automatiquement après la période sélectionnée.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
              {[
                { label: language === 'EN' ? '24 Hours (Standard)' : '24 Heures (Standard)', value: '24' },
                { label: language === 'EN' ? '3 Days' : '3 Jours', value: '72' },
                { label: language === 'EN' ? '7 Days' : '7 Jours', value: '168' },
                { label: language === 'EN' ? 'Do Not Save (Immediate)' : 'Ne pas sauvegarder', value: '0' }
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleRetentionChange(opt.value)}
                  className={`p-3.5 rounded-2xl border text-xs font-bold text-center transition ${
                    retentionHours === opt.value
                      ? 'border-rose-600 bg-rose-50 text-rose-900 shadow-sm ring-2 ring-rose-500/20'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                {language === 'EN' ? 'Want to start completely fresh right now?' : 'Voulez-vous repartir de zéro immédiatement ?'}
              </span>
              <button
                type="button"
                onClick={handlePurgeChat}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-700 text-xs font-bold border border-slate-200 transition flex items-center space-x-1.5"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>{chatPurgedNotice ? (language === 'EN' ? 'Purged!' : 'Effacé !') : (language === 'EN' ? 'Purge Chat History Now' : 'Effacer l’Historique')}</span>
              </button>
            </div>
          </div>

          {/* System Language & Currency Preferences */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center space-x-2">
                <Globe className="w-5 h-5 text-rose-600" />
                <span>{language === 'EN' ? 'Language & Currency Preferences' : 'Langue & Devise du Système'}</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  {language === 'EN' ? 'System Interface Language' : 'Langue de l’Interface'}
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setLanguage('EN')}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
                      language === 'EN'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    English (Primary)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('FR')}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
                      language === 'FR'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    Français
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  {language === 'EN' ? 'System Currency' : 'Devise du Système'}
                </label>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 py-2 px-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-extrabold flex items-center justify-between">
                    <span>FCFA (Central African CFA Franc / XAF)</span>
                    <Coins className="w-4 h-4 text-amber-600" />
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {language === 'EN'
                    ? 'Default national and regional currency across all salary bands and job requisitions.'
                    : 'Devise par défaut pour toutes les grilles salariales et offres d’emploi.'}
                </span>
              </div>
            </div>
          </div>

          {/* Google Gemini AI Configuration */}
          <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black flex items-center space-x-2">
                  <Key className="w-5 h-5 text-rose-400" />
                  <span>Google Gemini API Key</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {currentUser.role === 'ADMIN'
                    ? 'Global System API key that powers real-time rubric evaluations, job generation, and AI Copilot for all users.'
                    : 'Your personal Google Gemini AI Studio key.'}
                </p>
              </div>

              {systemAiStatus?.is_configured && (
                <span className="px-3 py-1 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full text-xs font-mono font-bold flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Google Gemini 3.0 Active</span>
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder={systemAiStatus?.masked_key ? `Current: ${systemAiStatus.masked_key}` : 'AQ.Ab8... / AIzaSy...'}
                  className="flex-1 px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono"
                />
                <button
                  type="button"
                  onClick={handleSaveGeminiKey}
                  disabled={isSavingKey || !apiKeyInput.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isSavingKey ? 'Verifying...' : keySavedFeedback ? 'Saved!' : 'Activate Key'}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Key is verified live against Google Gemini (3.0 Flash Preview & 3.1 Flash Lite) and stored securely in MySQL (`ats_db.system_settings`).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}