
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import rooms, tasks, guest_requests
from app.database import Base, engine
from app.models import Room, CleaningTask, GuestRequest


app = FastAPI(
    title="Butler Housekeeping API",
    description="Hotel housekeeping management system",
    version="1.0.0"
)


# Create database tables when the application starts
@app.on_event("startup")
def create_tables():
    Base.metadata.create_all(bind=engine)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://butler-frontend-id4g.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routes
app.include_router(rooms.router)
app.include_router(tasks.router)
app.include_router(guest_requests.router)


@app.get("/")
def root():
    return {
        "message": "Butler Housekeeping API is running!",
        "status": "healthy"
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8001,
        reload=False
    )
