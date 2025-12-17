# OptiScale - AI-Powered Lead Enrichment Platform

A production-ready B2B SaaS platform for enriching LinkedIn profiles with contact information, AI analysis, and personalized outreach generation. Built with Next.js 16, Supabase, and integrated with Stripe billing.

## 🚀 Features

- **Complete Lead Enrichment Pipeline**: Matches n8n workflow - profile data, activities, AI analysis, email & phone finding
- **AI-Powered Analysis**: OpenAI integration for personality insights, buying signals, interest scoring, and personalized outreach
- **Campaign Management**: Organize leads into campaigns with CSV upload, manual entry, and bulk processing
- **Stripe Billing**: Full subscription management with multiple pricing tiers and credit system
- **Analytics Dashboard**: Track lead quality, interest levels, and enrichment performance
- **Multi-tenancy**: Organization-based access control with Row Level Security
- **Production Ready**: Health checks, error handling, rate limiting, and comprehensive monitoring

## 🛠 Tech Stack

- **Frontend**: Next.js 16 with App Router, React 19.2, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components, Inter font
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **Authentication**: Supabase Auth (email/password)
- **Payments**: Stripe with subscription webhooks
- **APIs**: 
  - TexAu API (B2B Enrichment)
  - OpenAI GPT-4o-mini (AI analysis)
- **Deployment**: Vercel

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- Supabase project with database
- TexAu API key for enrichment
- OpenAI API key for AI analysis
- Stripe account (optional, for billing)

## ⚙️ Environment Variables

Create environment variables in Vercel or `.env.local`:

```env
# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/dashboard

# APIs (Required)
B2B_ENRICHMENT_API_KEY=your_texau_api_key
OPENAI_API_KEY=your_openai_api_key

# Application (Required)
NEXT_PUBLIC_URL=https://your-domain.com

# Stripe (Optional - for billing)
STRIPE_SECRET_KEY=sk_test_or_live_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_or_live_key
NEXT_PUBLIC_STRIPE_PRICE_STARTER=price_starter_id
NEXT_PUBLIC_STRIPE_PRICE_PRO=price_pro_id
```

See `.env.example` for complete list.

## 🗄️ Database Setup

Run SQL scripts in order in your Supabase SQL Editor:

1. `scripts/001_create_schema.sql` - Creates all tables with RLS policies
2. `scripts/002_create_user_trigger.sql` - Auto-creates user profiles and organizations
3. `scripts/003_add_rpc_functions.sql` - Campaign helper functions
4. `scripts/004_create_demo_data.sql` - Demo campaign data (optional)

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open browser
open http://localhost:3000
```

### Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

See `DEPLOYMENT.md` for complete deployment guide.

## 📁 Project Structure

```
app/
├── auth/                    # Authentication (login, sign-up)
├── dashboard/               # Main dashboard with metrics
├── campaigns/               # Campaign management
│   ├── [id]/               # Campaign details, upload, add-lead
│   ├── new/                # Create new campaign
│   └── demo-setup/         # Demo campaign initialization
├── leads/                  # Lead table and details
├── credits/                # Credit usage and billing
├── analytics/              # Interest level distribution
├── settings/               # Profile, org, billing settings
├── pricing/                # Public pricing page
└── api/                    # API routes
    ├── campaigns/          # CRUD + upload
    ├── enrich/             # Processing pipeline
    ├── leads/              # Lead operations
    ├── checkout/           # Stripe checkout
    ├── webhook/stripe/     # Stripe webhooks
    └── health/             # Health check

components/
├── ui/                     # shadcn/ui components
├── dashboard-nav.tsx       # Collapsible sidebar
├── dashboard-header.tsx    # Header with credit display
├── workflow-diagram.tsx    # 6-step enrichment flow
├── campaign-actions.tsx    # Delete/edit dropdown
└── billing-section.tsx     # Stripe billing UI

lib/
├── supabase/              # Client utilities
├── enrichment-pipeline.ts # N8N workflow implementation
├── b2b-enrichment.ts      # TexAu API client
├── error-handler.ts       # Production error handling
├── rate-limiter.ts        # API rate limiting
├── env-validation.ts      # Environment checks
└── types.ts               # TypeScript definitions

scripts/                   # Database migrations
```

## 🔄 Enrichment Pipeline

The enrichment process mirrors the n8n workflow exactly:

1. **Profile Enrichment** - Fetch LinkedIn profile data
2. **Activity Analysis** - Check for recent activities
3. **AI Analysis** - Score, analyze signals, generate insights
4. **Email Finding** - Discover email addresses
5. **Phone Finding** - Lookup phone numbers
6. **Output Generation** - Compile results with outreach text

**Credits per lead**: 3 credits (profile + email + phone)

## 💰 Pricing & Credits

| Plan | Price | Credits | Features |
|------|-------|---------|----------|
| **Free** | $0/month | 10 | Basic enrichment, CSV upload |
| **Starter** | $49/month | 500 | + AI analysis, email/phone, priority support |
| **Professional** | $149/month | 2,000 | + Bulk processing, API access, custom prompts |
| **Enterprise** | Custom | Unlimited | + White-label, SLA, dedicated support |

## 🔒 Security

- **Row Level Security**: All tables have RLS policies
- **Authentication**: Supabase Auth with email confirmation
- **Rate Limiting**: API endpoint protection
- **Environment Security**: Secrets stored in Vercel
- **Webhook Verification**: Stripe signature validation
- **Error Handling**: Centralized error management

## 🏥 Monitoring

### Health Check
```bash
curl https://your-domain.com/api/health
```

### Vercel Analytics
Enable in Vercel dashboard for performance and error tracking.

### Database Metrics
Monitor via Supabase dashboard:
- Connection pool usage
- Query performance
- Storage utilization

## 📊 API Routes

### Campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns/[id]` - Get campaign
- `PATCH /api/campaigns/[id]` - Update campaign
- `DELETE /api/campaigns/[id]` - Delete campaign
- `POST /api/campaigns/upload` - Upload CSV leads

### Enrichment
- `POST /api/enrich/process` - Process campaign leads
- `POST /api/enrich/single` - Enrich single lead

### Billing
- `POST /api/checkout` - Create Stripe checkout session
- `POST /api/billing/portal` - Open customer portal
- `POST /api/webhook/stripe` - Handle Stripe webhooks

### System
- `GET /api/health` - Health check endpoint

## 🧪 Testing

### Manual Testing Checklist
1. Sign up new account
2. Create campaign
3. Upload CSV with 5+ LinkedIn URLs
4. Add manual lead
5. Process enrichment
6. View enriched results
7. Check credit deduction
8. Subscribe to paid plan (if Stripe enabled)

### Stripe Testing
Use test cards from Stripe documentation:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`

## 📚 Documentation

- `DEPLOYMENT.md` - Complete deployment guide
- `PRODUCTION_CHECKLIST.md` - Pre/post-launch checklist
- `.env.example` - Environment variable template
- Code comments - Inline documentation

## 🐛 Troubleshooting

### Common Issues

**Enrichment fails**: Check `B2B_ENRICHMENT_API_KEY` and `OPENAI_API_KEY` are set

**Database errors**: Verify RLS policies and ensure scripts ran successfully

**Stripe issues**: Confirm webhook secret matches Stripe dashboard

**Credit not deducting**: Check credit_transactions table for errors

### Debug Mode
Enable detailed logging by checking Vercel function logs.

## 🚀 Going to Production

See `PRODUCTION_CHECKLIST.md` for complete pre-launch checklist including:
- Database setup verification
- Environment variable validation
- Security audit
- Performance testing
- Monitoring setup

## 📝 License

Proprietary - All rights reserved
