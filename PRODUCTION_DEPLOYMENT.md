# OptiScale Production Deployment Guide

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Database Setup](#database-setup)
3. [Environment Configuration](#environment-configuration)
4. [Stripe Integration](#stripe-integration)
5. [Deployment](#deployment)
6. [Testing & Validation](#testing--validation)
7. [Monitoring](#monitoring)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Services

| Service | Purpose | Signup Link |
|---------|---------|-------------|
| Vercel | Application hosting | https://vercel.com |
| Supabase | Database & Auth | https://supabase.com |
| TexAu | Profile enrichment | https://texau.com |
| OpenAI | AI analysis | https://platform.openai.com |
| Stripe | Billing (optional) | https://stripe.com |

### Required Tools

```bash
# Install Node.js 20+
node -v  # Should be >= 20.0.0

# Install Vercel CLI
npm install -g vercel

# Install Supabase CLI (optional)
npm install -g supabase
```

---

## Database Setup

### Step 1: Create Supabase Project

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Choose a name (e.g., "optiscale-prod")
4. Set a strong database password
5. Select region closest to your users

### Step 2: Run SQL Migrations

In Supabase SQL Editor, execute scripts **in order**:

#### Script 1: Core Schema
```sql
-- Copy contents from scripts/001_create_schema.sql
-- Creates: users, organizations, campaigns, leads, credit_transactions
```

#### Script 2: User Triggers
```sql
-- Copy contents from scripts/002_create_user_trigger.sql
-- Auto-creates organization and user profile on signup
```

#### Script 3: Helper Functions
```sql
-- Copy contents from scripts/003_add_rpc_functions.sql
-- RPC functions for stats and analytics
```

#### Script 4: Demo Data (Optional)
```sql
-- Copy contents from scripts/004_create_demo_data.sql
-- Pre-populates demo campaign with sample leads
```

### Step 3: Verify RLS Policies

Run this query to confirm Row Level Security is enabled:

```sql
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

All tables should show `rowsecurity = true`.

---

## Environment Configuration

### Step 1: Gather Credentials

#### Supabase Variables
```bash
# From Supabase Dashboard → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Development redirect
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
```

#### Application URLs
```bash
NEXT_PUBLIC_URL=https://your-domain.vercel.app
```

#### API Keys
```bash
# TexAu API (from TexAu dashboard)
B2B_ENRICHMENT_API_KEY=ta_xxxxxxxxxxxxxxxx

# OpenAI API (from OpenAI platform)
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
```

#### Stripe (Optional)
```bash
# From Stripe Dashboard → Developers → API Keys
STRIPE_SECRET_KEY=sk_live_xxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx

# Webhook secret (created in Step 3)
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Price IDs (created in Stripe Products)
NEXT_PUBLIC_STRIPE_PRICE_STARTER=price_xxxxx
NEXT_PUBLIC_STRIPE_PRICE_PRO=price_xxxxx
```

### Step 2: Add to Vercel

```bash
# Via Vercel CLI
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# ... repeat for all variables

# Or via Vercel Dashboard
# Settings → Environment Variables → Add
```

---

## Stripe Integration

### Step 1: Create Products

1. Go to Stripe Dashboard → Products
2. Create three products:

**Starter Plan**
- Name: OptiScale Starter
- Price: $49/month
- Description: 500 enrichment credits per month
- Copy Price ID → `NEXT_PUBLIC_STRIPE_PRICE_STARTER`

**Professional Plan**
- Name: OptiScale Professional
- Price: $149/month
- Description: 2,000 enrichment credits per month
- Copy Price ID → `NEXT_PUBLIC_STRIPE_PRICE_PRO`

**Enterprise Plan**
- Name: OptiScale Enterprise
- Price: Custom
- Description: Unlimited credits with volume discounts

### Step 2: Configure Webhook

1. Go to Developers → Webhooks
2. Click "Add endpoint"
3. Endpoint URL: `https://your-domain.vercel.app/api/webhook/stripe`
4. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy "Signing secret" → `STRIPE_WEBHOOK_SECRET`

### Step 3: Test Webhook

```bash
# Install Stripe CLI
stripe listen --forward-to localhost:3000/api/webhook/stripe

# Trigger test event
stripe trigger customer.subscription.created
```

---

## Deployment

### Option 1: Deploy via GitHub (Recommended)

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/optiscale.git
git push -u origin main
```

2. **Import to Vercel**
   - Go to https://vercel.com/new
   - Click "Import Git Repository"
   - Select your OptiScale repo
   - Configure project:
     - Framework: Next.js
     - Root Directory: ./
     - Build Command: `next build`
     - Output Directory: `.next`

3. **Add Environment Variables**
   - Paste all env vars from previous step
   - Click "Deploy"

### Option 2: Deploy via CLI

```bash
# Login to Vercel
vercel login

# Deploy to production
vercel --prod

# Follow prompts to link project
```

### Post-Deploy Configuration

1. **Set Custom Domain** (optional)
   - Vercel Dashboard → Domains
   - Add your custom domain
   - Update DNS records as instructed

2. **Configure Redirects**
   - Add `vercel.json` if needed for custom routing

---

## Testing & Validation

### 1. Health Check

```bash
curl https://your-domain.vercel.app/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2025-01-15T10:30:00Z",
  "checks": {
    "database": "ok",
    "environment": "ok"
  }
}
```

### 2. Authentication Flow

- [ ] Visit `/auth/sign-up`
- [ ] Register with test email
- [ ] Check email for confirmation link
- [ ] Confirm email
- [ ] Login at `/auth/login`
- [ ] Verify redirect to `/dashboard`

### 3. Campaign Creation

- [ ] Click "New Campaign"
- [ ] Name campaign "Test Campaign"
- [ ] Upload sample CSV with LinkedIn URLs
- [ ] Verify leads appear in campaign
- [ ] Check campaign status updates

### 4. Enrichment Processing

- [ ] Select a lead
- [ ] Click "Enrich" button
- [ ] Verify progress indicator
- [ ] Check enriched data populates:
  - [ ] Email address found
  - [ ] Phone number found
  - [ ] AI analysis completed
  - [ ] Interest level assigned
  - [ ] Outreach text generated

### 5. Credit System

- [ ] Check initial free credits (10)
- [ ] Process enrichment
- [ ] Verify credit deduction
- [ ] View transaction history at `/credits`

### 6. Stripe Billing (if enabled)

- [ ] Go to `/pricing`
- [ ] Click "Subscribe" on Starter plan
- [ ] Use test card: `4242 4242 4242 4242`
- [ ] Complete checkout
- [ ] Verify subscription in dashboard
- [ ] Check credits allocated (500)

---

## Monitoring

### Vercel Analytics

Enable in Vercel Dashboard:
- Analytics → Enable
- Tracks page views, performance, Web Vitals

### Custom Metrics

Monitor these endpoints:

```bash
# Application health
curl https://your-domain.vercel.app/api/health

# Database status
# Check Supabase Dashboard → Database → Connection Pool
```

### Error Tracking

Set up Sentry (optional):
```bash
npm install @sentry/nextjs
npx @sentry/wizard -i nextjs
```

### Log Monitoring

View logs in:
- Vercel Dashboard → Deployments → Select deployment → Logs
- Supabase Dashboard → Database → Logs

---

## Troubleshooting

### Common Issues

#### 1. "Failed to enrich lead"

**Causes:**
- Invalid TexAu API key
- Rate limit exceeded
- LinkedIn URL format incorrect

**Solutions:**
```bash
# Verify API key
echo $B2B_ENRICHMENT_API_KEY

# Check lead format
# Should be: https://www.linkedin.com/in/username/
```

#### 2. "Unauthorized" after login

**Causes:**
- RLS policies not applied
- Email not confirmed
- Session expired

**Solutions:**
```sql
-- Check RLS policies
SELECT * FROM pg_policies WHERE schemaname = 'public';

-- Verify user email confirmed
SELECT id, email, email_confirmed_at FROM auth.users;
```

#### 3. Stripe webhook failures

**Causes:**
- Wrong webhook secret
- Endpoint not reachable
- Missing event handlers

**Solutions:**
```bash
# Test webhook locally
stripe listen --forward-to localhost:3000/api/webhook/stripe

# Check Vercel function logs
vercel logs --follow
```

#### 4. High API costs

**Optimization:**
- Implement request caching
- Batch process leads
- Set rate limits per user
- Use cheaper models for simple tasks

---

## Performance Optimization

### Database Indexes

```sql
-- Add indexes for frequent queries
CREATE INDEX idx_leads_campaign_id ON leads(campaign_id);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_credit_transactions_user_id ON credit_transactions(user_id);
```

### Caching Strategy

```typescript
// lib/cache.ts
import { unstable_cache } from 'next/cache'

export const getCachedProfile = unstable_cache(
  async (profileUrl: string) => {
    return await enrichProfile(profileUrl)
  },
  ['profile-enrichment'],
  { revalidate: 86400 } // 24 hours
)
```

### Rate Limiting

Consider adding Upstash Redis:
```bash
npm install @upstash/redis @upstash/ratelimit
```

---

## Security Checklist

Before going live:

- [x] RLS enabled on all tables
- [x] Environment variables secured
- [x] Stripe webhook signature verification
- [x] API rate limiting implemented
- [x] HTTPS enforced
- [x] CORS configured properly
- [ ] CSP headers configured
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (input sanitization)
- [ ] Regular security audits scheduled

---

## Support & Maintenance

### Backup Strategy

Supabase automatic backups:
- Daily backups retained for 7 days (Free tier)
- Point-in-time recovery (Paid tiers)

Manual backup:
```bash
pg_dump -h db.xxxxx.supabase.co -U postgres -d postgres > backup.sql
```

### Update Strategy

```bash
# Test updates locally first
git checkout -b feature/update
npm run build
npm run start

# Deploy to preview
vercel

# Test preview deployment
# Then promote to production
vercel --prod
```

### Monitoring Alerts

Set up alerts for:
- API error rate > 5%
- Database CPU > 80%
- Credit balance < 10
- Subscription failures

---

## Next Steps

After successful deployment:

1. [ ] Set up custom domain
2. [ ] Configure email templates (Supabase Auth)
3. [ ] Add monitoring dashboards
4. [ ] Implement backup automation
5. [ ] Set up staging environment
6. [ ] Document API for integrations
7. [ ] Create user documentation
8. [ ] Set up customer support system

---

## Resources

- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Supabase Production Checklist](https://supabase.com/docs/guides/platform/going-into-production)
- [Stripe Webhooks Guide](https://stripe.com/docs/webhooks)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)

For issues: support@optiscale.com
