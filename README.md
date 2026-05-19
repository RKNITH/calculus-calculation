# CalculusEngine 🧮

A full-stack symbolic mathematics calculator built with **React + Vite** (frontend) and **Python + Flask + SymPy** (backend). Supports all major calculus operations with beautiful LaTeX rendering.

## Features

| Operation | Description |
|-----------|-------------|
| **Limits** | One/two-sided limits, limits at infinity |
| **Differentiation** | n-th order derivatives of any expression |
| **Indefinite Integration** | Symbolic antiderivatives |
| **Definite Integration** | Bounded integrals with numerical evaluation |
| **ODE** | Ordinary differential equations (1st & 2nd order) |
| **PDE** | Partial differential equations (basic cases) |
| **Laplace Transform** | Forward & inverse Laplace transforms |
| **Series Expansion** | Taylor & Maclaurin series |

## Tech Stack

- **Frontend**: React 18, Vite, KaTeX (LaTeX rendering), Axios
- **Backend**: Python 3.11, Flask, SymPy (symbolic math), SciPy
- **Deployment**: Render.com (static site + web service)

---

## Local Development

### 1. Backend (Python Flask)

```bash
cd backend
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5000
```

### 2. Frontend (React Vite)

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
# Proxies /api/* → http://localhost:5000
```

---

## Deploy to Render

### Option A: Using render.yaml (Recommended)

1. Push this project to a GitHub repository
2. Go to [render.com](https://render.com) → **New** → **Blueprint**
3. Connect your GitHub repo
4. Render will auto-detect `render.yaml` and create both services
5. **Important**: After the backend deploys, copy its URL (e.g. `https://calculus-backend.onrender.com`)
6. In the frontend service → **Environment** → Set `VITE_API_URL` to your backend URL
7. Trigger a redeploy of the frontend

### Option B: Manual Setup

#### Backend
1. Render Dashboard → New → Web Service
2. Connect repo, set **Root Directory** to `backend`
3. Build Command: `pip install -r requirements.txt`
4. Start Command: `gunicorn app:app --bind 0.0.0.0:$PORT --workers 2 --timeout 120`
5. Environment: Python 3.11

#### Frontend
1. Render Dashboard → New → Static Site
2. Connect repo, set **Root Directory** to `frontend`
3. Build Command: `npm install && npm run build`
4. Publish Directory: `dist`
5. Add Environment Variable: `VITE_API_URL` = your backend URL
6. Add Redirect/Rewrite: `/*` → `/index.html` (status 200)

---

## Expression Syntax

| Symbol | Input |
|--------|-------|
| x² | `x**2` |
| √x | `sqrt(x)` |
| eˣ | `exp(x)` |
| ln(x) | `log(x)` |
| π | `pi` |
| ∞ | `oo` |
| \|x\| | `Abs(x)` |
| sin, cos, tan | as-is |

## ODE Syntax

Use `y'` for dy/dx, `y''` for d²y/dx²:
- `y' - y = 0` → exponential growth
- `y'' + y = 0` → simple harmonic oscillator

## PDE Syntax

Use `.diff()` notation:
- `f(x,y).diff(x)` → ∂f/∂x
- `f(x,y).diff(x,x)` → ∂²f/∂x²

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/limit` | Compute limit |
| POST | `/api/differentiate` | Differentiation |
| POST | `/api/integrate` | Indefinite integral |
| POST | `/api/definite-integrate` | Definite integral |
| POST | `/api/ode` | Solve ODE |
| POST | `/api/pde` | Solve PDE |
| POST | `/api/laplace` | Laplace transform |
| POST | `/api/inverse-laplace` | Inverse Laplace |
| POST | `/api/series` | Series expansion |

## License

MIT
