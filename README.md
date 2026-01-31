# BizFlow AI - AI-Based Business Process Analyzer for UMKM

<div align="center">
  <h3>🚀 Empowering Indonesian SMEs with AI-Powered Business Insights</h3>
</div>

## 📋 Overview

BizFlow AI adalah sistem analisis proses bisnis berbasis AI yang dirancang khusus untuk UMKM Indonesia. Sistem ini membantu pelaku usaha menganalisis kesehatan bisnis mereka secara otomatis dan memberikan rekomendasi perbaikan yang actionable.

### ✨ Key Features

- **AI-Powered Analysis**: Algoritma machine learning menganalisis 4 kategori proses bisnis (Financial, Operational, Sales, Inventory)
- **Health Scoring**: Skor kesehatan bisnis 0-100 dengan visualisasi yang intuitif
- **Smart Recommendations**: Rekomendasi berbasis data dengan langkah-langkah konkret
- **Progress Tracking**: Pantau perkembangan bisnis dari waktu ke waktu
- **UMKM Focused**: Dirancang sesuai kebutuhan dan karakteristik UMKM Indonesia

## 🏗️ Architecture

```
BizFlow AI System
├── Frontend (Next.js + TypeScript)
│   ├── Landing Page
│   ├── Authentication (Login/Register)
│   ├── Dashboard
│   ├── Business Profile Management
│   ├── Process Input Wizard
│   └── Analysis Results & Recommendations
│
├── Backend (Node.js + Express)
│   ├── REST API
│   ├── Authentication (JWT)
│   ├── Business Logic
│   └── Database (PostgreSQL + Prisma)
│
└── AI Engine (Python + FastAPI)
    ├── Feature Engineering
    ├── Multi-Method Analysis
    │   ├── K-Means Clustering
    │   ├── Random Forest
    │   └── Rule-Based Reasoning
    └── Recommendation Generation
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, Framer Motion |
| State Management | Zustand, React Query |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| AI Engine | Python, FastAPI, scikit-learn, NumPy, Pandas |
| Authentication | JWT, bcrypt |

## 📁 Project Structure

```
bizflow-ai/
├── src/                    # Next.js Frontend
│   ├── app/               # App Router pages
│   ├── components/        # React components
│   ├── lib/               # Utilities
│   ├── services/          # API services
│   ├── stores/            # Zustand stores
│   └── types/             # TypeScript types
│
├── backend/               # Node.js Backend
│   ├── prisma/           # Database schema
│   └── src/
│       ├── middleware/   # Express middleware
│       ├── routes/       # API routes
│       └── lib/          # Utilities
│
└── ai-engine/            # Python AI Engine
    └── app/
        ├── api/          # FastAPI routes
        ├── models/       # Pydantic schemas
        └── services/     # AI analysis logic
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- PostgreSQL 14+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd bizflow-ai
   ```

2. **Install Frontend Dependencies**
   ```bash
   npm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

4. **Install AI Engine Dependencies**
   ```bash
   cd ai-engine
   pip install -r requirements.txt
   ```

5. **Setup Environment Variables**
   ```bash
   # Copy environment templates
   cp backend/.env.example backend/.env
   cp ai-engine/.env.example ai-engine/.env
   
   # Edit with your configuration
   ```

6. **Setup Database**
   ```bash
   cd backend
   npx prisma generate
   npx prisma db push
   ```

### Running the Application

**Development Mode:**

```bash
# Terminal 1: Frontend (Next.js)
npm run dev

# Terminal 2: Backend (Express)
cd backend && npm run dev

# Terminal 3: AI Engine (FastAPI)
cd ai-engine && python main.py
```

Access the application at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- AI Engine: http://localhost:8000

## 📊 Analysis Categories

| Category | Metrics |
|----------|---------|
| **Financial** | Revenue, Expenses, Profit Margin, COGS |
| **Operational** | Production Efficiency, Defect Rate, On-Time Delivery |
| **Sales** | Transactions, Customer Acquisition, Retention Rate |
| **Inventory** | Stock Turnover, Stockout Frequency |

## 🔒 Security Features

- JWT-based authentication with refresh tokens
- Password hashing with bcrypt (12 rounds)
- Input validation with Zod
- Rate limiting
- CORS configuration
- Helmet security headers

## 📱 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Logout

### Business Profile
- `GET /api/v1/business-profile` - Get profile
- `POST /api/v1/business-profile` - Create profile
- `PUT /api/v1/business-profile` - Update profile

### Process Input
- `GET /api/v1/process-inputs` - List inputs
- `POST /api/v1/process-inputs` - Create input
- `POST /api/v1/process-inputs/:id/submit` - Submit for analysis

### Analysis
- `POST /api/v1/analysis/:processInputId` - Trigger analysis
- `GET /api/v1/analysis/:analysisId` - Get results
- `GET /api/v1/analysis/history` - Get history

## 📄 License

This project is developed for educational purposes.

## 👥 Contributors

BizFlow AI Team

---

<div align="center">
  <p>Made with ❤️ for Indonesian UMKM</p>
</div>
