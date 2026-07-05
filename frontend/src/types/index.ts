export interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
  organization: string;
  is_active: boolean;
  created_at: string;
}

export interface Regulation {
  id: number;
  regulation_number: string;
  title: string;
  category: string;
  status: string;
  effective_date?: string;
  summary: string;
  raw_text?: string;
  full_text?: string;
  obligations: string[];
  deadlines: Array<{ description: string; date: string; penalty?: string }>;
  penalties: string[];
  affected_entities: string[];
  departments: string[];
  required_documents: string[];
  responsible_roles?: string[];
  dependencies?: string[];
  exceptions?: string[];
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: number;
  name: string;
  company_type: string;
  sector: string;
  registration_number: string;
  departments: Department[];
  created_at: string;
}

export interface Department {
  id: number;
  name: string;
  company_id: number;
  head_name: string;
  head_email: string;
}

export interface ComplianceTask {
  id: number;
  title: string;
  description: string;
  regulation_id: number;
  regulation_number: string;
  company_id: number;
  company_name: string;
  department: string;
  assigned_to: string;
  status: string;
  priority: string;
  due_date: string;
  estimated_effort: string;
  created_at: string;
  updated_at: string;
}

export interface Workflow {
  todo: ComplianceTask[];
  in_progress: ComplianceTask[];
  review: ComplianceTask[];
  completed: ComplianceTask[];
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  metadata: Record<string, unknown>;
}

export interface ChatMessage {
  id?: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
  created_at?: string;
  session_id?: string;
  citations?: string[];
  confidence?: number;
  suggested_actions?: string[];
}

export interface Report {
  id: number;
  title: string;
  report_type: string;
  company_id?: number;
  company_name?: string;
  status: string;
  content: Record<string, unknown>;
  generated_at?: string;
  created_at: string;
}

export interface GraphNode {
  id: string;
  label: string;
  node_type: string;
  properties: Record<string, unknown>;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  source_id: string;
  target_id: string;
  edge_type: string;
  properties: Record<string, unknown>;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface DashboardStats {
  active_regulations: number;
  companies_affected: number;
  pending_tasks: number;
  risk_alerts: number;
  compliance_rate: number;
  regulations_trend: number;
  companies_trend: number;
  tasks_trend: number;
  alerts_trend: number;
}

export interface ChartData {
  compliance_trend: Array<{ month: string; score: number }>;
  risk_trend: Array<{ month: string; level: number }>;
  department_performance: Array<{ department: string; compliance: number; tasks: number }>;
  recent_regulations: Array<{ id: number; regulation_number: string; title: string; status: string; effective_date: string }>;
  recent_alerts: Array<{ id: number; title: string; message: string; type: string; created_at: string }>;
}

export interface ImpactResult {
  risk_level: string;
  overall_risk_level: string;
  estimated_completion_days: number;
  workforce_required: number;
  readiness_score: number;
  compliance_cost_inr: number;
  total_compliance_cost: number;
  estimated_effort_hours: number;
  total_effort_hours: number;
  affected_companies: Array<{
    id?: number;
    name?: string;
    company_name?: string;
    impact_level: string;
    compliance_gap: number;
    effort_hours?: number;
    risk_score?: number;
  }>;
  affected_departments: Array<{
    department: string;
    effort_hours: number;
    risk_level: string;
    tasks_generated: number;
  }>;
}

export interface SearchResult {
  id: number;
  entity_type: string;
  title: string;
  description: string;
  relevance_score: number;
}

export interface DigitalTwin {
  company: Company;
  compliance_score: number;
  risk_score: number;
  audit_readiness: number;
  open_tasks: number;
  completed_tasks: number;
  pending_approvals: number;
  missing_documents: number;
  upcoming_deadlines: Array<{
    task: string;
    due_date: string;
    regulation: string;
    priority: string;
  }>;
  missing_docs: Array<{
    document: string;
    regulation: string;
    deadline: string;
  }>;
  task_breakdown: Array<{
    status: string;
    count: number;
  }>;
}

export interface HeatmapData {
  companies: string[];
  dimensions: string[];
  scores: number[][];
}

export interface ComparisonRequest {
  reg1_id?: number;
  reg2_id?: number;
  reg1_text?: string;
  reg2_text?: string;
}

export interface ComparisonResponse {
  added_clauses: string[];
  removed_clauses: string[];
  modified_obligations: Array<{ old: string; new: string; impact: string }>;
  deadline_changes: Array<{ task: string; old_deadline: string; new_deadline: string }>;
  penalty_changes: Array<{ violation: string; old_penalty: string; new_penalty: string }>;
  newly_affected_entities: string[];
  removed_entities: string[];
  required_docs_added: string[];
  required_docs_removed: string[];
  operational_impact: string;
  department_impact: Array<{ department: string; impact_level: string; reason: string }>;
  risk_analysis: string;
  recommendations: string[];
  risk_score_diff: number;
}

export interface PolicySimulatorRequest {
  regulation_text: string;
  company_industry: string;
  company_size: string;
  departments: string[];
  compliance_budget: number;
  employees: number;
  implementation_deadline: string;
}

export interface PolicySimulatorResponse {
  overall_difficulty: string;
  risk_level: string;
  estimated_cost: number;
  workforce_required: number;
  implementation_time_days: number;
  training_requirements: string[];
  affected_departments: Array<{ name: string; workload_increase_hrs: number; risk: string }>;
  technology_changes: string[];
  documentation_needed: string[];
  legal_review_needed: boolean;
  audit_impact: string;
  operational_bottlenecks: string[];
  roadmap: Array<{ phase: string; duration_days: number; status: string }>;
}

export interface SopRequest {
  regulation_id: number;
  company_id: number;
  department_id: number;
}

export interface SopResponse {
  sop_content: string;
  workflow_diagram: string;
  step_by_step: string[];
  required_documents: string[];
  responsible_teams: string[];
  timeline: Array<{ milestone: string; day: string }>;
  escalation_matrix: Array<{ level: number; role: string; timeframe: string }>;
  approval_flow: string[];
  risk_controls: string[];
  compliance_checklist: string[];
  audit_checklist: string[];
  training_requirements: string[];
  evidence_required: string[];
  review_frequency: string;
}
