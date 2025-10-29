# Third-Party Services & API Requirements

This document outlines all external services, APIs, and third-party accounts required to run The Farm web application in production.

## Required Services & Accounts

### **1. Database Services**
#### **REQUIRED** — **PostgreSQL Database** 
- **Purpose**: Primary data storage for venues, tours, makers, users, and content
- **Recommended Providers**:
    - [Railway](https://railway.app/) — Easy deployment *(currently in use)*
    - [Supabase](https://supabase.com/) — PostgreSQL with built-in features
    - [Heroku Postgres](https://www.heroku.com/postgres) — Managed PostgreSQL
    - [Amazon RDS](https://aws.amazon.com/rds/) — Enterprise option
- **Environment Variable**: `DATABASE_URL`
- **Account Required**: Yes
- **Cost**: Free tier available on most providers, scales with usage

### **2. Hosting & Deployment**
#### **REQUIRED** — **Netlify**
- **Purpose**: Frontend hosting and serverless functions
- **Website**: [netlify.com](https://netlify.com)
- **Current Site**: `https://superb-pastelito-ac2994.netlify.app/`
- **Account Required**: Yes
- **Cost**: Free tier includes 100GB bandwidth/month
- **Features Used**:
    - Static site hosting
    - Serverless functions
    - Continuous deployment
    - Custom domains

#### **Alternative Hosting Options**
- **Vercel**: Similar to Netlify, good for React apps
- **GitHub Pages**: Free static hosting (limited functionality)
- **AWS S3 + CloudFront**: Enterprise-grade hosting

### **3. Maps & Location Services**
#### NO ACCOUNT REQUIRED — **OpenStreetMap/Leaflet**
- **Purpose**: Interactive mapping functionality
- **Website**: [leafletjs.com](https://leafletjs.com/)
- **Account Required**: No
- **Cost**: Free
- **Note**: Uses open-source mapping data, no API limits

### **5. Authentication & Security**
#### SELF-HOSTED — **JWT Tokens**
- **Purpose**: User authentication
- **Implementation**: Self-hosted using `jsonwebtoken` library
- **Environment Variable**: `JWT_SECRET`
- **Account Required**: No
- **Setup**: Generate a secure random string for JWT_SECRET

## 🔧 Environment Variables Setup

### **Required Environment Variables**

```bash
# API Configuration
VITE_API_URL=https://your-api-domain.com/api
NODE_ENV=production

# Database
DATABASE_URL=postgresql://username:password@host:port/database

# Authentication
JWT_SECRET=your-super-secure-random-string-here

# Content Management (if using TinyMCE)
VITE_TINYMCE_API_KEY=your-tinymce-api-key

# Optional: Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```
