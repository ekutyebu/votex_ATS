'use client';

import React, { useState } from 'react';
import { X, Sparkles, UploadCloud } from 'lucide-react';
import { JobRequisition, User } from '../lib/api';

interface ApplyModalProps {
  job: JobRequisition;
  currentUser: User | null;
  onClose: () => void;
  onSubmit: (formData: FormData) => Promise<void>;
  language: 'EN' | 'FR';
  formatFCFA: (amount?: number | null) => string;
}

export default function ApplyModal({
  job,
  currentUser,
  onClose,
  onSubmit,
  language,
  formatFCFA
}: ApplyModalProps) {
  const [candidateName, setCandidateName] = useState(currentUser?.full_name || 'Alex Rivera');
  const [candidateEmail, setCandidateEmail] = useState(currentUser?.email || 'alex.dev@gmail.com');
  const [candidatePhone, setCandidatePhone] = useState('+237 690 12 34 56');
  const [candidateCover, setCandidateCover] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile) {
      setErrorMsg(
        language === 'EN'
          ? 'Please attach your CV (.pdf, .docx, or .txt).'
          : 'Veuillez joindre votre CV (.pdf, .docx, ou .txt).'
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append('candidate_name', candidateName);
      formData.append('candidate_email', candidateEmail);
      if (candidatePhone) formData.append('candidate_phone', candidatePhone);
      if (candidateCover) formData.append('cover_letter', candidateCover);
      formData.append('resume', resumeFile);

      await onSubmit(formData);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Submission failed';
      setErrorMsg(msg);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">
              {language === 'EN' ? 'Applying to Position:' : 'Candidature au Poste :'}
            </span>
            <h3 className="font-black text-slate-900 text-lg leading-snug">{job.title}</h3>
            <div className="text-xs text-rose-700 font-bold mt-0.5">
              {language === 'EN' ? 'Compensation Band:' : 'Rémunération :'} {formatFCFA(job.salary_min)} - {formatFCFA(job.salary_max)}
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 text-rose-700 rounded-xl text-xs border border-rose-200 font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {language === 'EN' ? 'Full Name *' : 'Nom Complet *'}
            </label>
            <input
              type="text"
              required
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {language === 'EN' ? 'Email Address *' : 'Adresse Email *'}
              </label>
              <input
                type="email"
                required
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {language === 'EN' ? 'Phone Number' : 'Téléphone'}
              </label>
              <input
                type="tel"
                value={candidatePhone}
                onChange={(e) => setCandidatePhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {language === 'EN' ? 'Cover Letter / Elevator Pitch' : 'Motivation / Pitch de Présentation'}
            </label>
            <textarea
              rows={3}
              placeholder={language === 'EN' ? 'Why your engineering background matches this role...' : 'Pourquoi votre profil correspond à cette offre...'}
              value={candidateCover}
              onChange={(e) => setCandidateCover(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {language === 'EN' ? 'Upload Resume (.pdf, .docx, .txt) *' : 'Téléversez votre CV (.pdf, .docx, .txt) *'}
            </label>
            <input
              type="file"
              required
              accept=".pdf,.docx,.doc,.txt"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setResumeFile(e.target.files[0]);
                }
              }}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100"
            />
            {resumeFile && (
              <div className="text-[11px] text-rose-600 font-semibold mt-1">
                ✓ {resumeFile.name} ({(resumeFile.size / 1024).toFixed(1)} KB)
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50"
            >
              {language === 'EN' ? 'Cancel' : 'Annuler'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/30 transition flex items-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-200" />
              <span>{isSubmitting ? 'Submitting Application...' : language === 'EN' ? 'Submit Application' : 'Envoyer ma Candidature'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
