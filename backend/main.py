from datetime import datetime, timedelta
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text
from sqlalchemy.orm import declarative_base, sessionmaker, Session

DATABASE_URL = "sqlite:///./nexgile.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()

class Record(Base):
    __tablename__ = "records"
    id = Column(Integer, primary_key=True, index=True)
    kind = Column(String, index=True)
    name = Column(String, index=True)
    customer = Column(String, default="Acme Manufacturing")
    status = Column(String, default="In Progress")
    site = Column(String, default="Plant A")
    owner = Column(String, default="Portal Admin")
    due_date = Column(String, default="")
    details = Column(Text, default="")

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    severity = Column(String, default="Info")
    message = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    read = Column(Integer, default=0)

Base.metadata.create_all(bind=engine)
app = FastAPI(title="Nexgile Customer Portal API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def seed(db: Session):
    if db.query(Record).count() == 0:
        samples = [
            ("Program","EV Powertrain Launch","Acme Manufacturing","On Track","Plant A","Priya","2027-02-15","Customer launch program"),
            ("Project","Battery Assembly Line","Acme Manufacturing","At Risk","Plant A","Arun","2027-01-20","Capacity and delivery review required"),
            ("Work Order","WO-1048","Northstar Motors","In Progress","Plant B","Kiran","2026-12-29","Assembly work order"),
            ("Milestone","Prototype Approval","Acme Manufacturing","Completed","Plant A","Priya","2026-12-18","Prototype sign-off"),
            ("Shipment","SHP-2081","Northstar Motors","Delayed","Plant B","Meena","2026-12-24","Shipment awaiting carrier update"),
            ("Supplier","Apex Components","Acme Manufacturing","Active","Plant A","Arun","","Electronics supplier"),
            ("Inventory Item/Lot","Battery Cell Lot B-77","Acme Manufacturing","Low Stock","Plant A","Kiran","","Inventory below reorder threshold"),
            ("NCR","NCR-301","Northstar Motors","Open","Plant B","Meena","2026-12-30","Quality non-conformance review"),
            ("BOM","BOM-EV-02","Acme Manufacturing","Approved","Plant A","Priya","","Electric vehicle battery bill of materials"),
            ("Document/Artifact","Safety Test Report","Acme Manufacturing","Review","Plant A","Arun","2026-12-26","Certification evidence document"),
        ]
        for row in samples:
            db.add(Record(kind=row[0], name=row[1], customer=row[2], status=row[3], site=row[4], owner=row[5], due_date=row[6], details=row[7]))
    if db.query(Alert).count() == 0:
        db.add_all([
            Alert(title="Shipment exception", severity="High", message="Shipment SHP-2081 is delayed. Confirm revised delivery date."),
            Alert(title="Quality review required", severity="Medium", message="NCR-301 requires an owner update before the due date."),
            Alert(title="Inventory threshold", severity="Low", message="Battery Cell Lot B-77 is below its reorder threshold."),
        ])
    db.commit()

@app.on_event("startup")
def startup():
    db = SessionLocal()
    seed(db)
    db.close()

@app.get("/")
def root():
    return {"message": "Nexgile Customer Portal API is running", "docs": "/docs"}

@app.get("/api/records")
def list_records(q: Optional[str] = None, kind: Optional[str] = None, status: Optional[str] = None, x_role: str = Header(default="Admin"), db: Session = Depends(get_db)):
    query = db.query(Record)
    if q:
        term = f"%{q}%"
        query = query.filter((Record.name.ilike(term)) | (Record.customer.ilike(term)) | (Record.details.ilike(term)))
    if kind and kind != "All":
        query = query.filter(Record.kind == kind)
    if status and status != "All":
        query = query.filter(Record.status == status)
    records = query.order_by(Record.id.desc()).all()
    # Demonstration segregation: customer users see only their assigned customer.
    if x_role == "Customer":
        records = [r for r in records if r.customer == "Acme Manufacturing"]
    return [{"id":r.id,"kind":r.kind,"name":r.name,"customer":r.customer,"status":r.status,"site":r.site,"owner":r.owner,"due_date":r.due_date,"details":r.details} for r in records]

class RecordIn(BaseModel):
    kind: str
    name: str
    customer: str = "Acme Manufacturing"
    status: str = "In Progress"
    site: str = "Plant A"
    owner: str = "Portal Admin"
    due_date: str = ""
    details: str = ""

@app.post("/api/records")
def create_record(item: RecordIn, db: Session = Depends(get_db)):
    record = Record(**item.model_dump())
    db.add(record); db.commit(); db.refresh(record)
    return {"id": record.id, "message": "Record created"}

@app.get("/api/summary")
def summary(db: Session = Depends(get_db)):
    records = db.query(Record).all()
    return {
        "programs": sum(r.kind == "Program" for r in records),
        "projects": sum(r.kind == "Project" for r in records),
        "open_work_orders": sum(r.kind == "Work Order" and r.status != "Completed" for r in records),
        "delayed_shipments": sum(r.kind == "Shipment" and r.status == "Delayed" for r in records),
        "quality_issues": sum(r.kind in ("NCR","CAPA/8D") and r.status not in ("Completed","Closed") for r in records),
        "at_risk": sum(r.status == "At Risk" for r in records)
    }

@app.get("/api/alerts")
def list_alerts(db: Session = Depends(get_db)):
    return [{"id":a.id,"title":a.title,"severity":a.severity,"message":a.message,"created_at":a.created_at.isoformat(),"read":a.read} for a in db.query(Alert).order_by(Alert.id.desc()).all()]

@app.post("/api/alerts/{alert_id}/read")
def mark_read(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert: raise HTTPException(404, "Alert not found")
    alert.read = 1; db.commit()
    return {"message":"Alert marked as read"}

@app.get("/api/integrations")
def integrations():
    return [
        {"system":"ERP","data":"PO invoices, customer master, item masters","status":"Demo connector"},
        {"system":"MES / Shop-floor","data":"Work order progress, machine/test results, yields, timestamps","status":"Demo connector"},
        {"system":"PLM / Engineering","data":"BOMs, ECO/ECR, drawings/specifications, revisions","status":"Demo connector"},
        {"system":"QMS / Lab","data":"NCR/CAPA, audits, certification/test artifacts","status":"Demo connector"},
        {"system":"WMS / Logistics","data":"Inventory, movements, shipments, tracking events","status":"Demo connector"}
    ]

@app.get("/api/health")
def health():
    return {"status":"healthy", "database":"SQLite"}
