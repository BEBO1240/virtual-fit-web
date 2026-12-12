VirtuFit front-end, ready for Vercel
1. Import this folder (or the GitHub repo containing it) in Vercel. Root Directory = the folder with package.json.
   Framework: Vite. Build: npm run build. Output: dist.
2. Do NOT set VITE_API_URL (empty = the app calls its own /api/v1/... and vercel.json forwards it to the AI tunnel).
3. Open vercel.json and set "destination" to your current tunnel URL, then redeploy. Notebook API has no /api/v1, so use:
     https://YOUR-TUNNEL-URL/:path*
   Keep /api/v1 in the destination only if your tunnel serves /api/v1/try-on (check https://YOUR-TUNNEL-URL/docs).
4. New tunnel URL every Kaggle session -> edit that one line and redeploy.
