# Supabase Setup Guide for Lighter Leaderboard

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new account
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `lighter-leaderboard` 
   - **Database Password**: Generate a strong password
   - **Region**: Choose closest to your users
5. Click "Create new project"

## 2. Database Setup

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the content from `supabase/schema.sql` in this project
3. Paste it into the SQL Editor and click **Run**
4. This will create all necessary tables and indexes

## 3. Get API Keys

1. Go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **Project API keys** → **anon/public** (starts with `eyJ...`)

## 4. Environment Configuration

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Update `.env.local` with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

## 5. Database Tables Created

The schema creates these tables:

### `traders`
- Stores current trader data from Lighter API
- Primary key: `id` (UUID)
- Unique constraint on `account_index`

### `trader_history` 
- Stores historical snapshots for tracking changes
- Links to traders via `trader_id`

### `api_calls`
- Logs all API calls for monitoring
- Tracks response times and error rates

### `copy_trades`
- Tracks copy trading relationships
- Links copiers to target traders

### `markets`
- Stores market data from Lighter API
- Updated periodically

## 6. Testing the Setup

1. Start your Next.js app:
   ```bash
   npm run dev
   ```

2. Visit `http://localhost:3005`

3. Click **IMPORT_LOCAL_JSON** to populate database with sample data

4. Click **SYNC_LIGHTER_API** to test API integration

## 7. Data Flow

### Import Process:
1. **Local JSON** → Supabase (for development/testing)
2. **Lighter API** → Supabase (for production)
3. **Supabase** → React Components (for display)

### Real-time Updates:
- Manual sync via UI buttons
- Automated sync can be implemented with:
  - Supabase Edge Functions
  - Next.js API routes with cron
  - External cron jobs

## 8. API Integration with Lighter

The app can pull data from Lighter's API endpoints:

### Leaderboard Data:
```bash
curl 'https://lighter.gelora.study/api/leaderboard?sortBy=balance&order=desc&limit=200&minBalance=0&activeOnly=false'
```

### Market Data:
```bash
curl 'https://lighter.gelora.study/api/stats?type=market'
```

## 9. Features Available

✅ **Database Storage**: All trader data persisted in Supabase
✅ **Historical Tracking**: Changes tracked over time  
✅ **API Monitoring**: All API calls logged and analyzed
✅ **Search & Filter**: Fast database queries
✅ **Real-time Sync**: Manual and automatic data updates
✅ **Copy Trading**: Track copy trading relationships
✅ **Analytics**: Performance metrics and trader analysis

## 10. Next Steps

1. **Set up automated sync**: Use Supabase Edge Functions or cron jobs
2. **Add authentication**: Implement user accounts for copy trading
3. **Real-time subscriptions**: Use Supabase Realtime for live updates
4. **Advanced analytics**: Create dashboards and reports
5. **Mobile app**: Use same Supabase backend for mobile

## 11. Production Considerations

- **Rate Limiting**: Monitor API call frequency
- **Data Retention**: Set up policies for old data cleanup  
- **Backup Strategy**: Configure automated backups
- **Monitoring**: Set up alerts for API failures
- **Scaling**: Consider database performance as data grows

## 12. Troubleshooting

### Common Issues:

**Cannot connect to Supabase:**
- Check your API keys in `.env.local`
- Verify project URL is correct
- Ensure tables are created with the schema

**Import fails:**
- Check browser console for errors
- Verify RLS policies allow operations
- Check Supabase dashboard logs

**API sync fails:**
- Verify Lighter API is accessible
- Check network connectivity
- Monitor rate limits

For support, check the Supabase documentation or create an issue in this repository.