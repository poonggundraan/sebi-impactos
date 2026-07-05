from sqlalchemy import Column, Integer, String, Text, ForeignKey, JSON, Boolean, DateTime, Float, Date
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="company")
    organization = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    notifications = relationship("Notification", back_populates="user")
    chat_messages = relationship("ChatMessage", back_populates="user")

class Regulation(Base):
    __tablename__ = "regulations"
    id = Column(Integer, primary_key=True, index=True)
    regulation_number = Column(String, unique=True, index=True)
    title = Column(String)
    category = Column(String)
    summary = Column(Text)
    full_text = Column(Text)
    raw_text = Column(Text, nullable=True)
    obligations = Column(JSON, default=list)
    deadlines = Column(JSON, default=list)
    penalties = Column(JSON, default=list)
    affected_entities = Column(JSON, default=list)
    departments = Column(JSON, default=list)
    required_documents = Column(JSON, default=list)
    responsible_roles = Column(JSON, default=list)
    dependencies = Column(JSON, default=list)
    exceptions = Column(JSON, default=list)
    status = Column(String, default="active")
    effective_date = Column(Date, nullable=True)
    pdf_path = Column(String, nullable=True)
    embedding_id = Column(String, nullable=True)
    parsed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    tasks = relationship("ComplianceTask", back_populates="regulation")

class Company(Base):
    __tablename__ = "companies"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    registration_number = Column(String)
    company_type = Column(String)
    sector = Column(String)
    compliance_score = Column(Float, default=0)
    risk_score = Column(Float, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    departments = relationship("Department", back_populates="company")
    tasks = relationship("ComplianceTask", back_populates="company")
    reports = relationship("Report", back_populates="company")

class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    company_id = Column(Integer, ForeignKey("companies.id"))
    head_name = Column(String)
    head_email = Column(String)
    workload_score = Column(Float, default=0)
    created_at = Column(DateTime, default=func.now())

    company = relationship("Company", back_populates="departments")
    tasks = relationship("ComplianceTask", back_populates="department")

class ComplianceTask(Base):
    __tablename__ = "compliance_tasks"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    description = Column(Text)
    regulation_id = Column(Integer, ForeignKey("regulations.id"))
    company_id = Column(Integer, ForeignKey("companies.id"))
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    assigned_to = Column(String)
    priority = Column(String, default="medium")
    status = Column(String, default="todo")
    due_date = Column(Date)
    completed_date = Column(Date, nullable=True)
    estimated_effort_hours = Column(Float, default=0)
    required_documents = Column(JSON, default=list)
    evidence = Column(JSON, default=list)
    dependencies = Column(JSON, default=list)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    regulation = relationship("Regulation", back_populates="tasks")
    company = relationship("Company", back_populates="tasks")
    department = relationship("Department", back_populates="tasks")

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    title = Column(String)
    message = Column(Text)
    notification_type = Column(String)
    is_read = Column(Boolean, default=False)
    link = Column(String, nullable=True)
    created_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="notifications")

class ChatMessage(Base):
    __tablename__ = "chat_messages"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    role = Column(String)
    content = Column(Text)
    citations = Column(JSON, default=list)
    confidence = Column(Float, nullable=True)
    session_id = Column(String)
    created_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="chat_messages")

class Report(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    report_type = Column(String)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=True)
    content = Column(JSON, default=dict)
    status = Column(String, default="ready")
    file_path = Column(String, nullable=True)
    created_at = Column(DateTime, default=func.now())

    company = relationship("Company", back_populates="reports")

class GraphNode(Base):
    __tablename__ = "graph_nodes"
    id = Column(Integer, primary_key=True, index=True)
    node_type = Column(String)
    label = Column(String)
    properties = Column(JSON, default=dict)
    created_at = Column(DateTime, default=func.now())

    edges_out = relationship("GraphEdge", foreign_keys="GraphEdge.source_id", back_populates="source_node")
    edges_in = relationship("GraphEdge", foreign_keys="GraphEdge.target_id", back_populates="target_node")

class GraphEdge(Base):
    __tablename__ = "graph_edges"
    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(Integer, ForeignKey("graph_nodes.id"))
    target_id = Column(Integer, ForeignKey("graph_nodes.id"))
    edge_type = Column(String)
    properties = Column(JSON, default=dict)
    created_at = Column(DateTime, default=func.now())

    source_node = relationship("GraphNode", foreign_keys=[source_id], back_populates="edges_out")
    target_node = relationship("GraphNode", foreign_keys=[target_id], back_populates="edges_in")
