# 🚀 Freelance Conversion OS

**Freelance Conversion OS** is a SaaS platform that helps freelancers analyze, improve, and optimize their conversion performance.

It evaluates profile strength, proposal quality, pricing clarity, and niche positioning — then generates a structured improvement roadmap with AI-powered recommendations.

---

## 🏗 Tech Stack

### Frontend
| Technology | Version |
|---|---|
| Next.js (App Router) | 16.x |
| React | 19.x |
| TypeScript | 5.x |
| Tailwind CSS | 4.x |
| Framer Motion | 12.x |
| Lucide React | Latest |

### Backend
| Technology | Purpose |
|---|---|
| FastAPI | REST API framework |
| PostgreSQL | Primary database |
| SQLAlchemy | ORM |
| Pydantic v2 | Data validation |
| Alembic | Database migrations |
| python-jose | JWT authentication |
| Passlib + bcrypt | Password hashing |
| Stripe | Billing & subscriptions |

---

## 🎯 Core Features

### ✅ Public Assessment Tool
- 15 structured questions across key freelance dimensions
- Weighted scoring engine (0–100)
- Risk classification: **High Risk** / **Needs Improvement** / **Healthy**
- 3 free improvement suggestions shown on results

### ✅ Authentication
- JWT-based auth (access token: 15 min, refresh token: 7 days)
- Secure password hashing with bcrypt
- Token refresh flow

### ✅ Subscription & Billing
- Stripe Checkout integration
- Stripe Webhook verification
- Subscription-based feature gating (Free / Pro)

### ✅ Full Pro Report
- Detailed category breakdown
- 10+ personalized recommendations
- Structured 30-day improvement roadmap

---

## 📂 Project Structure

```
freelance-conversion-os/
│
├── frontend/                   # Next.js 16 App Router application
│   ├── src/
│   │   ├── app/                # Pages & layouts (App Router)
│   │   └── components/         # Shared UI components
│   ├── public/                 # Static assets
│   ├── package.json
│   └── .env.local.example
│
├── backend/                    # FastAPI application
│   ├── app/
│   │   ├── main.py             # FastAPI app entry point
│   │   ├── core/               # Config, security, database
│   │   ├── models/             # SQLAlchemy models
│   │   ├── schemas/            # Pydantic schemas
│   │   ├── api/routes/         # API route handlers
│   │   └── services/           # Business logic
│   ├── alembic/                # Database migrations
│   ├── scripts/                # Utility scripts
│   ├── requirements.txt
│   └── .env.example
│
└── README.md
```

---

## ⚙️ Local Development Setup

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 15+

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/freelance-conversion-os.git
cd freelance-conversion-os
```

### 2️⃣ Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment variables
cp .env.example .env

# Run database migrations
alembic upgrade head

# Start development server
uvicorn app.main:app --reload
```

The backend will be available at: `http://localhost:8000`
Interactive API docs: `http://localhost:8000/docs`

### 3️⃣ Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy and configure environment variables
cp .env.local.example .env.local

# Start development server
npm run dev
```

The frontend will be available at: `http://localhost:3000`

---

## 🔐 Environment Variables

### Backend — `backend/.env`

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/fcos

# JWT Auth
SECRET_KEY=your_secret_key_min_32_chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...

# CORS
FRONTEND_URL=http://localhost:3000
```

### Frontend — `frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest tests/ -v
```

### Frontend Lint
```bash
cd frontend
npm run lint
```

---

## 🚀 Deployment

### Recommended Stack
| Layer | Service |
|---|---|
| Frontend | [Vercel](https://vercel.com) |
| Backend | [Render](https://render.com) or [Railway](https://railway.app) |
| Database | [Supabase](https://supabase.com) or [Neon](https://neon.tech) |

### Deployment Steps
1. Push code to GitHub
2. Connect **Vercel** to the `frontend/` directory
3. Connect **Render** (or Railway) to the `backend/` directory
4. Set all environment variables in each platform's dashboard
5. Configure the Stripe Webhook endpoint to your deployed backend URL
6. Run `alembic upgrade head` on the production database

---

## 📡 API Overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | No | Register new user |
| `POST` | `/api/auth/login` | No | Login & get tokens |
| `POST` | `/api/auth/refresh` | No | Refresh access token |
| `GET` | `/api/users/me` | Yes | Get current user |
| `POST` | `/api/assessment/submit` | No | Submit assessment |
| `GET` | `/api/assessment/report/{id}` | Yes | Get full Pro report |
| `POST` | `/api/billing/checkout` | Yes | Create Stripe checkout session |
| `POST` | `/api/billing/webhook` | No | Stripe webhook handler |

Full interactive API documentation available at `/docs` when running locally.

---

## 📝 License

This project is licensed under the [MIT License](LICENSE).