# GST Compliant Invoice Generator & Calculator

A secure, high-performance, and privacy-first web application to create, calculate, preview, and download GST-compliant invoices. Built with a Stripe/Linear-inspired modern SaaS aesthetic, this tool helps digital creators, freelancers, and businesses compile professional billing documents instantly.

---

## 🚀 Live Demo & Deployment
This application is optimized for zero-cost deployment on the **Vercel Hobby Plan** using public GitHub repositories and serverless API endpoints.

---

## 🛠️ Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Emerald SaaS theme configuration)
- **PDF Compilation Engine**: `@react-pdf/renderer` (serverless execution via `/api/pdf`)
- **Icons**: `lucide-react`
- **Data Persistence**: Browser `localStorage` (100% private, no database required)

---

## 🌟 Core Features
1. **Interactive Form & Live Preview**: Real-time side-by-side builder. Watch calculations and formatting compile instantly as you type.
2. **Indian GST Calculation**: Automatic tax splitting into CGST (Central GST) and SGST (State GST) based on configurable item rates (0%, 5%, 12%, 18%, 28%).
3. **Fidelity PDF Output**: Compiles high-resolution, print-ready PDF invoices using pure JavaScript layouts (avoiding unicode glitches in standard renderers).
4. **Local Invoice History**: CRUD interface to edit, duplicate, delete, and manage previous invoices directly in your browser.
5. **Form Validation**: Strict client-side validation for required fields, non-negative inputs, and proper Indian GSTIN regex checks.

---

## 💻 Local Setup & Development

### 1. Prerequisites
Ensure you have **Node.js 18.x** or higher installed.

### 2. Installation
Clone this repository and run the package installer:
```bash
npm install
```

### 3. Run Development Server
Start the local server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to run the application.

### 4. Build for Production
To build and check compilation:
```bash
npm run build
```

---

## ☁️ Step-by-Step Vercel Deploy Guide

Deploy this application to Vercel for free in under 5 minutes:

### Step 1: Initialize Git
Run the following commands in your local project root:
```bash
git init
git add .
git commit -m "feat: initial invoice builder release"
```

### Step 2: Push to GitHub
1. Go to [GitHub](https://github.com) and create a new **Public** repository named `gst-invoice-calculator`.
2. Connect your local branch and push your code:
```bash
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/gst-invoice-calculator.git
git push -u origin main
```

### Step 3: Deploy to Vercel
1. Go to [Vercel](https://vercel.com) and log in with your GitHub account.
2. Click **Add New** -> **Project**.
3. Import your `gst-invoice-calculator` repository from the list.
4. Keep the default configurations (Vercel automatically detects Next.js, configures the Build Command `next build`, and Output Directory `.next`).
5. Click **Deploy**.
6. Wait 1–2 minutes. Vercel will build your static files and package the `/api/pdf` serverless function.
7. Once complete, confirm and navigate to your new live `.vercel.app` URL!

---

## 🔒 Security & Pricing Confirmation
- **Data Privacy**: No business financial details, customer names, or item prices are sent to any remote database. Everything remains inside your browser sandbox.
- **Zero Paid Dependencies**: This project uses **zero** paid services, **zero** third-party API subscriptions, and **zero** credit card requirements. All libraries used (`@react-pdf/renderer`, `lucide-react`, `tailwindcss`) are open-source and free for commercial use.

---

## ✍️ Author & Contact
* **Developer Name**: Gollapudi Sarath Chandra
* **Developer Email**: [gollapudisarath404@gmail.com](mailto:gollapudisarath404@gmail.com)
* **Partner Portal**: [Digital Heroes](https://digitalheroesco.com) (Built for Digital Heroes)
