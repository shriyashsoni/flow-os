# Flow Consumer DeFi Backend

This backend runs automation jobs that call `AutomationController` on Flow.

## Features

- Daily autosave trigger
- Scheduled investment trigger
- Weekly rebalance trigger
- Scheduled subscription payment trigger
- Subscription plan registry API for dashboard plan ID persistence

## Setup

1. Install dependencies:

   npm install

2. Create env file:

   copy .env.example .env

3. Fill values in `.env`:

- `FLOW_ACCESS_NODE`
- `FLOW_ACCOUNT_ADDRESS`
- `FLOW_ACCOUNT_PRIVATE_KEY`
- `FLOW_ACCOUNT_KEY_ID`
- `AUTOMATION_CONTROLLER_ADDRESS`
- `AUTOMATION_USERS`
- `API_PORT` (optional, default: `8787`)
- `API_CORS_ORIGIN` (optional, default: `*`)

4. Run backend:

   npm start

## Cron Schedules

- `CRON_AUTOSAVE`
- `CRON_INVEST`
- `CRON_REBALANCE`
- `CRON_SUBSCRIPTIONS`

All schedules are configurable in `.env`.

## Subscription Registry API

Runs in the same backend process and persists plans to `src/data/subscription-plans.json`.

- `GET /health`
- `GET /api/subscriptions?user=0x...`
- `POST /api/subscriptions` with body `{ user, planId, merchant, amount }`
- `PATCH /api/subscriptions/:planId` with body `{ user, status }`