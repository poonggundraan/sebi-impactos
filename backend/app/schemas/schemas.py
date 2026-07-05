from datetime import datetime, date
from typing import List, Optional, Any, Dict
from pydantic import BaseModel, ConfigDict, Field

class UserBase(BaseModel):
    email: str
    full_name: Optional[str] = None
    role: Optional[str] = "company"
    organization: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str

class RegulationBase(BaseModel):
    regulation_number: str
    title: str
    category: str
    summary: str

class RegulationResponse(RegulationBase):
    id: int
    full_text: Optional[str] = None
    raw_text: Optional[str] = None
    obligations: List[str] = []
    deadlines: List[Dict[str, Any]] = []
    penalties: List[str] = []
    affected_entities: List[str] = []
    departments: List[str] = []
    required_documents: List[str] = []
    responsible_roles: List[str] = []
    dependencies: List[str] = []
    exceptions: List[str] = []
    status: str
    effective_date: Optional[date] = None
    pdf_path: Optional[str] = None
    parsed: bool = False
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class DepartmentResponse(BaseModel):
    id: int
    name: str
    company_id: int
    head_name: str
    head_email: str
    workload_score: float
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class CompanyResponse(BaseModel):
    id: int
    name: str
    registration_number: str
    company_type: str
    sector: str
    compliance_score: float
    risk_score: float
    is_active: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class CompanyTwinResponse(BaseModel):
    company: CompanyResponse
    compliance_pct: float
    open_tasks: int
    completed_tasks: int
    upcoming_deadlines: List[Any]
    risk_score: float
    missing_documents: List[Any]
    pending_approvals: int
    audit_readiness: float
    mission_impact: Optional[dict] = None
    ai_insights: Optional[dict] = None
    ai_recommendations: Optional[List[dict]] = None
    department_health: Optional[List[dict]] = None
    explainers: Optional[dict] = None

class TaskCreate(BaseModel):
    title: str
    description: str
    regulation_id: int
    company_id: int
    priority: str = "medium"
    assigned_to: str
    due_date: date
    department_id: Optional[int] = None

class TaskUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None
    priority: Optional[str] = None
    completed_date: Optional[date] = None

class TaskResponse(BaseModel):
    id: int
    title: str
    description: str
    regulation_id: int
    company_id: int
    department_id: Optional[int] = None
    assigned_to: str
    priority: str
    status: str
    due_date: date
    completed_date: Optional[date] = None
    estimated_effort_hours: float
    required_documents: List[str]
    evidence: List[str]
    dependencies: List[str]
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class NotificationResponse(BaseModel):
    id: int
    user_id: Optional[int]
    title: str
    message: str
    notification_type: str
    is_read: bool
    link: Optional[str]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class ChatRequest(BaseModel):
    message: str
    session_id: str

class ChatResponse(BaseModel):
    response: str
    citations: List[str]
    confidence: Optional[float]
    suggested_actions: List[str] = []

class ReportRequest(BaseModel):
    title: str
    report_type: str
    company_id: Optional[int] = None

class ReportResponse(BaseModel):
    id: int
    title: str
    report_type: str
    company_id: Optional[int]
    content: dict
    status: str
    file_path: Optional[str]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class GraphNodeResponse(BaseModel):
    id: str
    node_type: str
    label: str
    properties: dict
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class GraphEdgeResponse(BaseModel):
    id: str
    source_id: str
    target_id: str
    edge_type: str
    properties: dict
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class GraphDataResponse(BaseModel):
    nodes: List[GraphNodeResponse]
    edges: List[GraphEdgeResponse]

class DashboardStatsResponse(BaseModel):
    active_regulations: int
    companies_affected: int
    pending_tasks: int
    risk_alerts: int
    compliance_score_avg: float
    tasks_completed_this_month: int

class ChartDataResponse(BaseModel):
    compliance_trend: List[dict]
    risk_trend: List[dict]
    department_performance: List[dict]

class SimulatorRequest(BaseModel):
    regulation_text: Optional[str] = None
    regulation_id: Optional[int] = None

class SimulatorResponse(BaseModel):
    affected_companies: List[dict]
    affected_departments: List[dict]
    estimated_effort_hours: float
    compliance_cost_inr: float
    risk_level: str
    estimated_completion_days: int
    workforce_required: float
    readiness_score: float


# --- NEW FLAGSHIP FEATURES SCHEMAS ---

class ComparisonRequest(BaseModel):
    reg1_id: Optional[int] = None
    reg2_id: Optional[int] = None
    reg1_text: Optional[str] = None
    reg2_text: Optional[str] = None

class ComparisonResponse(BaseModel):
    added_clauses: List[str] = []
    removed_clauses: List[str] = []
    modified_obligations: List[dict] = []
    deadline_changes: List[dict] = []
    penalty_changes: List[dict] = []
    newly_affected_entities: List[str] = []
    removed_entities: List[str] = []
    required_docs_added: List[str] = []
    required_docs_removed: List[str] = []
    operational_impact: str = ''
    department_impact: List[dict] = []
    risk_analysis: str = ''
    recommendations: List[str] = []
    risk_score_diff: float = 0.0

class PolicySimulatorRequest(BaseModel):
    regulation_text: str = ''
    company_industry: str = ''
    company_size: str = ''
    departments: List[str] = []
    compliance_budget: float = 0.0
    employees: int = 0
    implementation_deadline: str = ''

class PolicySimulatorResponse(BaseModel):
    overall_difficulty: str = ''
    risk_level: str = ''
    estimated_cost: float = 0.0
    workforce_required: float = 0.0
    implementation_time_days: int = 0
    training_requirements: List[str] = []
    affected_departments: List[dict] = []
    technology_changes: List[str] = []
    documentation_needed: List[str] = []
    legal_review_needed: bool = False
    audit_impact: str = ''
    operational_bottlenecks: List[str] = []
    roadmap: List[dict] = []

class SopRequest(BaseModel):
    regulation_id: int
    company_id: int
    department_id: int

class SopResponse(BaseModel):
    sop_content: str = ''
    workflow_diagram: str = ''
    step_by_step: List[str] = []
    required_documents: List[str] = []
    responsible_teams: List[str] = []
    timeline: List[dict] = []
    escalation_matrix: List[dict] = []
    approval_flow: List[str] = []
    risk_controls: List[str] = []
    compliance_checklist: List[str] = []
    audit_checklist: List[str] = []
    training_requirements: List[str] = []
    evidence_required: List[str] = []
    review_frequency: str = ''
