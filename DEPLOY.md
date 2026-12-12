# VirtuFit: deploy in 4 steps

Browser (Vercel)  ->  FastAPI backend (Render)  ->  Model on Kaggle GPU (ngrok)

Vercel cannot host the FastAPI backend: jobs run up to 15 minutes and are kept in memory,
while Vercel functions are short-lived and stateless. So the backend goes on Render.

## 1. Start the model (Kaggle, GPU T4)
Run `notebook/VirtuFit_TryOn_1.ipynb` top to bottom. The last cell prints
`VIRTUFIT_AI_URL = https://xxxx.ngrok-free.app/try-on`. Copy it.
Keep the notebook running while the demo is live.

## 2. Deploy the backend (Render, free plan is enough)
1. Push this folder to GitHub.
2. Render -> New -> Blueprint (reads backend/render.yaml), or New Web Service with root `backend`.
3. Environment variables:
   - VIRTUFIT_AI_URL = the URL from step 1 (must end with /try-on)
   - CORS_ALLOWED_ORIGINS = your Vercel URL (set after step 3, then redeploy)
4. Check https://<your-render-app>.onrender.com/health -> {"status":"healthy"}

## 3. Deploy the frontend (Vercel)
1. Vercel -> Add New -> Project -> import the repo.
2. Root Directory: Front-end/Virtufit. Framework: Vite (build: npm run build, output: dist).
3. Environment variable: VITE_API_URL = https://<your-render-app>.onrender.com
4. Deploy, then put the Vercel URL into Render's CORS_ALLOWED_ORIGINS and redeploy Render.

## 4. Test
Vercel link -> Studio -> choose a person photo -> upload a garment -> "Try on with AI".
Expected: "queued" -> "The AI is generating..." -> result image.

## Every new Kaggle session
ngrok gives a new URL each time: update VIRTUFIT_AI_URL on Render (it restarts automatically).
Render's free plan sleeps after inactivity: open /health a minute before the demo.

## What was fixed
- The backend rejected the model's `processing` status, so every job failed. It now accepts it.
- The backend now sends `ngrok-skip-browser-warning` so the free ngrok warning page can't break API calls.

## Fast path with CLIs (after step 2)
    npm i -g vercel
    cd Front-end/Virtufit
    vercel --prod -e VITE_API_URL=https://<your-render-app>.onrender.com
(Vite reads VITE_API_URL at build time, so set it before the build, as above.)

## Test locally without a GPU
    python -m pip install -r backend/requirements.txt
    python -m uvicorn tools.mock_worker:app --port 8001 &
    cd backend && VIRTUFIT_AI_URL=http://127.0.0.1:8001/try-on CORS_ALLOWED_ORIGINS=http://localhost:5173 uvicorn main:app --port 8000 &
    cd Front-end/Virtufit && echo VITE_API_URL=http://localhost:8000 > .env && npm ci && npm run dev:frontend
`tools/mock_worker.py` behaves like the notebook (same routes and statuses) but returns a fake image.

## Verified before delivery
Real headless-Chromium run: Studio -> sample person -> upload garment -> Try on with AI ->
queued -> generating -> result image 768x1024 displayed (backend + mock worker, CORS checked).
Not verified: the real Leffa/CLIP model on Kaggle, and the live Vercel/Render deployments.
