export type DashboardRole = "viewer" | "staff" | "editor" | "admin";
export type ThemePreference = "system" | "light" | "dark";

export type NotificationPreferences = {
  enquiries: boolean;
  projects: boolean;
  deadlines: boolean;
  payments: boolean;
  email: boolean;
};

export type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: DashboardRole;
  is_active: boolean;
  avatar_url: string | null;
  job_title: string | null;
  phone: string | null;
  theme_preference: ThemePreference;
  notification_preferences: NotificationPreferences;
  created_at: string;
  updated_at: string;
};

export type EnquiryStatus = "New" | "Contacted" | "In Discussion" | "Proposal Sent" | "Converted" | "Rejected";

export type EnquiryRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  subject: string | null;
  project_type: string;
  budget_range: string | null;
  message: string;
  status: EnquiryStatus;
  is_spam: boolean;
  is_read: boolean;
  is_archived: boolean;
  customer_id: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
};

export type EnquiryNoteRow = {
  id: string;
  enquiry_id: string;
  author_id: string | null;
  note: string;
  created_at: string;
  author?: { full_name: string | null; email: string | null } | null;
};

export type PipelineStatus =
  | "New Enquiry"
  | "Requirements & Discussion"
  | "Model / Prototype"
  | "Quotation & Approval"
  | "Development"
  | "Deployment & Delivery"
  | "Maintenance & Support"
  | "On Hold"
  | "Rejected"
  | "Cancelled"
  | "Archived";

export type CustomerStatus = PipelineStatus;

export type CustomerRow = {
  id: string;
  full_name: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  status: CustomerStatus;
  notes: string;
  source_enquiry_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ClientProjectStatus = PipelineStatus;

export type ClientProjectRow = {
  id: string;
  customer_id: string | null;
  title: string;
  description: string;
  requirements: string;
  status: ClientProjectStatus;
  progress: number;
  budget: number | null;
  currency: string;
  start_date: string | null;
  deadline: string | null;
  internal_notes: string;
  is_archived: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  customer?: { id: string; full_name: string; company_name: string | null } | null;
};

export type MilestoneStatus = "Pending" | "In Progress" | "Completed";

export type MilestoneRow = {
  id: string;
  client_project_id: string;
  title: string;
  description: string;
  due_date: string | null;
  status: MilestoneStatus;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type ProjectMemberRow = {
  id: string;
  client_project_id: string;
  profile_id: string;
  member_role: string;
  created_at: string;
  profile?: { id: string; full_name: string | null; email: string | null; job_title: string | null; role: DashboardRole } | null;
};

export type DocumentLineItem = {
  id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  display_order?: number;
};

export type QuotationStatus = "Draft" | "Sent" | "Approved" | "Rejected" | "Expired" | "Converted";

export type QuotationRow = {
  id: string;
  quote_number: string;
  customer_id: string | null;
  client_project_id: string | null;
  title: string;
  status: QuotationStatus;
  currency: string;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  valid_until: string | null;
  notes: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  customer?: { id: string; full_name: string; company_name: string | null } | null;
  client_project?: { id: string; title: string } | null;
  quotation_items?: DocumentLineItem[];
};

export type InvoiceStatus = "Draft" | "Sent" | "Partially Paid" | "Paid" | "Overdue" | "Cancelled";

export type InvoiceRow = {
  id: string;
  invoice_number: string;
  quotation_id: string | null;
  customer_id: string | null;
  client_project_id: string | null;
  title: string;
  status: InvoiceStatus;
  currency: string;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  amount_paid: number;
  issued_date: string;
  due_date: string | null;
  notes: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  customer?: { id: string; full_name: string; company_name: string | null } | null;
  client_project?: { id: string; title: string } | null;
  invoice_items?: DocumentLineItem[];
  payments?: PaymentRow[];
};

export type PaymentMethod = "Bank Transfer" | "UPI" | "Cash" | "Card" | "Cheque" | "Other";

export type PaymentRow = {
  id: string;
  invoice_id: string;
  amount: number;
  currency: string;
  payment_date: string;
  payment_method: PaymentMethod;
  reference: string | null;
  notes: string;
  recorded_by: string | null;
  created_at: string;
};

export type MediaCategory = "website" | "portfolio" | "project_document" | "customer_attachment";

export type MediaAssetRow = {
  id: string;
  bucket: string;
  path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string | null;
  category: MediaCategory;
  is_private: boolean;
  customer_id: string | null;
  client_project_id: string | null;
  uploaded_by: string | null;
  created_at: string;
  public_url?: string | null;
};

export type NotificationType = "enquiry" | "project" | "deadline" | "payment" | "system";

export type NotificationRow = {
  id: string;
  recipient_id: string | null;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  dedupe_key: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type AuditLogRow = {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  actor?: { full_name: string | null; email: string | null } | null;
};

export type FaqRow = {
  id: string;
  question: string;
  answer: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type ChatbotLanguage = "en" | "ml" | "manglish" | "all";

export type ChatbotKnowledgeRow = {
  id: string;
  category: string;
  intent: string;
  question: string;
  variations: string[];
  answer: string;
  keywords: string[];
  language: ChatbotLanguage;
  priority: number;
  links: Array<{ label: string; href: string }>;
  suggestions: string[];
  is_active: boolean;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ChatbotUnansweredRow = {
  id: string;
  question: string;
  normalized_question: string;
  language: string;
  hit_count: number;
  status: "open" | "resolved" | "ignored";
  resolved_knowledge_id: string | null;
  last_asked_at: string;
  created_at: string;
  updated_at: string;
};

export type SrsStatus =
  | "Draft"
  | "Requirements Collection"
  | "Under Review"
  | "Approved"
  | "In Development"
  | "Completed";

export type SrsDocumentRow = {
  id: string;
  doc_id: string | null;
  customer_id: string | null;
  client_project_id: string | null;
  title: string;
  customer_name: string;
  status: SrsStatus;
  current_step: number;
  completion: number;
  dirty: boolean;
  data: Record<string, unknown>;
  srs: Record<string, unknown> | null;
  agreement_signatures: {
    customer: string;
    provider: string;
    customerName?: string;
    customerDesignation?: string;
    customerDate?: string;
    providerName?: string;
    providerDesignation?: string;
    providerDate?: string;
  };
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  customer?: { id: string; full_name: string; company_name: string | null } | null;
  client_project?: { id: string; title: string } | null;
};

export type MonthlyPoint = { label: string; value: number };

export type OverviewStats = {
  totalEnquiries: number;
  newEnquiriesToday: number;
  unreadEnquiries: number;
  totalCustomers: number;
  activeProjects: number;
  completedProjects: number;
  pendingPayments: number;
  totalRevenue: number;
  monthlyEnquiries: MonthlyPoint[];
  monthlyRevenue: MonthlyPoint[];
  recentEnquiries: EnquiryRow[];
  recentProjects: ClientProjectRow[];
  recentActivity: AuditLogRow[];
};

export type AnalyticsSummary = {
  range: string;
  totalViews: number;
  uniqueVisitors: number;
  enquiriesCount: number;
  conversionRate: number;
  topPages: Array<{ path: string; views: number }>;
  topReferrers: Array<{ host: string; visits: number }>;
  monthlyTrends: Array<{ label: string; views: number; enquiries: number }>;
  vercelAnalyticsEnabled: boolean;
};
