from fastapi import FastAPI
from pydantic import BaseModel
import sqlite3
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# -------------------------------
# CORS – allow React frontend
# -------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------
# SQLITE SETUP
# -------------------------------
conn = sqlite3.connect("faults.db", check_same_thread=False)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS faults (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    equipment TEXT,
    fault_type TEXT,
    severity TEXT,
    status TEXT,
    description TEXT,
    detected_at TEXT
)
""")
conn.commit()


# -------------------------------
# Pydantic Model
# -------------------------------
class Fault(BaseModel):
    equipment: str
    fault_type: str
    severity: str
    status: str
    description: str
    detected_at: str


# -------------------------------
# Save Fault (from model)
# -------------------------------
@app.post("/save-fault")
def save_fault(fault: Fault):
    print("=== RECEIVED FAULT ===")
    print(fault.dict())

    cursor.execute("""
        INSERT INTO faults (equipment, fault_type, severity, status, description, detected_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        fault.equipment,
        fault.fault_type,
        fault.severity,
        fault.status,
        fault.description,
        fault.detected_at
    ))
    conn.commit()

    return {"message": "Fault saved successfully"}


# -------------------------------
# Get all faults
# -------------------------------
@app.get("/faults")
def get_faults():
    cursor.execute("SELECT * FROM faults ORDER BY id DESC")
    rows = cursor.fetchall()

    faults = []
    for r in rows:
        faults.append({
            "id": r[0],
            "equipment_name": r[1],      # FIXED
            "type": r[2],     # FIXED
            "severity": r[3],
            "status": r[4],
            "description": r[5],
            "detected_at": r[6]
        })

    return faults


# -------------------------------
# DELETE FAULT BY ID
# -------------------------------
@app.delete("/delete-fault/{fault_id}")
def delete_fault(fault_id: int):
    print(f"Deleting fault ID: {fault_id}")

    cursor.execute("DELETE FROM faults WHERE id = ?", (fault_id,))
    conn.commit()

    return {"message": "Fault deleted", "id": fault_id}

@app.get("/maintenance")
def get_maintenance_from_faults():
    cursor.execute("SELECT * FROM faults ORDER BY id DESC")
    rows = cursor.fetchall()

    tasks = []
    for r in rows:
        fault_id = r[0]
        equipment = r[1]
        fault_type = r[2]
        severity = r[3]
        status = r[4]
        description = r[5]
        detected_at = r[6]

        # Determine priority based on severity
        priority = "normal"
        if severity.lower() == "high":
            priority = "high"
        elif severity.lower() == "medium":
            priority = "medium"
        else:
            priority = "low"

        title = f"Maintenance for {fault_type}"
        assigned_to = "Technician Team"

        tasks.append({
            "id": fault_id,
            "title": title,
            "description": description,
            "equipment": equipment,
            "priority": priority,
            "date": detected_at,
            "assigned_to": assigned_to,
            "fault_type": fault_type,
            "severity": severity,
        })

    return {"tasks": tasks}

@app.get("/fault_stats")
def fault_stats():
    cursor.execute("SELECT severity FROM faults")
    rows = cursor.fetchall()

    severity_counts = {
        "High": 0,
        "Medium": 0,
        "Low": 0,
        "Unknown": 0
    }

    total_faults = len(rows)

    for row in rows:
        sev = (row[0] or "").strip().capitalize()
        if sev in severity_counts:
            severity_counts[sev] += 1
        else:
            severity_counts["Unknown"] += 1

    return {
        "total_faults": total_faults,
        "severity_breakdown": severity_counts
    }



