# PyraAssets 🏆

> Premium IT Asset Management System — Next.js + Notion + NextAuth

---

## 🚀 Quick Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.local.example .env.local
```

Fill in your `.env.local`:
```env
NOTION_API_KEY=secret_xxxxxxxxxxxxxx
NOTION_DATABASE_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
ADMIN_PASSWORD=your_secure_password
VIEWER_PASSWORD=viewer_password
NEXTAUTH_SECRET=random_32_char_string
NEXTAUTH_URL=http://localhost:3000
```

### 3. Run locally
```bash
npm run dev
```

Visit: http://localhost:3000

---

## 🔐 Login Credentials

| Role   | Username | Password              | Access          |
|--------|----------|-----------------------|-----------------|
| Admin  | admin    | `ADMIN_PASSWORD` env  | Full access     |
| Viewer | viewer   | `VIEWER_PASSWORD` env | Read-only       |

---

## 📋 Notion Database Setup

Your Notion database must have these columns:

| Column Name       | Type     |
|-------------------|----------|
| Code              | Title    |
| Model             | Text     |
| Employee          | Text     |
| Monitor           | Text     |
| Location          | Select   |
| Status            | Select   |
| CPU               | Text     |
| RAM               | Text     |
| Storage (SSD)     | Text     |
| Storage (HDD)     | Text     |
| MAC               | Text     |
| OS                | Text     |
| VEGA              | Text     |
| Password          | Text     |
| Notes             | Text     |
| Date              | Date     |

**Location options:** Alexandria (Head Office), Cairo (Nasr City), Cairo (New Cairo), Giza (Sheikh Zayed), Remote / Home

**Status options:** Active (In Use), Stock (Available), Under Maintenance, Broken / Retired

---

## 🌐 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Add environment variables
vercel env add NOTION_API_KEY
vercel env add NOTION_DATABASE_ID
vercel env add ADMIN_PASSWORD
vercel env add VIEWER_PASSWORD
vercel env add NEXTAUTH_SECRET
vercel env add NEXTAUTH_URL

# Production deploy
vercel --prod
```

---

## 📦 Tech Stack

| Tech          | Purpose              |
|---------------|----------------------|
| Next.js 14    | Framework            |
| Tailwind CSS  | Styling              |
| Framer Motion | Animations           |
| Notion API    | Database             |
| NextAuth.js   | Authentication       |
| Recharts      | Analytics charts     |
| xlsx          | Excel export         |
| jsPDF         | PDF reports          |
| react-qr-code | QR codes per asset   |

---

## 📁 File Structure

```
pyra-assets/
├── components/
│   ├── AssetCard.js       # Card shown in grid
│   ├── AssetModal.js      # Detail + edit modal + QR
│   ├── Layout.js          # App shell
│   ├── Sidebar.js         # Navigation sidebar
│   └── StatsChart.js      # Analytics charts
├── pages/
│   ├── index.js           # Dashboard
│   ├── add.js             # Register new asset
│   ├── maintenance.js     # Maintenance log
│   ├── login.js           # Auth page
│   └── api/
│       ├── assets.js      # CRUD API
│       ├── maintenance.js # Maintenance log API
│       └── auth/
│           └── [...nextauth].js
├── utils/
│   ├── constants.js       # Locations, statuses
│   ├── generatePDF.js     # PDF export
│   ├── notion.js          # Notion client
│   └── withAuth.js        # Auth helpers
├── styles/
│   └── globals.css
├── .env.local.example
├── next.config.js
├── tailwind.config.js
└── vercel.json
```
"# ERB-Pyra" 
