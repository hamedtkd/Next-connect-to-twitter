# Social Publisher Dashboard

A Next.js dashboard for creating and managing social media posts across multiple channels such as Twitter/X, LinkedIn, Telegram, and Eitaa.

The project focuses on authenticated publishing flows, social API integrations, dashboard UI, post creation workflows, and a clean frontend architecture using modern React and Next.js patterns.

## Features

- Multi-channel post creation workflow
- Twitter/X post publishing flow
- LinkedIn post publishing flow
- Telegram bot integration
- Eitaa integration
- Authenticated dashboard experience
- API routes for social platform integrations
- Media upload and preview UI
- Dashboard pages for managing social content
- Responsive UI built with Tailwind CSS

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- NextAuth
- Chart.js
- Social platform APIs
- Telegram Bot API

## Project Structure

```txt
src/
  app/
    api/          API routes for auth and social integrations
    (pages)/      Dashboard and publishing pages
  components/     Reusable UI components
  lib/            Shared utilities and API helpers
public/           Static assets
```
## Environment Variables

Create a .env.local file based on .env.example.
```
NEXTAUTH_SECRET=
NEXTAUTH_URL=

TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=

LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=

TELEGRAM_BOT_TOKEN=
```
Only add the variables needed for the platforms you want to test.

## Getting Started
```
npm install
npm run dev
```

Open:
```
http://localhost:3000
```

## What I Built
- Designed and implemented a social publishing dashboard with Next.js App Router.
- Built API routes for integrating with external social platforms.
- Created reusable post creation and dashboard UI components.
- Implemented authenticated social publishing flows.
- Worked on media preview, dashboard pages, and API-driven UI states.

 
## Notes

This project is a portfolio/demo implementation of a social publishing dashboard and may require valid API credentials for full platform integration.
