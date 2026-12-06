# SuperMart POS

A React + TypeScript starter for a supermarket Point of Sale system, with an Electron desktop shell and an optional Supabase integration.

## Included in this starter

- Responsive lavender/purple POS dashboard
- Demo product catalogue and inventory view
- POS cart, quantity controls, discount, payment method and demo checkout
- Product search and add-product dialog
- Dashboard sample metrics and low-stock alerts
- Navigation scaffolding for purchases, customers, suppliers, expenses, reports and users
- Supabase client configuration using browser-safe environment variables
- Initial PostgreSQL schema in `supabase/schema.sql`
- Electron Windows desktop shell

## Requirements

- Node.js 20 or newer
- npm

## Run the web app

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Configure Supabase

1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local`.
4. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with your project URL and publishable/anon key.
5. Restart the dev server.

Never put a Supabase `service_role` key in `.env` variables prefixed with `VITE_` or in browser code.

**Important:** The current UI is a working local demo, not yet connected to database persistence or authentication. The SQL schema enables Row Level Security but intentionally has no permissive policies. Before using real customer data, add and test role-aware RLS policies and server-side transactional sale processing.

## Run desktop during development

```bash
npm run desktop:dev
```

## Build Windows installer

On a Windows machine:

```bash
npm install
npm run desktop:build
```

The installer output is created in `release/`.

## Next development milestones

1. Implement Supabase sign-in and profile/role provisioning.
2. Add secure RLS policies and store/branch scoping.
3. Implement transactional checkout (sale + items + stock decrement in one database transaction).
4. Build purchase receiving, supplier balances and stock movements.
5. Add returns/refunds, tax, receipt templates and printer configuration.
6. Add audit logs, backup strategy and production testing.

Do not use the sample sales figures or demo products as real business records.
