# OptiScale Production Deployment Guide

## Prerequisites

1. **Vercel Account** - For hosting the Next.js application
2. **Supabase Project** - Database and authentication
3. **Stripe Account** - For billing (optional)
4. **TexAu API Key** - For B2B enrichment
5. **OpenAI API Key** - For AI analysis

## Step 1: Database Setup

### Run SQL Scripts in Order

Connect to your Supabase SQL Editor and run:

1. `scripts/001_create_schema.sql` - Create tables and schema
2. `scripts/002_create_user_trigger.sql` - Auto-create user profiles
3. `scripts/003_add_rpc_functions.sql` - Helper functions
4. `scripts/004_create_demo_data.sql` - Demo data (optional)

### Enable Row Level Security

All tables already have RLS policies defined in the schema scripts.

## Step 2: Environment Variables

### Vercel Environment Variables

Set these in your Vercel project settings:

```bash
# Supabase (from Supabase dashboard)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=

# Application
NEXT_PUBLIC_URL=https://your-domain.com

# APIs
B2B_ENRICHMENT_API_KEY=
OPENAI_API_KEY=

# Stripe (optional)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_STRIPE_PRICE_STARTER=
NEXT_PUBLIC_STRIPE_PRICE_PRO=
```

## Step 3: Stripe Setup (Optional)

### Create Products in Stripe Dashboard

1. **Starter Plan** - $49/month, 500 credits
2. **Professional Plan** - $149/month, 2,000 credits
3. **Enterprise Plan** - Custom pricing

### Configure Webhook

1. Go to Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://your-domain.com/api/webhook/stripe`
3. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

## Step 4: Deploy to Vercel

### Via GitHub

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Via CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

## Step 5: Post-Deployment

### Test Health Endpoint

```bash
curl https://your-domain.com/api/health
```

Should return:
```json
{
  "status": "healthy",
  "checks": {
    "database": "ok",
    "environment": "ok"
  }
}
```

### Test Authentication

1. Visit `/auth/sign-up`
2. Create test account
3. Verify email confirmation
4. Check dashboard access

### Test Enrichment

1. Create a campaign
2. Upload CSV or add manual leads
3. Process enrichment
4. Verify results

## Monitoring

### Vercel Analytics

Enable in Vercel dashboard for:
- Page views
- Performance metrics
- Error tracking

### Custom Monitoring

Check these endpoints:
- `/api/health` - System health
- Supabase Dashboard - Database metrics
- Stripe Dashboard - Payment status

## Security Checklist

- ✅ Row Level Security enabled on all tables
- ✅ Environment variables secured in Vercel
- ✅ Stripe webhook signature verification
- ✅ API rate limiting implemented
- ✅ User authentication required for all actions

## Scaling Considerations

### Database

- Monitor Supabase connection pool usage
- Add indexes for frequently queried columns
- Consider upgrading Supabase plan for more connections

### API

- Implement queue system (Inngest/Vercel Queue) for bulk processing
- Add Redis for rate limiting in production
- Consider serverless function timeout limits

### Costs

- OpenAI API usage per enrichment
- TexAu API credits consumption
- Supabase database size and bandwidth
- Vercel function invocations

## Support

For issues:
1. Check logs in Vercel dashboard
2. Review Supabase logs
3. Test `/api/health` endpoint
4. Contact support@optiscale.com
