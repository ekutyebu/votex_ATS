'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Plus,
  Lock,
  CheckCircle2,
  AlertCircle,
  Clock,
  Briefcase,
  User as UserIcon,
  Search,
  RotateCcw,
  Check,
  Building2,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import {
  User,
  DirectConversation,
  DirectMessage,
  createDirectConversation,
  getDirectConversations,
  getDirectMessages,
  sendDirectMessage,
  closeDirectConversation
} from '../lib/api';

interface DirectChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  language: 'EN' | 'FR';
  initialRecipient?: {
    id: string;
    name: string;
    role: string;
    jobId?: string;
    jobTitle?: string;
  } | null;
  allUsers?: Array<{ id: string; full_name?: string; email: string; role: string }>;
  onUnreadChange?: () => void;
}

export default function DirectChatModal({
  isOpen,
  onClose,
  currentUser,
  language,
  initialRecipient,
  allUsers = [],
  onUnreadChange
}: DirectChatModalProps) {
  const [conversations, setConversations] = useState<DirectConversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<DirectConversation | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // New Thread Form State
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newRecipientId, setNewRecipientId] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newInitialMsg, setNewInitialMsg] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isCandidate = currentUser?.role === 'CANDIDATE';
  const isRecruiterOrAdmin = currentUser?.role === 'RECRUITER' || currentUser?.role === 'ADMIN' || currentUser?.role === 'HIRING_MANAGER';

  // Load conversations
  const loadConversations = async () => {
    if (!currentUser) return;
    setLoadingConvs(true);
    try {
      const data = await getDirectConversations(currentUser.id);
      setConversations(data);
      if (onUnreadChange) onUnreadChange();
      // If we already had a selected conversation, refresh its record
      if (selectedConv) {
        const refreshed = data.find((c) => c.id === selectedConv.id);
        if (refreshed) setSelectedConv(refreshed);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoadingConvs(false);
    }
  };

  // Load messages for a conversation
  const loadMessages = async (convId: string) => {
    if (!currentUser) return;
    setLoadingMessages(true);
    try {
      const data = await getDirectMessages(convId, currentUser.id);
      setMessages(data);
      if (onUnreadChange) onUnreadChange();
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    if (isOpen && currentUser) {
      loadConversations();
    }
  }, [isOpen, currentUser?.id]);

  // Handle auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // If initial recipient was passed from another screen (e.g. from candidate card)
  useEffect(() => {
    if (initialRecipient && isOpen && isRecruiterOrAdmin) {
      setIsCreatingNew(true);
      setNewRecipientId(initialRecipient.id);
      setNewSubject(initialRecipient.jobTitle ? `Application Inquiry: ${initialRecipient.jobTitle}` : `Direct Communication`);
      setNewJobTitle(initialRecipient.jobTitle || '');
    }
  }, [initialRecipient, isOpen]);

  // When selected conversation changes
  const handleSelectConv = (conv: DirectConversation) => {
    setSelectedConv(conv);
    setIsCreatingNew(false);
    loadMessages(conv.id);
  };

  // Handle sending a message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedConv || !currentUser) return;

    const text = messageInput.trim();
    setMessageInput('');
    setIsSending(true);

    try {
      const newMsg = await sendDirectMessage(selectedConv.id, {
        sender_id: currentUser.id,
        sender_name: currentUser.full_name || currentUser.email,
        sender_role: currentUser.role,
        message: text
      });
      setMessages((prev) => [...prev, newMsg]);
      loadConversations();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send message';
      alert(msg);
    } finally {
      setIsSending(false);
    }
  };

  // Handle closing a conversation
  const handleCloseConversation = async (convId: string) => {
    if (!currentUser) return;
    const confirmClose = window.confirm(
      language === 'EN'
        ? 'Are you sure you want to close this conversation? Chat history remains visible, but no new messages can be posted to this thread.'
        : 'Êtes-vous sûr de vouloir clore cette discussion ? L’historique reste visible mais le fil sera archivé.'
    );
    if (!confirmClose) return;

    try {
      const updated = await closeDirectConversation(convId, currentUser.id, currentUser.role);
      setSelectedConv(updated);
      loadConversations();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to close conversation';
      alert(msg);
    }
  };

  // Handle creating a new conversation
  const handleCreateNewConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newRecipientId || !newSubject.trim() || !newInitialMsg.trim()) {
      setFormError(language === 'EN' ? 'Please fill in all required fields.' : 'Veuillez remplir tous les champs obligatoires.');
      return;
    }

    const recipient = allUsers.find((u) => u.id === newRecipientId);
    if (!recipient) {
      setFormError('Invalid recipient selected.');
      return;
    }

    setIsSending(true);
    setFormError(null);

    try {
      const newConv = await createDirectConversation({
        tenant_id: currentUser.tenant_id,
        initiator_id: currentUser.id,
        initiator_name: currentUser.full_name || currentUser.email,
        initiator_role: currentUser.role,
        recipient_id: recipient.id,
        recipient_name: recipient.full_name || recipient.email,
        recipient_role: recipient.role,
        subject: newSubject.trim(),
        job_title: newJobTitle.trim() || undefined,
        initial_message: newInitialMsg.trim()
      });

      setIsCreatingNew(false);
      setNewRecipientId('');
      setNewSubject('');
      setNewJobTitle('');
      setNewInitialMsg('');
      setSelectedConv(newConv);
      loadConversations();
      loadMessages(newConv.id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create conversation';
      setFormError(msg);
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) return null;

  const filteredConvs = conversations.filter((c) => {
    const query = searchQuery.toLowerCase();
    const otherName = c.initiator_id === currentUser?.id ? c.recipient_name : c.initiator_name;
    const subject = c.subject || '';
    const jobTitle = c.job_title || '';
    return otherName.toLowerCase().includes(query) || subject.toLowerCase().includes(query) || jobTitle.toLowerCase().includes(query);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-5xl h-[88vh] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-600 to-rose-700 flex items-center justify-center shadow-lg shadow-rose-600/30">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                  {language === 'EN' ? 'Direct Messages & Recruiter Chat' : 'Messagerie Directe Recruteurs & Candidats'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  {currentUser?.role}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'EN'
                  ? 'Bilateral communications for technical talent acquisition and interview scheduling.'
                  : 'Échanges bilatéraux directs pour le recrutement technique et la planification d’entretiens.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Left sidebar + Right chat pane */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-50">
          {/* Left Column: Conversations List */}
          <div className="w-full md:w-80 lg:w-96 border-r border-slate-200 bg-white flex flex-col shrink-0">
            {/* Action Bar & Search */}
            <div className="p-3.5 border-b border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                  {language === 'EN' ? 'Inbox & Conversations' : 'Boîte de Réception'}
                </span>

                {isRecruiterOrAdmin && (
                  <button
                    onClick={() => {
                      setIsCreatingNew(true);
                      setSelectedConv(null);
                    }}
                    className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{language === 'EN' ? 'New Message' : 'Nouveau Message'}</span>
                  </button>
                )}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'EN' ? 'Search contacts or roles...' : 'Rechercher un contact ou poste...'}
                  className="w-full pl-9 pr-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                />
              </div>
            </div>

            {/* Threads List */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {loadingConvs ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  {language === 'EN' ? 'Loading conversations...' : 'Chargement des conversations...'}
                </div>
              ) : filteredConvs.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-slate-700">
                    {language === 'EN' ? 'No conversations found' : 'Aucune conversation'}
                  </p>
                  <p className="text-[11px] text-slate-400 leading-relaxed max-w-xs mx-auto">
                    {isCandidate
                      ? (language === 'EN'
                          ? 'Recruiters and admins will reach out to you directly regarding your applications. Your conversation threads will appear here.'
                          : 'Les recruteurs et administrateurs vous contacteront directement. Vos messages apparaîtront ici.')
                      : (language === 'EN'
                          ? 'Click "+ New Message" above to initiate a direct conversation with any candidate.'
                          : 'Cliquez sur "+ Nouveau Message" pour contacter un candidat.')}
                  </p>
                </div>
              ) : (
                filteredConvs.map((conv) => {
                  const isInitiator = conv.initiator_id === currentUser?.id;
                  const partnerName = isInitiator ? conv.recipient_name : conv.initiator_name;
                  const partnerRole = isInitiator ? conv.recipient_role : conv.initiator_role;
                  const isSelected = selectedConv?.id === conv.id;
                  const hasUnread = (conv.unread_count || 0) > 0;

                  return (
                    <div
                      key={conv.id}
                      onClick={() => handleSelectConv(conv)}
                      className={`p-3.5 cursor-pointer transition flex items-start space-x-3 ${
                        isSelected
                          ? 'bg-rose-50/70 border-l-4 border-rose-600'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-900 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                        {partnerName ? partnerName[0].toUpperCase() : 'U'}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900 truncate">
                            {partnerName}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(conv.last_message_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        </div>

                        <div className="flex items-center space-x-1.5 mt-0.5">
                          <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-bold bg-slate-100 text-slate-700">
                            {partnerRole}
                          </span>
                          {conv.job_title && (
                            <span className="text-[10px] text-slate-500 truncate max-w-[130px]">
                              • {conv.job_title}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 truncate mt-1 font-medium">
                          {conv.last_message || conv.subject}
                        </p>

                        <div className="flex items-center justify-between mt-1.5">
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              conv.status === 'OPEN'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {conv.status === 'OPEN' ? 'ACTIVE' : 'ARCHIVED'}
                          </span>

                          {hasUnread && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                              {conv.unread_count} new
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Active Conversation or New Message Form */}
          <div className="flex-1 flex flex-col bg-slate-50">
            {isCreatingNew ? (
              /* Create New Conversation View */
              <div className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-xl mx-auto bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-black text-slate-900 text-base flex items-center space-x-2">
                      <Plus className="w-5 h-5 text-rose-600" />
                      <span>{language === 'EN' ? 'Start Direct Chat with Candidate' : 'Démarrer une Discussion Directe'}</span>
                    </h3>
                    <button
                      onClick={() => setIsCreatingNew(false)}
                      className="text-xs font-bold text-slate-400 hover:text-slate-600"
                    >
                      {language === 'EN' ? 'Cancel' : 'Annuler'}
                    </button>
                  </div>

                  {formError && (
                    <div className="p-3 bg-rose-50 text-rose-900 border border-rose-200 rounded-xl text-xs flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <form onSubmit={handleCreateNewConversation} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {language === 'EN' ? 'Select Candidate / Recipient *' : 'Sélectionner le Destinataire *'}
                      </label>
                      <select
                        value={newRecipientId}
                        onChange={(e) => setNewRecipientId(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
                      >
                        <option value="">{language === 'EN' ? '-- Select a candidate --' : '-- Choisir un candidat --'}</option>
                        {allUsers
                          .filter((u) => u.id !== currentUser?.id)
                          .map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.full_name || u.email} ({u.role}) • {u.email}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {language === 'EN' ? 'Subject / Thread Title *' : 'Objet du Message *'}
                      </label>
                      <input
                        type="text"
                        value={newSubject}
                        onChange={(e) => setNewSubject(e.target.value)}
                        placeholder="e.g. Technical Interview Invitation: Senior Cloud Engineer"
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {language === 'EN' ? 'Referenced Job Requisition (Optional)' : 'Poste Associé (Optionnel)'}
                      </label>
                      <input
                        type="text"
                        value={newJobTitle}
                        onChange={(e) => setNewJobTitle(e.target.value)}
                        placeholder="e.g. Senior Fullstack Engineer (FCFA 25M)"
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {language === 'EN' ? 'Initial Direct Message *' : 'Premier Message *'}
                      </label>
                      <textarea
                        rows={4}
                        value={newInitialMsg}
                        onChange={(e) => setNewInitialMsg(e.target.value)}
                        placeholder={
                          language === 'EN'
                            ? 'Hello! We reviewed your application and verified credentials on Vortex ATS. We are delighted to invite you for an interview...'
                            : 'Bonjour ! Nous avons examiné votre candidature sur Vortex ATS et serions ravis d’échanger avec vous...'
                        }
                        className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>

                    <div className="pt-2 flex justify-end space-x-2">
                      <button
                        type="button"
                        onClick={() => setIsCreatingNew(false)}
                        className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100"
                      >
                        {language === 'EN' ? 'Cancel' : 'Annuler'}
                      </button>
                      <button
                        type="submit"
                        disabled={isSending}
                        className="px-5 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/30 transition flex items-center space-x-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isSending ? (language === 'EN' ? 'Sending...' : 'Envoi...') : (language === 'EN' ? 'Send Invitation' : 'Envoyer le Message')}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : selectedConv ? (
              /* Active Conversation Chat Window */
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Active Chat Header */}
                <div className="bg-white px-6 py-3.5 border-b border-slate-200 flex items-center justify-between shrink-0 shadow-xs">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-bold flex items-center justify-center shadow-xs">
                      {selectedConv.initiator_id === currentUser?.id
                        ? (selectedConv.recipient_name ? selectedConv.recipient_name[0].toUpperCase() : 'U')
                        : (selectedConv.initiator_name ? selectedConv.initiator_name[0].toUpperCase() : 'U')}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-black text-sm text-slate-900">
                          {selectedConv.initiator_id === currentUser?.id ? selectedConv.recipient_name : selectedConv.initiator_name}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-100 text-slate-700">
                          {selectedConv.initiator_id === currentUser?.id ? selectedConv.recipient_role : selectedConv.initiator_role}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            selectedConv.status === 'OPEN'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {selectedConv.status === 'OPEN' ? 'ACTIVE CHAT' : 'CLOSED / ARCHIVED'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium truncate max-w-md">
                        {selectedConv.subject} {selectedConv.job_title && `• ${selectedConv.job_title}`}
                      </p>
                    </div>
                  </div>

                  {/* Header Actions */}
                  <div className="flex items-center space-x-2">
                    {isRecruiterOrAdmin && selectedConv.status === 'OPEN' && (
                      <button
                        onClick={() => handleCloseConversation(selectedConv.id)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 rounded-xl text-xs font-bold transition border border-slate-200"
                        title="Close conversation (history is preserved)"
                      >
                        {language === 'EN' ? 'Close Conversation' : 'Clore la Discussion'}
                      </button>
                    )}

                    {isRecruiterOrAdmin && selectedConv.status === 'CLOSED' && (
                      <button
                        onClick={() => {
                          setIsCreatingNew(true);
                          setNewRecipientId(selectedConv.initiator_id === currentUser?.id ? selectedConv.recipient_id : selectedConv.initiator_id);
                          setNewSubject(`Follow-up: ${selectedConv.subject}`);
                          setNewJobTitle(selectedConv.job_title || '');
                        }}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center space-x-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{language === 'EN' ? 'Start New Thread' : 'Nouveau Fil'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Messages Scroll Area */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                  {loadingMessages ? (
                    <div className="text-center text-xs text-slate-400 py-10">
                      {language === 'EN' ? 'Loading message history...' : 'Chargement de l’historique...'}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="text-center text-xs text-slate-400 py-10">
                      {language === 'EN' ? 'No messages yet in this thread.' : 'Aucun message dans ce fil.'}
                    </div>
                  ) : (
                    messages.map((m) => {
                      const isMe = m.sender_id === currentUser?.id;
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
                        >
                          <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 font-medium px-1">
                            <span>{m.sender_name}</span>
                            <span>•</span>
                            <span>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>

                          <div
                            className={`max-w-lg px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium shadow-xs leading-relaxed ${
                              isMe
                                ? 'bg-gradient-to-r from-rose-600 to-rose-700 text-white rounded-tr-none'
                                : 'bg-white text-slate-900 border border-slate-200 rounded-tl-none'
                            }`}
                          >
                            <p className="whitespace-pre-wrap">{m.message}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Composer Footer */}
                {selectedConv.status === 'OPEN' ? (
                  <form onSubmit={handleSendMessage} className="bg-white p-3.5 border-t border-slate-200 flex items-center space-x-3 shrink-0">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder={language === 'EN' ? 'Type your reply message...' : 'Écrivez votre message ici...'}
                      className="flex-1 px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                    />
                    <button
                      type="submit"
                      disabled={!messageInput.trim() || isSending}
                      className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 disabled:opacity-40 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md shadow-rose-600/30 transition flex items-center space-x-1.5 shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>{language === 'EN' ? 'Send' : 'Envoyer'}</span>
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-100 p-4 border-t border-slate-200 text-center text-xs text-slate-500 flex items-center justify-center space-x-2">
                    <Lock className="w-4 h-4 text-slate-400" />
                    <span>
                      {language === 'EN'
                        ? 'This conversation has been closed and archived. The chat history is permanently preserved for audit records.'
                        : 'Cette conversation est close et archivée. L’historique des messages est préservé.'}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              /* No Conversation Selected Placeholder */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-white border border-slate-200 shadow-md flex items-center justify-center text-rose-600">
                  <MessageSquare className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    {language === 'EN' ? 'Select a Direct Conversation' : 'Sélectionnez une Conversation'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm">
                    {language === 'EN'
                      ? 'Select an existing conversation from your inbox or start a new thread to communicate directly with talent or recruiters.'
                      : 'Choisissez une conversation dans votre boîte de réception ou entamez un nouvel échange direct.'}
                  </p>
                </div>
                {isRecruiterOrAdmin && (
                  <button
                    onClick={() => setIsCreatingNew(true)}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/30 transition flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{language === 'EN' ? 'Start New Conversation' : 'Nouvelle Conversation'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
