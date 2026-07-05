import json

def fix():
    with open('app/services/ai_service.py', 'r') as f:
        lines = f.readlines()
        
    good_lines = lines[:204] # Up to line 204 (inclusive is 203 index, which is return max...)
    
    # We want to keep exactly up to line 203
    # line 203 is `    return max(0.0, min(100.0, base - penalty))\n`
    
    append_str = """
def compare_regulations(reg1_text: str, reg2_text: str) -> dict:
    if not settings.GEMINI_API_KEY:
        return mock_compare_regulations(reg1_text, reg2_text)
    try:
        model = genai.GenerativeModel('gemini-flash-latest')
        prompt = f'''
        You are an expert SEBI compliance analyst. Compare the following two regulations and extract the textual and operational differences.
        
        Return ONLY valid JSON matching this exact structure:
        {{
            "added_clauses": ["string"],
            "removed_clauses": ["string"],
            "modified_obligations": [{{"old": "string", "new": "string", "impact": "High/Medium/Low"}}],
            "deadline_changes": [{{"task": "string", "old_deadline": "string", "new_deadline": "string"}}],
            "penalty_changes": [{{"violation": "string", "old_penalty": "string", "new_penalty": "string"}}],
            "newly_affected_entities": ["string"],
            "removed_entities": ["string"],
            "required_docs_added": ["string"],
            "required_docs_removed": ["string"],
            "operational_impact": "string (executive summary of impact)",
            "department_impact": [{{"department": "string", "impact_level": "High/Medium/Low", "reason": "string"}}],
            "risk_analysis": "string",
            "recommendations": ["string"],
            "risk_score_diff": 15.5
        }}
        
        Regulation 1 (Older):
        {reg1_text[:15000]}
        
        Regulation 2 (Newer):
        {reg2_text[:15000]}
        '''
        response = model.generate_content(prompt)
        clean_text = response.text.strip().removeprefix('```json').removesuffix('```').strip()
        return json.loads(clean_text)
    except Exception as e:
        print(f"Gemini Comparison Error: {e}")
        return mock_compare_regulations(reg1_text, reg2_text)

def advanced_simulate_policy(reg_text: str, industry: str, size: str, budget: float, employees: int, departments: list) -> dict:
    if not settings.GEMINI_API_KEY:
        return mock_advanced_simulate(reg_text, industry, size, budget, employees, departments)
    try:
        model = genai.GenerativeModel('gemini-flash-latest')
        prompt = f'''
        You are an expert Policy Impact Simulator. Analyze the regulation text against the company profile.
        Company: Industry={industry}, Size={size}, Budget={budget} INR, Employees={employees}, Depts={departments}
        
        Return ONLY valid JSON matching this exact structure:
        {{
            "overall_difficulty": "High/Medium/Low",
            "risk_level": "Critical/High/Medium/Low",
            "estimated_cost": 500000.0,
            "workforce_required": 2.5,
            "implementation_time_days": 45,
            "training_requirements": ["string"],
            "affected_departments": [{{"name": "string", "workload_increase_hrs": 40, "risk": "High/Medium/Low"}}],
            "technology_changes": ["string"],
            "documentation_needed": ["string"],
            "legal_review_needed": True,
            "audit_impact": "string",
            "operational_bottlenecks": ["string"],
            "roadmap": [{{"phase": "string", "duration_days": 10, "status": "todo"}}]
        }}
        
        Draft Regulation:
        {reg_text[:15000]}
        '''
        response = model.generate_content(prompt)
        clean_text = response.text.strip().removeprefix('```json').removesuffix('```').strip()
        return json.loads(clean_text)
    except Exception as e:
        print(f"Gemini Simulation Error: {e}")
        return mock_advanced_simulate(reg_text, industry, size, budget, employees, departments)

def generate_sop(reg_title: str, comp_name: str, dept_name: str) -> dict:
    if not settings.GEMINI_API_KEY:
        return mock_generate_sop(reg_title, comp_name, dept_name)
    try:
        model = genai.GenerativeModel('gemini-flash-latest')
        prompt = f'''
        You are an expert Compliance Operations Manager. Generate an actionable Standard Operating Procedure (SOP) for {comp_name}'s {dept_name} department to comply with {reg_title}.
        
        Return ONLY valid JSON matching this exact structure:
        {{
            "sop_content": "Markdown formatted SOP document.",
            "workflow_diagram": "Valid Mermaid.js graph TD string WITHOUT markdown code blocks wrapping it.",
            "step_by_step": ["string"],
            "required_documents": ["string"],
            "responsible_teams": ["string"],
            "timeline": [{{"milestone": "string", "day": "string"}}],
            "escalation_matrix": [{{"level": 1, "role": "string", "timeframe": "string"}}],
            "approval_flow": ["string (roles in order)"],
            "risk_controls": ["string"],
            "compliance_checklist": ["string"],
            "audit_checklist": ["string"],
            "training_requirements": ["string"],
            "evidence_required": ["string"],
            "review_frequency": "string"
        }}
        '''
        response = model.generate_content(prompt)
        clean_text = response.text.strip().removeprefix('```json').removesuffix('```').strip()
        return json.loads(clean_text)
    except Exception as e:
        print(f"Gemini SOP Error: {e}")
        return mock_generate_sop(reg_title, comp_name, dept_name)

def mock_compare_regulations(reg1_text: str, reg2_text: str) -> dict:
    return {
        'added_clauses': ['Mandatory daily reporting of intraday trades', 'Appoint a dedicated compliance officer for cyber security'],
        'removed_clauses': ['Weekly physical submissions to local branch'],
        'modified_obligations': [
            {'old': 'Submit quarterly reports', 'new': 'Submit monthly reports', 'impact': 'High'}
        ],
        'deadline_changes': [
            {'task': 'Financial Results', 'old_deadline': '45 days', 'new_deadline': '30 days'}
        ],
        'penalty_changes': [
            {'violation': 'Late submission', 'old_penalty': '10,000 INR/day', 'new_penalty': '50,000 INR/day'}
        ],
        'newly_affected_entities': ['High Frequency Traders', 'Proprietary Trading Desks'],
        'removed_entities': ['Tier 3 brokers'],
        'required_docs_added': ['Cybersecurity Audit Report'],
        'required_docs_removed': ['Physical Ledger Copy'],
        'operational_impact': 'High impact on compliance and IT teams due to increased reporting frequency.',
        'department_impact': [
            {'department': 'Compliance', 'impact_level': 'High', 'reason': 'Monthly submissions'},
            {'department': 'IT', 'impact_level': 'High', 'reason': 'System integration for daily reports'}
        ],
        'risk_analysis': 'Failure to comply will result in 5x higher penalties and potential trading suspension.',
        'recommendations': ['Automate daily reporting', 'Hire/assign cybersecurity officer'],
        'risk_score_diff': 15.5
    }

def mock_advanced_simulate(reg_text: str, industry: str, size: str, budget: float, employees: int, departments: list) -> dict:
    return {
        'overall_difficulty': 'High',
        'risk_level': 'Critical',
        'estimated_cost': budget * 0.15 if budget > 0 else 500000.0,
        'workforce_required': max(2.5, employees * 0.01),
        'implementation_time_days': 45,
        'training_requirements': ['Cybersecurity awareness', 'New reporting portal training'],
        'affected_departments': [
            {'name': d, 'workload_increase_hrs': 40, 'risk': 'High'} for d in departments
        ] if departments else [{'name': 'Compliance', 'workload_increase_hrs': 120, 'risk': 'High'}],
        'technology_changes': ['API Integration for reporting', 'Cloud storage upgrade'],
        'documentation_needed': ['Revised SOPs', 'Data privacy addendums'],
        'legal_review_needed': True,
        'audit_impact': 'Requires immediate internal audit before go-live',
        'operational_bottlenecks': ['IT team bandwidth', 'Vendor assessment delays'],
        'roadmap': [
            {'phase': 'Planning', 'duration_days': 10, 'status': 'todo'},
            {'phase': 'IT Integration', 'duration_days': 20, 'status': 'todo'},
            {'phase': 'Training', 'duration_days': 10, 'status': 'todo'},
            {'phase': 'Go-live & Audit', 'duration_days': 5, 'status': 'todo'}
        ]
    }

def mock_generate_sop(reg_title: str, comp_name: str, dept_name: str) -> dict:
    return {
        'sop_content': f'# Standard Operating Procedure\\n## Regulation: {reg_title}\\n**Company:** {comp_name} | **Department:** {dept_name}\\n\\n### 1. Objective\\nTo ensure complete adherence to {reg_title} within the {dept_name} department.\\n\\n### 2. Scope\\nApplies to all full-time employees and contractors in {dept_name}.\\n\\n### 3. Procedure\\n1. **Data Collection:** On the 1st of every month, extract transaction logs.\\n2. **Review:** Manager reviews logs for anomalies.\\n3. **Submission:** Upload approved logs to the SEBI portal by the 5th.\\n4. **Archival:** Store acknowledgment receipts in the secure vault.\\n',
        'workflow_diagram': 'graph TD\\nA[Collect Data] --> B{{Manager Review}}\\nB -->|Approved| C[Submit to Portal]\\nB -->|Rejected| D[Rectify Errors]\\nD --> B\\nC --> E[Archive Receipt]',
        'step_by_step': ['Collect Data', 'Manager Review', 'Submit to Portal', 'Archive Receipt'],
        'required_documents': ['Transaction Logs', 'Acknowledgment Receipts'],
        'responsible_teams': [dept_name, 'Internal Audit'],
        'timeline': [
            {'milestone': 'Data Collection', 'day': '1st of month'},
            {'milestone': 'Review', 'day': '3rd of month'},
            {'milestone': 'Submission', 'day': '5th of month'}
        ],
        'escalation_matrix': [
            {'level': 1, 'role': f'{dept_name} Head', 'timeframe': '24 hours'},
            {'level': 2, 'role': 'Chief Compliance Officer', 'timeframe': '48 hours'}
        ],
        'approval_flow': ['Analyst', 'Manager', 'CCO'],
        'risk_controls': ['Maker-Checker process', 'Automated data validation'],
        'compliance_checklist': ['Data extracted?', 'Reviewed by manager?', 'Submitted on time?'],
        'audit_checklist': ['Receipts saved?', 'Logs match submission?'],
        'training_requirements': ['Portal navigation', 'Error handling'],
        'evidence_required': ['System Logs', 'Portal Receipts'],
        'review_frequency': 'Quarterly'
    }
"""
    
    with open('app/services/ai_service.py', 'w') as f:
        f.writelines(good_lines)
        f.write(append_str)

if __name__ == '__main__':
    fix()
    print("Fixed!")
