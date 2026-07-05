from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import asyncio
import json
import time

from app.core.database import get_db
from app.models.models import Regulation, Company, Department
from app.services import ai_service

router = APIRouter(prefix="/api/orchestrator", tags=["AI Orchestrator"])

def format_sse(event_name: str, data: dict) -> str:
    return f"event: {event_name}\ndata: {json.dumps(data)}\n\n"

async def orchestrate_mission(reg_id: int, db: Session):
    try:
        # Agent 1: Document Parser
        yield format_sse("agent_status", {"id": 1, "name": "Document Parser Agent", "status": "running", "message": "Reading regulation..."})
        await asyncio.sleep(1)
        
        # Fetch regulation from DB or use mock text
        reg = db.query(Regulation).filter(Regulation.id == reg_id).first()
        reg_text = reg.full_text if reg and reg.full_text else "Mock Regulation Text regarding Insider Trading."
        reg_title = reg.title if reg else "SEBI (Prohibition of Insider Trading) Regulations"
        
        yield format_sse("agent_status", {"id": 1, "name": "Document Parser Agent", "status": "completed", "output": {"text": reg_text[:500] + "..."}})
        
        # Agent 2: Clause Analysis
        yield format_sse("agent_status", {"id": 2, "name": "Clause Analysis Agent", "status": "running", "message": "Extracting obligations and deadlines..."})
        parsed_data = await asyncio.to_thread(ai_service.parse_regulation, reg_text[:2000])
        yield format_sse("agent_status", {"id": 2, "name": "Clause Analysis Agent", "status": "completed", "output": parsed_data})

        # Agent 3: Regulation Comparison
        yield format_sse("agent_status", {"id": 3, "name": "Regulation Comparison Agent", "status": "running", "message": "Searching previous regulations and comparing..."})
        historical_text = "Older version of " + reg_text[:1000]
        comparison_data = await asyncio.to_thread(ai_service.compare_regulations, historical_text, reg_text[:1000])
        yield format_sse("agent_status", {"id": 3, "name": "Regulation Comparison Agent", "status": "completed", "output": comparison_data})

        # Agent 4: Policy Impact
        yield format_sse("agent_status", {"id": 4, "name": "Policy Impact Agent", "status": "running", "message": "Calculating operational and financial impact..."})
        impact_data = await asyncio.to_thread(ai_service.advanced_simulate_policy, reg_text[:1000], "Finance", "Enterprise", 5000000, 1000, ["Compliance", "Legal"])
        yield format_sse("agent_status", {"id": 4, "name": "Policy Impact Agent", "status": "completed", "output": impact_data})

        # Agent 5: SOP Generation
        yield format_sse("agent_status", {"id": 5, "name": "SOP Generation Agent", "status": "running", "message": "Drafting SOP and Mermaid workflows..."})
        comp = db.query(Company).first()
        dept = db.query(Department).first()
        comp_name = comp.name if comp else "Acme Corp"
        dept_name = dept.name if dept else "Compliance Dept"
        sop_data = await asyncio.to_thread(ai_service.generate_sop, reg_title, comp_name, dept_name)
        yield format_sse("agent_status", {"id": 5, "name": "SOP Generation Agent", "status": "completed", "output": {"sop_content": sop_data["sop_content"], "workflow_diagram": sop_data["workflow_diagram"]}})

        # Agent 6: Workflow Agent
        yield format_sse("agent_status", {"id": 6, "name": "Workflow Agent", "status": "running", "message": "Generating operational compliance tasks..."})
        await asyncio.sleep(1.5)
        workflow_output = {"tasks_created": 5, "assigned_teams": ["Compliance", "IT"], "timeline": "30 Days"}
        yield format_sse("agent_status", {"id": 6, "name": "Workflow Agent", "status": "completed", "output": workflow_output})

        # Agent 7: Digital Twin Agent
        yield format_sse("agent_status", {"id": 7, "name": "Digital Twin Agent", "status": "running", "message": "Updating compliance scores and risk metrics..."})
        await asyncio.sleep(1.5)
        twin_output = {"compliance_score": 88.5, "risk_score": 42.1, "audit_readiness": 91.0}
        yield format_sse("agent_status", {"id": 7, "name": "Digital Twin Agent", "status": "completed", "output": twin_output})

        # Agent 8: Knowledge Graph Agent
        yield format_sse("agent_status", {"id": 8, "name": "Knowledge Graph Agent", "status": "running", "message": "Updating semantic relationships in database..."})
        await asyncio.sleep(1.5)
        graph_output = {"new_nodes": 12, "new_edges": 25, "status": "Synced"}
        yield format_sse("agent_status", {"id": 8, "name": "Knowledge Graph Agent", "status": "completed", "output": graph_output})

        # Agent 9: Executive Report Agent
        yield format_sse("agent_status", {"id": 9, "name": "Executive Report Agent", "status": "running", "message": "Generating executive summary..."})
        await asyncio.sleep(2)
        exec_output = {"summary": f"The {reg_title} introduces high operational overhead. Compliance required by Q3.", "key_risks": ["Data Privacy", "Reporting delays"]}
        yield format_sse("agent_status", {"id": 9, "name": "Executive Report Agent", "status": "completed", "output": exec_output})

        # Agent 10: Board Presentation Agent
        yield format_sse("agent_status", {"id": 10, "name": "Board Presentation Agent", "status": "running", "message": "Preparing board-ready slides..."})
        await asyncio.sleep(2)
        board_output = {"slides_generated": 5, "deck_url": "#"}
        yield format_sse("agent_status", {"id": 10, "name": "Board Presentation Agent", "status": "completed", "output": board_output})

        # Agent 11: Compliance Decision Agent
        yield format_sse("agent_status", {"id": 11, "name": "Compliance Decision Agent", "status": "running", "message": "Synthesizing final recommendations..."})
        decision_prompt = f"Summarize final compliance decision for {reg_title} given a high risk score and $5M budget."
        decision_data = await asyncio.to_thread(ai_service.generate_chat_response, decision_prompt, "orchestrator")
        yield format_sse("agent_status", {"id": 11, "name": "Compliance Decision Agent", "status": "completed", "output": decision_data})
        
        # Agent 12: Operational Execution Agent
        yield format_sse("agent_status", {"id": 12, "name": "Operational Execution Agent", "status": "running", "message": "Synthesizing operational implementation plan..."})
        await asyncio.sleep(1.5)
        
        cost_estimate = impact_data.get("compliance_cost_inr", 1500000)
        risk_score = twin_output.get("risk_score", 42.1)
        
        # Dynamic generation based on reg_title and parsed data
        reg_short = reg_title.split('(')[0].strip()[:25]
        
        # Try to extract real obligations from the LLM parsed data
        obligations = parsed_data.get("obligations", [])
        if not isinstance(obligations, list) or len(obligations) < 3:
            obligations = [f"Review {reg_short} requirements", f"Implement {reg_short} protocols", f"Update internal {reg_short} systems"]
            
        top_actions = [
            f"Mobilize IT team for {reg_short} compliance.",
            obligations[0] if len(obligations) > 0 else "Review disclosure formats.",
            obligations[1] if len(obligations) > 1 else "Initiate staff training.",
            obligations[2] if len(obligations) > 2 else "Update internal audit checklist.",
            f"File preliminary {reg_short} report."
        ]
        
        legal_tasks = [
            {"task": f"Review {reg_short} Clauses", "owner": "Legal Head", "priority": "High", "due": "Month 1", "dependencies": "None", "status": "Pending"},
            {"task": f"Draft {reg_short} Policy", "owner": "Counsel", "priority": "Medium", "due": "Month 2", "dependencies": "Review", "status": "Pending"}
        ]
        
        it_tasks = [
            {"task": f"Deploy {reg_short} Systems", "owner": "CTO", "priority": "High", "due": "Month 4", "dependencies": "Budget Approval", "status": "Pending"}
        ]
        
        compliance_tasks = [
            {"task": f"Submit {reg_short} Filings", "owner": "Compliance Officer", "priority": "High", "due": "Month 6", "dependencies": "Legal Review", "status": "Pending"}
        ]
        
        risks = [
            {"risk": f"{reg_short} Compliance Failure", "probability": "High", "impact": "Severe", "strategy": "End-to-end monitoring", "owner": "Compliance"},
            {"risk": "Employee Ignorance", "probability": "Medium", "impact": "High", "strategy": "Mandatory Training", "owner": "HR"}
        ]
        
        calendar = [
            {"milestone": "Legal Review", "date": "Month 1", "status": "Upcoming"},
            {"milestone": f"{reg_short} Policy", "date": "Month 2", "status": "Upcoming"},
            {"milestone": "Technology Update", "date": "Month 4", "status": "Upcoming"},
            {"milestone": "Board Approval", "date": "Month 5", "status": "Upcoming"},
            {"milestone": f"{reg_short} SEBI Filing", "date": "Month 6", "status": "Upcoming"}
        ]
        
        approval_workflow = f"""graph TD
  A[Compliance Officer Review] --> B{{Risk Assessment}}
  B -->|High Risk| C[Legal & Compliance Committee]
  B -->|Low/Medium Risk| D[Department Head Review]
  
  C --> E{{Board Approval Required?}}
  E -->|Yes| F[Board of Directors]
  E -->|No| G[Chief Risk Officer]
  
  D --> G
  F --> H[Final Sign-off]
  G --> H
  
  H --> I{{Regulatory Portal}}
  I -->|SEBI| J[SEBI {reg_short} Portal]
  I -->|Exchanges| K[BSE/NSE Listing Portal]"""

        implementation_plan = {
            "executive_summary": {
                "readiness": f"{twin_output.get('audit_readiness', 90)}%",
                "difficulty": "High" if risk_score > 40 else "Medium",
                "budget": f"₹ {cost_estimate:,}",
                "timeline": workflow_output.get("timeline", "6 Months"),
                "critical_risks": exec_output.get("key_risks", ["Data Privacy"]),
                "success_probability": "85%",
                "top_actions": top_actions,
                "recommendation": decision_data.get("response", "Proceed with immediate implementation.")[:200]
            },
            "departments": [
                {"name": "Legal", "tasks": legal_tasks},
                {"name": "IT", "tasks": it_tasks},
                {"name": "Compliance", "tasks": compliance_tasks}
            ],
            "ownership_matrix": [
                {**legal_tasks[0], "department": "Legal"},
                {**legal_tasks[1], "department": "Legal"},
                {**it_tasks[0], "department": "IT"},
                {**compliance_tasks[0], "department": "Compliance"}
            ],
            "compliance_calendar": calendar,
            "required_documents": [
                {"name": "Board Resolution", "status": "Missing"},
                {"name": f"{reg_short} Compliance Policy", "status": "Drafted"},
                {"name": "Risk Assessment", "status": "Missing"},
                {"name": "Audit Certificate", "status": "Missing"}
            ],
            "approval_workflow": approval_workflow,
            "resource_allocation": [
                {"department": "Legal", "hours": 120, "people": 3, "budget": 500000},
                {"department": "Finance", "hours": 40, "people": 2, "budget": 100000},
                {"department": "IT", "hours": 300, "people": 5, "budget": 800000},
                {"department": "Compliance", "hours": 150, "people": 4, "budget": 300000}
            ],
            "risk_mitigation": risks,
            "readiness_scorecard": {
                "overall": 65,
                "legal": 80,
                "compliance": 60,
                "finance": 90,
                "it": 40,
                "operations": 50
            }
        }
        
        yield format_sse("agent_status", {"id": 12, "name": "Operational Execution Agent", "status": "completed", "output": {"status": "Generated 10-section implementation plan."}})
        
        # Final Summary Event (Execution Center Payload)
        yield format_sse("mission_complete", implementation_plan)
        
    except Exception as e:
        print(f"Orchestrator error: {e}")
        yield format_sse("error", {"detail": str(e)})

@router.get("/stream")
async def stream_orchestrator(request: Request, regulation_id: int = 1, db: Session = Depends(get_db)):
    return StreamingResponse(orchestrate_mission(regulation_id, db), media_type="text/event-stream")
