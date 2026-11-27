const AUTH_URL = process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || 'http://localhost:8001';
const JOB_URL = process.env.NEXT_PUBLIC_JOB_SERVICE_URL || 'http://localhost:8002';
const AI_URL = process.env.NEXT_PUBLIC_AI_SERVICE_URL || 'http://localhost:8003';

export interface Tenant {
  id: string;
  name: string;
  domain?: string;
  created_at: string;
}

export interface User {
  id: string;
  tenant_id: string;
  email: string;
  full_name?: string;
  role: 'ADMIN' | 'RECRUITER' | 'HIRING_MANAGER' | 'CANDIDATE';
  phone?: string;
  bio?: string;
  title?: string;
  resume_url?: string;
  resume_filename?: string;
  resume_uploaded_at?: string;
  is_active: boolean;
  is_online?: boolean;
  last_login_at?: string;
  created_at: string;
}

export interface UserSession {
  id: string;
  user_id?: string;
  email: string;
  full_name?: string;
  role: string;
  tenant_id: string;
  is_online: boolean;
  last_login_at?: string;
  is_active: boolean;
}

export interface ChatActionButton {
  label: string;
  action: 'APPLY' | 'VIEW_EVALUATION' | 'OPEN_CHART' | 'NAVIGATE_PAGE' | 'SEARCH_QUERY' | string;
  target?: string;
  style?: 'primary' | 'secondary' | 'accent' | 'danger' | string;
}

export interface AssistantChatResponse {
  reply: string;
  role: string;
  action?: string;
  chart_type?: string;
  model_provider?: string;
  buttons?: ChatActionButton[];
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface JobRequisition {
  id: string;
  tenant_id: string;
  title: string;
  department?: string;
  location?: string;
  employment_type: string;
  experience_level: string;
  salary_min?: number;
  salary_max?: number;
  currency: string;
  description: string;
  requirements?: string;
  rubric?: {
    criteria: Array<{
      name: string;
      weight: number;
      required: boolean;
      description?: string;
    }>;
    min_passing_score?: number;
  };
  duration_days?: number;
  expires_at?: string;
  status: 'DRAFT' | 'OPEN' | 'PAUSED' | 'CLOSED';
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  tenant_id: string;
  job_id: string;
  candidate_id?: string;
  job_title?: string;
  candidate_name: string;
  candidate_email: string;
  candidate_phone?: string;
  resume_url: string;
  resume_filename: string;
  resume_checksum?: string;
  cover_letter?: string;
  status: 'SUBMITTED' | 'AI_EVALUATING' | 'SCREENED' | 'INTERVIEWING' | 'OFFERED' | 'REJECTED' | 'WITHDRAWN';
  ai_score?: number;
  ai_rationale?: string;
  created_at: string;
  updated_at: string;
}

export interface AIEvaluation {
  id: string;
  tenant_id: string;
  application_id: string;
  job_id: string;
  overall_score: number;
  confidence_score: number;
  criteria_breakdown: Array<{
    criterion_name: string;
    weight: number;
    score: number;
    rationale: string;
  }>;
  strengths: string[];
  risk_factors: string[];
  compliance_audit_hash: string;
  created_at: string;
}

export interface OutboxEvent {
  id: string;
  tenant_id: string;
  event_type: string;
  aggregate_type: string;
  aggregate_id: string;
  payload: Record<string, unknown>;
  status: string;
  created_at: string;
}

export interface AdminStats {
  total_jobs: number;
  open_jobs: number;
  draft_jobs: number;
  paused_jobs: number;
  closed_jobs: number;
  total_applications: number;
  submitted_applications: number;
  evaluating_applications: number;
  screened_applications: number;
  interviewing_applications: number;
  offered_applications: number;
  rejected_applications: number;
  outbox_pending: number;
  outbox_processed: number;
  average_ai_score: number;
}

// ---------------- API Methods ----------------

// Auth
export async function loginUser(email: string, password: string, tenantId?: string): Promise<LoginResponse> {
  const payload: Record<string, string> = { email, password };
  if (tenantId) payload.tenant_id = tenantId;
  const res = await fetch(`${AUTH_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Authentication failed' }));
    throw new Error(err.detail || 'Authentication failed');
  }
  return res.json();
}

export async function registerUser(
  email: string,
  password: string,
  fullName: string,
  role: 'RECRUITER' | 'CANDIDATE',
  tenantId?: string
): Promise<User> {
  const tId = tenantId || '00000000-0000-0000-0000-000000000002';
  const res = await fetch(`${AUTH_URL}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, full_name: fullName, role, tenant_id: tId })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Registration failed' }));
    throw new Error(err.detail || 'Registration failed');
  }
  return res.json();
}

export async function getAllUsers(): Promise<User[]> {
  const res = await fetch(`${AUTH_URL}/api/v1/auth/all-users`);
  if (!res.ok) throw new Error('Failed to load platform users');
  return res.json();
}

export async function deleteUser(userId: string): Promise<void> {
  const res = await fetch(`${AUTH_URL}/api/v1/auth/users/${userId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete user');
}

export interface UserProfileUpdatePayload {
  full_name?: string;
  email?: string;
  current_password?: string;
  new_password?: string;
  phone?: string;
  bio?: string;
  title?: string;
}

export async function updateUserProfile(userId: string, payload: UserProfileUpdatePayload): Promise<User> {
  const res = await fetch(`${AUTH_URL}/api/v1/auth/users/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to update profile' }));
    throw new Error(err.detail || 'Failed to update profile');
  }
  return res.json();
}

// Tenants
export async function getTenants(): Promise<Tenant[]> {
  const res = await fetch(`${AUTH_URL}/api/v1/auth/tenants`);
  if (!res.ok) throw new Error('Failed to load tenants');
  return res.json();
}

export async function createTenant(name: string, domain?: string): Promise<Tenant> {
  const res = await fetch(`${AUTH_URL}/api/v1/auth/tenants`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, domain })
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Jobs
export async function getJobs(tenantId?: string, search?: string, department?: string): Promise<JobRequisition[]> {
  const headers: Record<string, string> = {};
  if (tenantId) headers['X-Tenant-Id'] = tenantId;
  const url = new URL(`${JOB_URL}/api/v1/jobs`);
  if (search) url.searchParams.append('search', search);
  if (department) url.searchParams.append('department', department);
  const res = await fetch(url.toString(), { headers });
  if (!res.ok) throw new Error('Failed to load jobs');
  return res.json();
}

export async function getJob(jobId: string): Promise<JobRequisition> {
  const res = await fetch(`${JOB_URL}/api/v1/jobs/${jobId}`);
  if (!res.ok) throw new Error('Failed to load job details');
  return res.json();
}

export async function createJob(jobData: Record<string, unknown>, tenantId: string): Promise<JobRequisition> {
  const res = await fetch(`${JOB_URL}/api/v1/jobs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-Id': tenantId
    },
    body: JSON.stringify(jobData)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function publishJob(jobId: string): Promise<JobRequisition> {
  const res = await fetch(`${JOB_URL}/api/v1/jobs/${jobId}/publish`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('Failed to publish job');
  return res.json();
}

export async function deleteJob(jobId: string): Promise<void> {
  const res = await fetch(`${JOB_URL}/api/v1/jobs/${jobId}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete job');
}

// Applications
export async function applyForJob(jobId: string, formData: FormData): Promise<Application> {
  const res = await fetch(`${JOB_URL}/api/v1/jobs/${jobId}/apply`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: 'Failed to submit application' }));
    throw new Error(errorData.detail || 'Failed to submit application');
  }
  return res.json();
}

export async function getApplicationsForJob(jobId: string): Promise<Application[]> {
  const res = await fetch(`${JOB_URL}/api/v1/jobs/${jobId}/applications`);
  if (!res.ok) throw new Error('Failed to load applications');
  return res.json();
}

export async function getAllApplications(options?: {
  candidateEmail?: string;
  tenantId?: string;
  status?: string;
}): Promise<Application[]> {
  const url = new URL(`${JOB_URL}/api/v1/applications`);
  if (options?.candidateEmail) url.searchParams.append('candidate_email', options.candidateEmail);
  if (options?.tenantId) url.searchParams.append('tenant_id', options.tenantId);
  if (options?.status) url.searchParams.append('status', options.status);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('Failed to load applications');
  return res.json();
}

export async function updateApplicationStatus(appId: string, status: string): Promise<Application> {
  const res = await fetch(`${JOB_URL}/api/v1/applications/${appId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error('Failed to update status');
  return res.json();
}

// AI Evaluation
export async function getAIEvaluation(appId: string): Promise<AIEvaluation> {
  const res = await fetch(`${AI_URL}/api/v1/ai/evaluations/${appId}`);
  if (!res.ok) throw new Error('Evaluation not found');
  return res.json();
}

export async function triggerAIEvaluation(appId: string): Promise<AIEvaluation> {
  const res = await fetch(`${AI_URL}/api/v1/ai/evaluate/${appId}`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// System Admin / Outbox & Stats
export async function getOutboxEvents(): Promise<OutboxEvent[]> {
  const res = await fetch(`${JOB_URL}/api/v1/outbox?status=PENDING`);
  if (!res.ok) throw new Error('Failed to load outbox events');
  return res.json();
}

export async function getAdminStats(): Promise<AdminStats> {
  const res = await fetch(`${JOB_URL}/api/v1/admin/stats`);
  if (!res.ok) throw new Error('Failed to load admin stats');
  return res.json();
}

export function getResumeDownloadUrl(resumeUrl: string): string {
  if (resumeUrl.startsWith('http')) return resumeUrl;
  return `${JOB_URL}${resumeUrl}`;
}

export async function logoutUser(userId: string): Promise<void> {
  await fetch(`${AUTH_URL}/api/v1/auth/logout?user_id=${encodeURIComponent(userId)}`, { method: 'POST' });
}

export async function getActiveSessions(): Promise<UserSession[]> {
  const res = await fetch(`${AUTH_URL}/api/v1/auth/sessions`);
  if (!res.ok) throw new Error('Failed to load user sessions');
  return res.json();
}

export interface SystemAiKeyStatus {
  is_configured: boolean;
  masked_key?: string | null;
  provider: string;
  source: string;
}

export async function getSystemAiKeyStatus(): Promise<SystemAiKeyStatus> {
  const res = await fetch(`${AI_URL}/api/v1/ai/system-key-status`);
  if (!res.ok) throw new Error('Failed to load system AI status');
  return res.json();
}

export async function setSystemAiKey(apiKey: string): Promise<{ success: boolean; message: string; masked_key?: string; provider?: string }> {
  const res = await fetch(`${AI_URL}/api/v1/ai/system-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: apiKey })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Failed to save system AI key');
  }
  return data;
}

export async function chatWithAI(
  message: string,
  role: string,
  tenantId?: string,
  userId?: string,
  apiKey?: string,
  history?: Array<{ sender: 'ai' | 'user'; text: string }>
): Promise<AssistantChatResponse> {
  const payload: Record<string, unknown> = {
    message,
    role,
    tenant_id: tenantId,
    user_id: userId
  };
  if (apiKey) payload.api_key = apiKey;
  if (history) payload.history = history;

  const res = await fetch(`${AI_URL}/api/v1/ai/assistant/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('AI Assistant currently unavailable');
  return res.json();
}

export interface GeneratedJobData {
  title: string;
  department: string;
  location: string;
  employment_type: string;
  experience_level: string;
  salary_min: number;
  salary_max: number;
  currency: string;
  description: string;
  requirements: string;
  rubric: {
    criteria: Array<{
      name: string;
      weight: number;
      required: boolean;
      description?: string;
    }>;
    min_passing_score: number;
  };
}

export async function generateJobWithAI(
  title: string,
  department?: string,
  experience_level?: string,
  location?: string
): Promise<GeneratedJobData> {
  const res = await fetch(`${AI_URL}/api/v1/ai/generate-job`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title,
      department: department || 'Engineering',
      experience_level: experience_level || 'Senior',
      location: location || 'Douala, Cameroon / Remote'
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to generate job with AI' }));
    throw new Error(err.detail || 'Failed to generate job with AI');
  }
  return res.json();
}

// ----------------- User CV / Resume Management ----------------- //

export async function uploadUserResume(userId: string, file: File): Promise<User> {
  const formData = new FormData();
  formData.append('resume', file);

  const res = await fetch(`${AUTH_URL}/api/v1/auth/users/${userId}/resume`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to upload CV' }));
    throw new Error(err.detail || 'Failed to upload CV');
  }
  return res.json();
}

export async function getUserResume(userId: string): Promise<{
  user_id: string;
  resume_url?: string;
  resume_filename?: string;
  resume_uploaded_at?: string;
}> {
  const res = await fetch(`${AUTH_URL}/api/v1/auth/users/${userId}/resume`);
  if (!res.ok) {
    throw new Error('Failed to fetch CV metadata');
  }
  return res.json();
}

// ----------------- Admin User Creation ----------------- //

export async function adminCreateUser(userData: {
  tenant_id: string;
  email: string;
  password: string;
  full_name: string;
  role: string;
  phone?: string;
  bio?: string;
  title?: string;
}): Promise<User> {
  const res = await fetch(`${AUTH_URL}/api/v1/auth/admin/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to create user' }));
    throw new Error(err.detail || 'Failed to create user');
  }
  return res.json();
}

// ----------------- Job Requisition Extension ----------------- //

export async function extendJobDuration(
  jobId: string,
  additionalDays: number = 30,
  publish: boolean = true
): Promise<JobRequisition> {
  const res = await fetch(`${JOB_URL}/api/v1/jobs/${jobId}/extend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ additional_days: additionalDays, publish })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to extend job' }));
    throw new Error(err.detail || 'Failed to extend job');
  }
  return res.json();
}

// ----------------- Direct Recruiter-Candidate Chat ----------------- //

export interface DirectConversation {
  id: string;
  tenant_id: string;
  initiator_id: string;
  initiator_name: string;
  initiator_role: string;
  recipient_id: string;
  recipient_name: string;
  recipient_role: string;
  job_id?: string;
  job_title?: string;
  subject: string;
  status: 'OPEN' | 'CLOSED';
  closed_by?: string;
  closed_at?: string;
  last_message_at: string;
  created_at: string;
  updated_at: string;
  unread_count?: number;
  last_message?: string;
}

export interface DirectMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export async function createDirectConversation(data: {
  tenant_id: string;
  initiator_id: string;
  initiator_name: string;
  initiator_role: string;
  recipient_id: string;
  recipient_name: string;
  recipient_role: string;
  subject: string;
  job_id?: string;
  job_title?: string;
  initial_message?: string;
}): Promise<DirectConversation> {
  const res = await fetch(`${JOB_URL}/api/v1/chats/conversations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to create conversation' }));
    throw new Error(err.detail || 'Failed to create conversation');
  }
  return res.json();
}

export async function getDirectConversations(
  userId: string,
  status?: string
): Promise<DirectConversation[]> {
  const url = new URL(`${JOB_URL}/api/v1/chats/conversations`);
  url.searchParams.set('user_id', userId);
  if (status) url.searchParams.set('status', status);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error('Failed to fetch conversations');
  }
  return res.json();
}

export async function getDirectMessages(
  conversationId: string,
  userId?: string
): Promise<DirectMessage[]> {
  const url = new URL(`${JOB_URL}/api/v1/chats/conversations/${conversationId}/messages`);
  if (userId) url.searchParams.set('user_id', userId);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error('Failed to fetch messages');
  }
  return res.json();
}

export async function sendDirectMessage(
  conversationId: string,
  data: {
    sender_id: string;
    sender_name: string;
    sender_role: string;
    message: string;
  }
): Promise<DirectMessage> {
  const res = await fetch(`${JOB_URL}/api/v1/chats/conversations/${conversationId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to send message' }));
    throw new Error(err.detail || 'Failed to send message');
  }
  return res.json();
}

export async function closeDirectConversation(
  conversationId: string,
  userId: string,
  userRole: string
): Promise<DirectConversation> {
  const url = new URL(`${JOB_URL}/api/v1/chats/conversations/${conversationId}/close`);
  url.searchParams.set('user_id', userId);
  url.searchParams.set('user_role', userRole);

  const res = await fetch(url.toString(), {
    method: 'PATCH'
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to close conversation' }));
    throw new Error(err.detail || 'Failed to close conversation');
  }
  return res.json();
}

export async function getDirectChatUnreadCount(userId: string): Promise<number> {
  const url = new URL(`${JOB_URL}/api/v1/chats/unread-count`);
  url.searchParams.set('user_id', userId);

  const res = await fetch(url.toString());
  if (!res.ok) return 0;
  const data = await res.json();
  return data.unread_count || 0;
}

// ----------------- AI CV Scanner & Candidate Search ----------------- //

export interface CVScanReport {
  summary: string;
  inferred_role: string;
  experience_level: string;
  detected_skills: string[];
  strengths: string[];
  improvements: string[];
  what_to_expect: string;
  word_count?: number;
  scanned_at?: string;
}

export interface MatchedJobResult {
  job_id: string;
  title: string;
  department?: string;
  location?: string;
  employment_type?: string;
  experience_level?: string;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  fit_reason: string;
}

export interface CVScanResponse {
  has_cv: boolean;
  resume_filename?: string;
  resume_url?: string;
  resume_uploaded_at?: string;
  scan: CVScanReport | null;
  matched_jobs: MatchedJobResult[];
  total_open_jobs?: number;
  has_fit: boolean;
  fit_summary: string;
}

export interface CandidateSearchMatch {
  user_id: string;
  full_name: string;
  email: string;
  title: string;
  phone?: string;
  resume_url?: string;
  resume_filename?: string;
  match_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  detected_skills: string[];
  ai_rationale: string;
  cv_summary: string;
  has_cv: boolean;
}

export interface CandidateSearchResponse {
  query: string;
  total_scanned: number;
  matches_count: number;
  summary: string;
  matches: CandidateSearchMatch[];
}

export async function scanUserCV(userId: string): Promise<CVScanResponse> {
  const res = await fetch(`${AI_URL}/api/v1/ai/cv/scan/${userId}`, {
    method: 'POST'
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to scan CV' }));
    throw new Error(err.detail || 'Failed to scan CV');
  }
  return res.json();
}

export async function getUserCVScan(userId: string): Promise<CVScanResponse> {
  const res = await fetch(`${AI_URL}/api/v1/ai/cv/scan/${userId}`);
  if (!res.ok) {
    throw new Error('Failed to load CV scan report');
  }
  return res.json();
}

export async function searchCandidatesWithAI(query: string, minScore = 35): Promise<CandidateSearchResponse> {
  const res = await fetch(`${AI_URL}/api/v1/ai/candidates/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, min_score: minScore })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'AI candidate search failed' }));
    throw new Error(err.detail || 'AI candidate search failed');
  }
  return res.json();
}
