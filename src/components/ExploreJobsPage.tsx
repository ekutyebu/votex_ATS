'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  MapPin,
  Building2,
  Briefcase,
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { JobRequisition, User } from '../lib/api';

interface ExploreJobsPageProps {
  jobs: JobRequisition[];
  currentUser: User | null;
  language: 'EN' | 'FR';
  openApplyModal: (job: JobRequisition) => void;
  openLoginModal: () => void;
  formatFCFA: (amount?: number | null) => string;
}

export default function ExploreJobsPage({
  jobs,
  currentUser,
  language,
  openApplyModal,
  openLoginModal,
  formatFCFA
}: ExploreJobsPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedExp, setSelectedExp] = useState('All');

  const departments = ['All', 'Engineering', 'Architecture', 'DevOps & Cloud', 'Product & Design', 'Data & AI'];
  const locations = ['All', 'Douala, Cameroon', 'Yaoundé, Cameroon', 'Remote'];
  const expLevels = ['All', 'Junior', 'Mid', 'Senior', 'Lead'];

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const isOpen = job.status === 'OPEN';
      const matchesSearch =
        searchTerm.trim() === '' ||
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (job.description && job.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (job.department && job.department.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesDept = selectedDept === 'All' || (job.department && job.department.toLowerCase().includes(selectedDept.toLowerCase()));
      const matchesLoc = selectedLocation === 'All' || (job.location && job.location.toLowerCase().includes(selectedLocation.toLowerCase()));
      const matchesExp = selectedExp === 'All' || (job.experience_level && job.experience_level.toLowerCase().includes(selectedExp.toLowerCase()));

      return isOpen && matchesSearch && matchesDept && matchesLoc && matchesExp;
    });
  }, [jobs, searchTerm, selectedDept, selectedLocation, selectedExp]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedDept('All');
    setSelectedLocation('All');
    setSelectedExp('All');
  };

  return (
    <div className="space-y-8 py-4 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl border border-rose-900/40 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-semibold border border-rose-500/30">
            <Briefcase className="w-3.5 h-3.5 text-rose-400" />
            <span>{language === 'EN' ? 'Upwork/Fiverr Inspired Marketplace' : 'Marché de Talents Type Upwork/Fiverr'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            {language === 'EN' ? 'Explore Open Requisitions' : 'Découvrez les Offres Disponibles'}
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm">
            {language === 'EN'
              ? 'Browse verified job requisitions across Cameroon and worldwide. Apply with blind AI screening and transparent FCFA compensation bands.'
              : 'Consultez les offres vérifiées au Cameroun et à l’international. Postulez avec un screening IA impartial et des grilles salariales en FCFA.'}
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={language === 'EN' ? 'Search job title, skills, or keywords...' : 'Rechercher par titre, compétences...'}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Department */}
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? (language === 'EN' ? 'All Departments' : 'Tous les Départements') : dept}
                </option>
              ))}
            </select>

            {/* Location */}
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'All' ? (language === 'EN' ? 'All Locations' : 'Toutes les Villes') : loc}
                </option>
              ))}
            </select>

            {/* Experience */}
            <select
              value={selectedExp}
              onChange={(e) => setSelectedExp(e.target.value)}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
            >
              {expLevels.map((exp) => (
                <option key={exp} value={exp}>
                  {exp === 'All' ? (language === 'EN' ? 'All Levels' : 'Tous Niveaux') : exp}
                </option>
              ))}
            </select>

            {(searchTerm || selectedDept !== 'All' || selectedLocation !== 'All' || selectedExp !== 'All') && (
              <button
                onClick={clearFilters}
                className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition flex items-center space-x-1"
                title="Clear Filters"
              >
                <X className="w-3.5 h-3.5" />
                <span>{language === 'EN' ? 'Reset' : 'Réinitialiser'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <div>
            {language === 'EN'
              ? `Showing ${filteredJobs.length} open position${filteredJobs.length === 1 ? '' : 's'}`
              : `Affichage de ${filteredJobs.length} offre${filteredJobs.length === 1 ? '' : 's'} disponible${filteredJobs.length === 1 ? '' : 's'}`}
          </div>
          <div className="text-rose-600 font-bold">
            {language === 'EN' ? 'Currency: Central African CFA Franc (FCFA)' : 'Devise : Franc CFA d’Afrique Centrale (FCFA)'}
          </div>
        </div>
      </div>

      {/* Job Cards Grid */}
      {filteredJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:border-rose-400 hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg leading-snug hover:text-rose-600 transition">
                      {job.title}
                    </h3>
                    <div className="flex items-center space-x-2 text-xs text-slate-500 mt-1">
                      <span className="font-semibold text-slate-800">{job.department || 'Engineering'}</span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-rose-500" />
                        <span>{job.location || 'Douala, Cameroon / Remote'}</span>
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider shrink-0">
                    {job.employment_type}
                  </span>
                </div>

                <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">
                  {job.description}
                </p>

                {/* AI Rubric Chips */}
                {job.rubric?.criteria && job.rubric.criteria.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {language === 'EN' ? 'AI Evaluation Rubric Criteria' : 'Critères d’Évaluation par l’IA'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {job.rubric.criteria.map((c, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 text-[10px] font-semibold border border-rose-100"
                        >
                          {c.name} ({(c.weight * 100).toFixed(0)}%)
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Card Footer with Salary and Apply Button */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {language === 'EN' ? 'Salary Band (FCFA)' : 'Grille Salariale (FCFA)'}
                  </div>
                  <div className="text-sm sm:text-base font-black text-rose-600">
                    {formatFCFA(job.salary_min)} - {formatFCFA(job.salary_max)}
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!currentUser) {
                      openLoginModal();
                    } else {
                      openApplyModal(job);
                    }
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 transition flex items-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-rose-200" />
                  <span>
                    {currentUser
                      ? language === 'EN'
                        ? 'Apply Now'
                        : 'Postuler'
                      : language === 'EN'
                      ? 'Sign In to Apply'
                      : 'Connexion pour Postuler'}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            {language === 'EN' ? 'No matching positions found' : 'Aucune offre correspondante'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {language === 'EN'
              ? 'Try adjusting your search criteria or clearing your filters to explore more opportunities.'
              : 'Essayez d’ajuster vos filtres de recherche pour explorer davantage d’opportunités.'}
          </p>
          <button
            onClick={clearFilters}
            className="px-4 py-2 bg-rose-600 text-white font-bold text-xs rounded-xl hover:bg-rose-700 transition"
          >
            {language === 'EN' ? 'Clear All Filters' : 'Réinitialiser les Filtres'}
          </button>
        </div>
      )}
    </div>
  );
}
