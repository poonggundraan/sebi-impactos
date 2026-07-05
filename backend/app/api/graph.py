from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime
from app.core.database import get_db
from app.models.models import Regulation, Company, Department, ComplianceTask, GraphNode, GraphEdge
from app.schemas.schemas import GraphDataResponse, GraphNodeResponse, GraphEdgeResponse

router = APIRouter(prefix="/api/graph", tags=["Knowledge Graph"])

def build_dynamic_graph(db: Session):
    nodes = []
    edges = []
    
    # 1. Regulations
    regulations = db.query(Regulation).all()
    for reg in regulations:
        nodes.append({
            "id": f"reg_{reg.id}",
            "node_type": "Regulation",
            "label": reg.title or reg.regulation_number or "Unknown Regulation",
            "properties": {
                "regulation_number": reg.regulation_number,
                "category": reg.category,
                "status": reg.status
            },
            "created_at": reg.created_at or datetime.utcnow()
        })
        
    # 2. Companies
    companies = db.query(Company).all()
    for comp in companies:
        nodes.append({
            "id": f"comp_{comp.id}",
            "node_type": "Company",
            "label": comp.name or "Unknown Company",
            "properties": {
                "sector": comp.sector,
                "type": comp.company_type,
                "compliance_score": comp.compliance_score
            },
            "created_at": comp.created_at or datetime.utcnow()
        })
        
    # 3. Departments
    departments = db.query(Department).all()
    for dept in departments:
        nodes.append({
            "id": f"dept_{dept.id}",
            "node_type": "Department",
            "label": dept.name or "Unknown Department",
            "properties": {
                "head": dept.head_name
            },
            "created_at": dept.created_at or datetime.utcnow()
        })
        # Edge: Company -> Department (has_department)
        if dept.company_id:
            edges.append({
                "id": f"edge_comp_dept_{dept.id}",
                "source_id": f"comp_{dept.company_id}",
                "target_id": f"dept_{dept.id}",
                "edge_type": "has_department",
                "properties": {},
                "created_at": datetime.utcnow()
            })
            
    # 4. Compliance Tasks
    tasks = db.query(ComplianceTask).all()
    for task in tasks:
        nodes.append({
            "id": f"task_{task.id}",
            "node_type": "Task",
            "label": task.title or "Unknown Task",
            "properties": {
                "priority": task.priority,
                "status": task.status,
                "due_date": str(task.due_date) if task.due_date else ""
            },
            "created_at": task.created_at or datetime.utcnow()
        })
        
        # Edge: Regulation -> Task (mandates)
        if task.regulation_id:
            edges.append({
                "id": f"edge_reg_task_{task.id}",
                "source_id": f"reg_{task.regulation_id}",
                "target_id": f"task_{task.id}",
                "edge_type": "mandates",
                "properties": {},
                "created_at": datetime.utcnow()
            })
            
        # Edge: Company -> Task (assigned_to_company)
        if task.company_id:
            edges.append({
                "id": f"edge_comp_task_{task.id}",
                "source_id": f"comp_{task.company_id}",
                "target_id": f"task_{task.id}",
                "edge_type": "assigned_to",
                "properties": {},
                "created_at": datetime.utcnow()
            })
            
        # Edge: Department -> Task (responsible_for)
        if task.department_id:
            edges.append({
                "id": f"edge_dept_task_{task.id}",
                "source_id": f"dept_{task.department_id}",
                "target_id": f"task_{task.id}",
                "edge_type": "responsible_for",
                "properties": {},
                "created_at": datetime.utcnow()
            })
            
    # Also include any statically defined nodes/edges from GraphNode/GraphEdge tables
    static_nodes = db.query(GraphNode).all()
    for n in static_nodes:
        nodes.append({
            "id": f"static_node_{n.id}",
            "node_type": n.node_type or "Unknown",
            "label": n.label or "Unknown",
            "properties": n.properties or {},
            "created_at": n.created_at or datetime.utcnow()
        })
        
    static_edges = db.query(GraphEdge).all()
    for e in static_edges:
        edges.append({
            "id": f"static_edge_{e.id}",
            "source_id": f"static_node_{e.source_id}",
            "target_id": f"static_node_{e.target_id}",
            "edge_type": e.edge_type or "related_to",
            "properties": e.properties or {},
            "created_at": e.created_at or datetime.utcnow()
        })

    return nodes, edges

@router.get("/data", response_model=GraphDataResponse)
def get_graph_data(db: Session = Depends(get_db)):
    nodes, edges = build_dynamic_graph(db)
    return {"nodes": nodes, "edges": edges}

@router.get("/search")
def search_graph(query: str, db: Session = Depends(get_db)):
    nodes, edges = build_dynamic_graph(db)
    filtered = [n for n in nodes if query.lower() in str(n.get("label", "")).lower()]
    return filtered

@router.get("/node/{node_id}")
def get_node_details(node_id: str, db: Session = Depends(get_db)):
    nodes, edges = build_dynamic_graph(db)
    node = next((n for n in nodes if n["id"] == node_id), None)
    if not node:
        return {"error": "Node not found"}
        
    edges_out = [e for e in edges if e["source_id"] == node_id]
    edges_in = [e for e in edges if e["target_id"] == node_id]
    
    return {"node": node, "edges_out": edges_out, "edges_in": edges_in}
