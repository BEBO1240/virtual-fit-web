# VirtuFit photo studio

A browser based photo studio with optional garment previews, photo upload from this device or a phone, a before and after comparison slider, and saved photos.

## Run locally

Open a terminal in this `front-end` folder and run:

```powershell
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

For phone QR uploads, keep the development server running while sending the photo to the studio.

## Other commands

```powershell
npm run build
npm run lint
```

The server code in `server.ts` handles the optional phone to computer photo transfer. The app stores saved photos in the browser.
