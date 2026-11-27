'use client';

import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  MessageSquare,
  Download,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  RefreshCw
} from 'lucide-react';
import {
  searchCandidatesWithAI,
  CandidateSearchResponse
} from '../lib/api';

interface AICandidateSearchPanelProps {
  language: 'EN' | 'FR';
  onOpenDirectChatWithUser?: (user: { id: string; name: string; role: string }) => void;
}

export default function AICandidateSearchPanel({
  language,
  onOpenDirectChatWithUser
}: AICandidateSearchPanelProps) {
  const [query, setQuery] = useState('');
  const [minScore, setMinScore] = useState<number>(35);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<CandidateSearchResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const spec = (overrideQuery ?? query).trim();
    if (!spec) {
      setErrorMsg(language === 'EN' ? 'Please enter the candidate specifications you are looking for.' : 'Veuillez saisir vos critères de recherche.');
      return;
    }
    setIsSearching(true);
    setErrorMsg(null);
    try {
      const res = await searchCandidatesWithAI(spec, minScore);
      setSearchResult(res);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setIsSearching(false);
    }
  };

  const presets = [
    'Python, FastAPI, Docker, PostgreSQL, REST API',
    'Next.js, React, TypeScript, Tailwind CSS',
    'Machine Learning, PyTorch, NLP, LLM, Python'
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rose-600" />
            <span>{language === 'EN' ? 'AI Talent Headhunter' : 'Chasseur de Têtes IA'}</span>
          </div>
          <h3 className="font-extrabold text-slate-900 text-lg">
            {language === 'EN'
              ? 'AI Candidate Search by Specifications'
              : 'Recherche de Candidats par Spécifications IA'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'EN'
              ? 'Describe the skills, role, or stack you need. The AI scans all registered candidate CVs, ranks the best matches, and lets you start a chat immediately.'
              : 'Décrivez le profil recherché. L’IA analyse tous les CV inscrits, classe les meilleurs profils et vous permet de démarrer un chat immédiatement.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                language === 'EN'
                  ? 'e.g. Senior Python FastAPI developer with Docker, PostgreSQL, and Cloud experience...'
                  : 'ex: Développeur Senior Python FastAPI avec Docker et PostgreSQL...'
              }
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <select
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 focus:outline-none"
            title="Minimum AI match score"
          >
            <option value={25}>Min Fit: 25%+</option>
            <option value={35}>Min Fit: 35%+</option>
            <option value={50}>Min Fit: 50%+</option>
            <option value={70}>Min Fit: 70%+ (Strict)</option>
          </select>

          <button
            type="submit"
            disabled={isSearching}
            className="px-6 py-3 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-md shadow-rose-600/25 transition flex items-center justify-center space-x-2 shrink-0"
          >
            {isSearching ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{language === 'EN' ? 'Scanning CVs...' : 'Analyse en cours...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{language === 'EN' ? 'Scan Candidates' : 'Rechercher avec IA'}</span>
              </>
            )}
          </button>
        </div>

        {/* Quick Preset Chips */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="text-slate-400 font-semibold">
            {language === 'EN' ? 'Quick Specs:' : 'Exemples :'}
          </span>
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setQuery(p);
                handleSearch(undefined, p);
              }}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 transition font-medium"
            >
              {p}
            </button>
          ))}
        </div>
      </form>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Search Results */}
      {searchResult && (
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 flex items-center space-x-1.5">
              <UserCheck className="w-4 h-4 text-rose-600" />
              <span>{searchResult.summary}</span>
            </span>
            <span className="text-slate-400 font-mono">
              Scanned {searchResult.total_scanned} candidate(s)
            </span>
          </div>

          {searchResult.matches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {searchResult.matches.map((cand) => (
                <div
                  key={cand.user_id}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white transition shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-sm">{cand.full_name}</h4>
                        <div className="text-xs text-rose-600 font-semibold">{cand.title}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{cand.email}</div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-black shrink-0 ${
                          cand.match_score >= 75
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : cand.match_score >= 50
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {cand.match_score}% Match
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-xl border border-slate-100">
                      {cand.cv_summary}
                    </p>

                    <div className="text-[11px] text-slate-700 flex items-start space-x-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{cand.ai_rationale}</span>
                    </div>

                    {cand.matched_keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {cand.matched_keywords.map((kw) => (
                          <span
                            key={kw}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold"
                          >
                            ✓ {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                    {cand.resume_url ? (
                      <a
                        href={cand.resume_url.startsWith('http') ? cand.resume_url : `http://localhost:8002${cand.resume_url}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold inline-flex items-center space-x-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{language === 'EN' ? 'View CV' : 'Voir CV'}</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">
                        {language === 'EN' ? 'No CV file attached' : 'Pas de fichier CV'}
                      </span>
                    )}

                    <button
                      onClick={() =>
                        onOpenDirectChatWithUser?.({
                          id: cand.user_id,
                          name: cand.full_name,
                          role: 'CANDIDATE'
                        })
                      }
                      className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-sm inline-flex items-center space-x-1.5 transition"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{language === 'EN' ? 'Start Chat' : 'Démarrer le Chat'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                {language === 'EN'
                  ? 'No candidates matched those exact specifications. Try lowering the minimum fit threshold or broadening your keywords.'
                  : 'Aucun candidat ne correspond exactement à ces critères. Essayez d’élargir vos mots-clés.'}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
