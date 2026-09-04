# CafeQR - Mobile-First Digital Menu & Cash Ordering System

A full-stack, mobile-first QR ordering and cashier/kitchen management system for coffee shops, bakeries, and casual dining cafes.

Built with **React 19**, **Vite**, **Tailwind CSS**, **Cloud Firestore**, and **Google Gemini AI**.

---

## Deploying to GitHub & Vercel

### Step 1: Push / Export to GitHub

#### Option A: Direct 1-Click Export via Google AI Studio (Recommended)
1. In the top-right corner of Google AI Studio, click the **Settings / Menu** icon (or **Share / Export**).
2. Select **Export to GitHub** (or **Download ZIP**).
3. Choose your GitHub account and repository name (e.g. `cafe-qr-ordering`).
4. Click **Create Repository**. Your entire codebase will be committed and pushed immediately.

#### Option B: Push via Git CLI
If you prefer running Git locally:
```bash
# 1. Create a new empty repository on github.com (e.g. cafe-qr-ordering)
# 2. In this directory, link your GitHub repository and push:
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/cafe-qr-ordering.git
git branch -M main
git push -u origin main
```

---

### Step 2: Deploy to Vercel in 60 Seconds

1. **Sign in to Vercel**: Visit [vercel.com](https://vercel.com) and log in with your GitHub account.
2. **Add New Project**:
   - Click **"Add New..."** > **"Project"**.
   - Under *Import Git Repository*, locate your newly created `cafe-qr-ordering` repository and click **Import**.
3. **Configure Project Settings**:
   - **Framework Preset**: Vite (detected automatically).
   - **Root Directory**: `./` (leave default).
   - **Build Command**: `vite build` (handled automatically via `vercel.json`).
   - **Output Directory**: `dist` (handled automatically).
4. **Environment Variables**:
   Under **Environment Variables**, add:
   - `GEMINI_API_KEY`: Your Google Gemini API key (used by the AI menu photo scanner in `/api/generate-menu`).
5. **Deploy**:
   - Click **"Deploy"**.
   - Within seconds, Vercel will build and assign your production URL (e.g., `https://cafe-qr-ordering.vercel.app`).

---

## Features Included

- **Guest Mobile Ordering**: QR code scan, Dine-In (Table #) and Takeaway modes, item customization (milk, sweetness, temperature, size).
- **Kitchen Display System (KDS)**: Real-time orders, preparation timer progress bars, order statuses (Pending -> Preparing -> Ready -> Completed).
- **Cashier POS Station**: Cash tender calculator, receipt printing, payment confirmation, and 4-digit order PIN cancellation.
- **AI Menu Image Scanner**: Snap or upload physical paper menu photos to auto-populate menu items via Gemini AI.
- **Multi-Tenant Café Registry & Onboarding**: Generate unique café partitions with individual QR codes, store settings, and currencies.
- **Vercel Serverless Ready**: Native `/api/generate-menu` and `/api/health` handlers and `vercel.json` SPA routing rewrites.
