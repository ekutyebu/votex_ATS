'use client';

import React, { useState } from 'react';
import { X, Building2 } from 'lucide-react';

interface CreateTenantModalProps {
  onClose: () => void;
  onSubmit: (name: string, domain?: string) => Promise<void>;
  language: 'EN' | 'FR';
}

export default function CreateTenantModal({
  onClose,
  onSubmit,
  language
}: CreateTenantModalProps) {
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    try {
      await onSubmit(name.trim(), domain.trim() || undefined);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold">
              <Building2 className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">
              {language === 'EN' ? 'Register New Company Tenant' : 'Enregistrer une Nouvelle Entreprise'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {language === 'EN' ? 'Company Name *' : 'Nom de l’Entreprise *'}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Douala Cloud Innovations"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {language === 'EN' ? 'Custom Domain (Optional)' : 'Domaine Web (Optionnel)'}
            </label>
            <input
              type="text"
              placeholder="doualacloud.cm"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
            >
              {isSubmitting ? 'Registering...' : language === 'EN' ? 'Create Company Tenant' : 'Créer l’Entreprise'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
