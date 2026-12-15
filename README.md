# Butler – AI-Powered Hotel Housekeeping Management System

Butler is an AI-powered hotel housekeeping management system designed to streamline room management, automate cleaning task workflows, and intelligently process guest requests.

The application helps hotel staff manage room statuses, assign housekeeping tasks, and handle guest requests using AI-powered action extraction with human approval for ambiguous requests.

## 🚀 Features

- **Room Management:** Track hotel rooms based on their current status – Occupied, Dirty, and Ready.
- **Housekeeping Management:** Automatically generate cleaning tasks when guests check out.
- **Task Assignment:** Assign housekeeping tasks to staff members and track their completion.
- **AI-Powered Guest Requests:** Use Groq LLM to understand natural-language guest requests and extract actionable tasks.
- **Human-in-the-Loop Approval:** Send ambiguous AI-generated actions for staff review before processing.
- **REST API:** Backend APIs built using FastAPI for managing rooms, tasks, and guest requests.
- **Database Integration:** Persistent data storage using PostgreSQL and SQLAlchemy.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Driver | Psycopg |
| AI Integration | Groq API |
| Server | Uvicorn |
| API Testing | Swagger UI |

## 🏗️ System Architecture

```text
React Frontend (Vite)
        |
        | HTTP Requests
        v
FastAPI Backend
        |
        |---- Room Management
        |
        |---- Housekeeping Tasks
        |
        |---- Guest Request Processing
                    |
                    v
                Groq LLM
                    |
                    v
             Action Extraction
                    |
                    v
             Staff Review
        |
        v
SQLAlchemy ORM
        |
        v
PostgreSQL Database
```

## ⚙️ Core Workflows

### 1. Room Management
- Rooms are categorized as Occupied, Dirty, or Ready.
- Room statuses are updated based on housekeeping operations.
- Staff can view and manage room information.

### 2. Housekeeping Workflow
- When a guest checks out, the room status changes to Dirty.
- A cleaning task is automatically generated.
- Staff can be assigned to the cleaning task.
- Once cleaning is completed, the room status changes to Ready.

### 3. AI-Powered Guest Request Processing

Guests can submit requests using natural language.

**Example:**

"Can I have extra towels, and please skip cleaning today."

The Groq LLM processes the request and extracts structured actions:

```json
{
  "actions": [
    "towel_delivery",
    "do_not_clean"
  ]
}
```

- AI converts unstructured guest messages into structured actions.
- Ambiguous actions are sent for staff review.
- Staff can approve or reject proposed actions before processing.

## 📁 Project Structure

```text
Butler/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── database.py
│   │   ├── main.py
│   │   └── ...
│   │
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   │
│   └── package.json
│
└── README.md
```

*Note: The structure above represents the main application layout. Adjust individual folders and files to match the actual repository.*

## 💻 Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- PostgreSQL
- Groq API Key

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Butler
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

**Windows:**

```bash
python -m venv venv
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Environment Variables

Create a `.env` file inside the backend directory:

```env
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/butler_db

GROQ_API_KEY=your_groq_api_key

GROQ_MODEL=your_configured_groq_model
```

Replace the placeholder values with your actual PostgreSQL credentials and Groq API configuration.

Never commit your `.env` file or expose API keys publicly.

### 4. Initialize the Database

Run the database initialization command if your project includes the initialization module:

```bash
python -m app.init_db
```

### 5. Run the Backend

```bash
uvicorn app.main:app --reload
```

Backend runs at:

`http://localhost:8000`

Swagger API documentation:

`http://localhost:8000/docs`

### 6. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔐 Security

- API credentials are managed through environment variables.
- Sensitive configuration files are excluded from version control.
- AI-generated ambiguous actions require staff approval before processing.

## 🎯 Project Objective

The goal of Butler is to improve hotel housekeeping efficiency by combining traditional room and task management with AI-powered natural-language processing.

By introducing human-in-the-loop AI workflows, Butler aims to reduce manual effort while ensuring that important guest requests remain under staff control.

## 👨‍💻 Author

**Vansh Rotkar**

B.E. – Artificial Intelligence and Data Science

Thadomal Shahani Engineering College

---

*Built with Python, FastAPI, React, PostgreSQL, and Generative AI.*
